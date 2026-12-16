(function(root){
  "use strict";
  const FORMAT="betterme-local-v1", LIMIT=8*1024*1024;
  const arrays=["plans","logs","food","weights","drinks","advice","waist"];
  const plain=o=>!!o&&Object.getPrototypeOf(o)===Object.prototype;
  const date=x=>typeof x==="string"&&/^\d{4}-\d\d-\d\d$/.test(x);
  const ix=x=>Number.isInteger(x)&&x>=0;
  function inspect(obj, depth=0) {
    if(depth>22) throw Error("Dữ liệu lồng quá sâu.");
    if(obj===null||typeof obj==="boolean") return;
    if(typeof obj==="number"&&Number.isFinite(obj)) return;
    if(typeof obj==="string"&&obj.length<=8192&&!/[<>]/.test(obj)) return;
    if(Array.isArray(obj)){if(obj.length>50000)throw Error("Danh sách quá dài."); for(const v of obj) inspect(v,depth+1);return;}
    if(plain(obj)){for(const [k,v] of Object.entries(obj)){
      if(k.length>160||/[<>]/.test(k)||["__proto__","constructor","prototype","readError"].includes(k)) throw Error("Trường dữ liệu không hợp lệ.");
      inspect(v,depth+1);
    }return;}
    throw Error("Dữ liệu không hợp lệ.");
  }
  function validate(state){
    if(!plain(state)||state.version!==2)throw Error("Không hỗ trợ phiên bản dữ liệu này.");
    inspect(state);
    if(arrays.some(k=>!Array.isArray(state[k])||!state[k].every(plain))) throw Error("Thiếu danh sách nhật ký hoặc hồ sơ hợp lệ.");
    if(!plain(state.flags)) throw Error("Thiếu trạng thái của hồ sơ.");
    const person=state.identity;
    if(person!=null&&(!plain(person)||typeof person.name!=="string"||!person.name.trim()||person.name.length>40||!Number.isInteger(person.age)||person.age<18||person.age>120)) throw Error("Tên hoặc tuổi hồ sơ không hợp lệ.");
    const profileOK=p=>plain(p)&&Array.isArray(p.days)&&p.days.length>0&&p.days.every(d=>ix(d)&&d<=6)&&typeof p.goal==="string"&&Number.isFinite(p.min);
    if(state.initial!=null&&!profileOK(state.initial)||state.plans.some(p=>!profileOK(p)||!date(p.key))) throw Error("Lịch tập không hợp lệ.");
    const itemOK=x=>plain(x)&&((typeof x.i==="number"&&ix(x.i))||typeof x.i==="string"||typeof x.exerciseId==="string")&&(x.reps==null||Number.isFinite(x.reps))&&(x.kg==null||Number.isFinite(x.kg))&&(x.rir==null||Number.isFinite(x.rir));
    function sessionOK(a){return plain(a)&&date(a.key)&&Array.isArray(a.results)&&a.results.every(itemOK);}
    if(state.logs.some(a=>!sessionOK(a)))throw Error("Nhật ký buổi tập không hợp lệ.");
    const a=state.active;
    if(a!==null&&(!sessionOK(a)||typeof a.id!=="string"||!Array.isArray(a.queue)||!Array.isArray(a.ids)||!plain(a.rests)||!ix(a.count)||a.count>a.queue.length||a.count!==a.results.length||!Number.isFinite(a.start)||!["in_progress","paused"].includes(a.status))) throw Error("Buổi tập đang dở không hợp lệ.");
    if(state.checkins!=null&&(!Array.isArray(state.checkins)||state.checkins.some(k=>!date(k)))) throw Error("Lịch điểm danh không hợp lệ.");
    if(state.food.some(x=>!date(x.key)||typeof x.name!=="string")||state.weights.some(x=>!date(x.key)||!Number.isFinite(x.value))||state.drinks.some(x=>!date(x.localDate)||!Number.isFinite(x.amountMl))||state.waist.some(x=>!date(x.key)||!Number.isFinite(x.cm))) throw Error("Dữ liệu theo dõi không hợp lệ.");
    if(state.advice.some(x=>typeof x.id!=="string"||typeof x.reason!=="string")) throw Error("Dữ liệu Coach không hợp lệ.");
    return state;
  }
  function decode(raw){
    if(typeof raw!=="string"||new TextEncoder().encode(raw).length>LIMIT)throw Error("File quá lớn.");
    let doc;try{doc=JSON.parse(raw);}catch{throw Error("Không đọc được file JSON.");}
    if(!plain(doc)||doc.format!==FORMAT||doc.schemaVersion!==1)throw Error("Đây không phải file sao lưu BetterMe được hỗ trợ.");
    return validate(doc.state);
  }
  function encode(s){
    return JSON.stringify({format:FORMAT,schemaVersion:1,exportedAt:new Date().toISOString(),state:s});
  }
  function summary(s){const dates=s.logs.map(x=>x.key).filter(date).sort();return {logs:s.logs.length,plans:s.plans.length,checkins:s.checkins?.length||0,active:!!s.active,first:dates[0],last:dates.at(-1)};}
  function open(name){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open(name,1);
      req.onupgradeneeded=()=>req.result.createObjectStore("profiles");
      req.onsuccess=()=>{req.result.onversionchange=()=>req.result.close();resolve(req.result);};
      req.onerror=()=>reject(req.error);
      req.onblocked=()=>reject(new Error("Hãy đóng tab BetterMe cũ rồi thử lại."));
    });
  }
  async function createRepository(name="betterme-local-first"){
    const db=await open(name); let current;
    function run(mode, fn){
      return new Promise((resolve,reject)=>{
        const tx=db.transaction("profiles",mode), store=tx.objectStore("profiles");let result;
        tx.oncomplete=()=>resolve(result);
        tx.onabort=()=>reject(tx.error||Error("Không thể lưu trên máy."));
        const req=store.get("primary");
        req.onsuccess=()=>{result=fn(req.result||{rev:0,state:null},store);};
      });
    }
    const readLatest=()=>run("readonly",record=>record);
    current=await readLatest();
    async function write(data, expected=current.rev){
      const copy=JSON.parse(JSON.stringify(data));
      const result=await run("readwrite",(record,store)=>{
        if(record.rev!==expected) return {ok:false,conflict:true};
        const entry={rev:record.rev+1,state:copy};store.put(entry,"primary");return {ok:true,entry};
      });
      if(result.ok)current=result.entry;
      return result;
    }
    async function reload(){current=await readLatest();return current;}
    return {get current(){return current;},readLatest,write,reload};
  }
  const api={FORMAT,LIMIT,validate,encode,decode,summary,createRepository};
  if(typeof module!=="undefined")module.exports=api;else root.BM_LOCAL=api;
})(globalThis);
