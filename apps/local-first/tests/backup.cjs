const {test}=require("node:test"), a=require("node:assert/strict");
const b=require("../dist/src/local-db.js"), engine=require("../dist/src/engine.js"), lib=require("../dist/content/v1/catalog.js");
const state={version:2,plans:[],logs:[],food:[],weights:[],drinks:[],advice:[],waist:[],flags:{},active:null,checkins:[]};
test("validated backup round-trips data and refuses bad format, session or markup",()=>{
 const s={...state,checkins:["2026-12-15"],weights:[{key:"2026-12-15",value:65}]};
 a.deepEqual(b.decode(b.encode(s)),s);
 for(const raw of ["{","{}",b.encode({...s,active:{}}),b.encode({...s,food:[{key:"2026-12-15",name:"<img>"}]}),
  b.encode({...s,plans:[{}]}),b.encode({...s,flags:JSON.parse('{"__proto__":true}')})]) a.throws(()=>b.decode(raw));
});
test("planner stays within local equipment and budget and blocks health flag",()=>{
 const p={goal:"Tăng cơ",level:"Mới tập",environment:"home",equipment:["wall","chair","db"],days:[0,2,4],min:30};
 const sessions=engine.planWeekV2(p).days.filter(x=>!x.isRestDay);
 a.equal(sessions.length,3);
 for(const r of sessions){ a.ok(r.ids.length>0,r.reason);a.ok(r.seconds<=1800,r.seconds);
  for(const id of r.ids)a.ok(lib.BY_ID[id].equipment_all.every(x=>p.equipment.includes(x))); }
 a.ok(engine.planSessionV2({...p,specialCondition:true},"F1",[],{slot:"F1"}).blocked);
});
