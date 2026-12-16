const {test}=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm");
const lib=require("../dist/content/v1/catalog");
const engine=require("../dist/src/engine");
const db=require("../dist/src/local-db");
const code=fs.readFileSync(require("node:path").join(__dirname,"../dist/src/local-ui.js"),"utf8");
const weekday=new Date(2026,11,16,12);
const dateKey=(offset=0,input=weekday)=>{const d=new Date(input);d.setDate(d.getDate()+offset);return d.toISOString().slice(0,10);};
function fixture({existing=false,conflict=false,fail=false,active=false}={}){
 const state={version:2,plans:existing?[{id:"existing",key:"2026-12-01",goal:"fitness",days:[0,2],min:35}]:[],flags:{},logs:existing?[{key:"2026-12-15",results:[{exerciseId:"squat",reps:10}]}]:[],active:active?{}:null,food:[],weights:[],drinks:[],advice:[],waist:[]};
 const reads=[], writes=[];
 const c=vm.createContext({
  state, dateKey, selected:"2026-12-16", uid:()=>"quiz-plan", profile:()=>c.state.plans.at(-1),
  d:{querySelector:()=>null,close(){}}, LIB_DATA:lib, DB_MAP:lib.BY_ID, short:k=>k.slice(5), esc:s=>String(s??""), go:()=>{},
  saveBusy:false, blockedWrite:false, pendingBackup:null,
  show:(title,body)=>reads.push({title,body}), btn:(label,action)=>'<button data-action="'+action+'">'+label+'</button>',
  planned:(p,k)=>engine.planSessionV2(p,k,state.logs), showStorageConflict:msg=>reads.push({title:"conflict",body:msg}),
  repo:{current:{rev:5},write:async(data,rev)=>{writes.push({data,rev});if(fail)throw Error("disk");return {ok:!conflict};}},
 });
 vm.runInContext(code+"\nthis.run = {quizIdentity, quizPlan, quickPreview, confirmQuick, quickSetup, quizDraftFrom, quizWeekBudget, validQuizEquipment, presets, quizGoals, setupEnv}; this.draft = v => {qDraft=v;};", c);
 return {...c.run,c,state,reads,writes,draft:c.draft};
}
const baseline={name:"Minh",age:23,env:"basic",goal:"fitness",schedule:"2x20",level:"new",health:"no"};
test("adult profile and optional legacy identity do not change storage schema",()=>{
 const f=fixture();
 assert.equal(f.quizIdentity("  Minh  An  ",23).name,"Minh An");
 for(const [name,age] of [["A",17],["A",18.5],["",30],["<svg>",30]]) assert.ok(f.quizIdentity(name,age).error);
 assert.equal(db.decode(db.encode(f.state)).identity,undefined);
 assert.equal(db.decode(db.encode({...f.state,identity:{name:"Minh",age:23}})).identity.age,23);
 assert.throws(()=>db.decode(db.encode({...f.state,identity:{name:"Minh",age:12}})));
});
test("preview for each goal and place has viable tested schedules, and respects equipment and time",()=>{
 const f=fixture();
 for(const goal of Object.keys(f.quizGoals))for(const env of Object.keys(f.setupEnv)){
   const keys=[];
   for(const schedule of Object.keys(f.presets)){
     const p=f.quizPlan({...baseline,goal,env,schedule,equipment:lib.ENVIRONMENTS.gym.default_equipment},null,false,dateKey(),"quiz",lib.ENVIRONMENTS.gym.default_equipment);
     const planned=engine.planWeekV2(p).days.filter(d=>!d.isRestDay);
     assert.equal(planned.length,p.days.length);
     if(planned.every(d=>!d.blocked&&d.ids.length&&d.seconds<=p.min*60))keys.push(schedule);
     for(const d of planned)for(const id of d.ids)assert.ok(lib.BY_ID[id].equipment_all.every(e=>p.equipment.includes(e)),id);
   }
   assert.ok(keys.length,goal+" "+env);
 }
 const upper=f.quizPlan({...baseline,goal:"shoulders"},null,false,dateKey(),"quiz",[]);
 assert.equal(upper.goal,"hypertrophy");assert.equal(upper.focus,"v_taper");
 const lift=f.quizPlan({...baseline,goal:"strength",level:"regular"},null,false,dateKey(),"quiz",[]);
 assert.equal(lift.goal,"strength");assert.equal(lift.level,"Trung cấp");
});
test("seven-day preview does not write; one confirmation keeps existing history and uses preview plan",async()=>{
 const f=fixture({existing:true});f.draft(baseline);f.quickPreview(false);
 assert.equal(f.writes.length,0);assert.equal(f.state.plans.length,1);
 assert.equal((f.reads.at(-1).body.match(/<li>/g)||[]).length,7);
 assert.match(f.reads.at(-1).body,/Dùng lịch này/);
 await f.confirmQuick();await f.confirmQuick();
 assert.equal(f.writes.length,1);assert.equal(f.writes[0].rev,5);
 assert.equal(f.c.state.plans[0].id,"existing");
 assert.equal(f.c.state.plans[1].id,"quiz-plan");
 assert.equal(f.c.state.logs,f.state.logs);
 assert.equal(f.c.state.active,null);
});
test("health pause does not preview workouts and preserves the workout gate",async()=>{
 const f=fixture();f.draft(baseline);f.quickPreview(true);
 assert.doesNotMatch(f.reads.at(-1).body,/<li>|Dùng lịch này/);
 await f.confirmQuick();
 const p=f.c.state.plans.at(-1);
 assert.equal(p.specialCondition,true);
 assert.equal(engine.planSessionV2(p,dateKey()).blocked,true);
});
test("open session, failed save or revision conflict never replaces existing profile or logs",async()=>{
 const active=fixture({existing:true,active:true});active.quickSetup(0);
 assert.match(active.reads.at(-1).title,/Đang có buổi tập/);
 for(const opts of [{conflict:true},{fail:true}]){
  const f=fixture({existing:true,...opts});f.draft(baseline);f.quickPreview(false);await f.confirmQuick();
  assert.equal(f.writes.length,1);assert.equal(f.c.state,f.state);assert.equal(f.c.state.plans.length,1);
 }
});
test("custom weekday ticks and available gym equipment survive preview and save",async()=>{
 const f=fixture();
 f.draft({...baseline,goal:"hypertrophy",env:"gym",schedule:null,days:[2,4,6],minutes:"30",equipment:["db","bench","cable"]});
 f.quickPreview(false);
 assert.match(f.reads.at(-1).body,/× \d+ hiệp/);
 await f.confirmQuick();
 const plan=f.c.state.plans.at(-1);
 assert.deepEqual([...plan.days],[2,4,6]);
 assert.deepEqual([...plan.equipment],["db","bench","cable"]);
 assert.equal(plan.min,30);
 for(const day of engine.planWeekV2(plan).days.filter(day=>!day.isRestDay)){
   assert.ok(day.seconds<=1800);
   for(const id of day.ids)assert.ok(lib.BY_ID[id].equipment_all.every(e=>plan.equipment.includes(e)));
 }
});
test("reject duplicate, invalid, too few or too many weekdays and invalid durations",async()=>{
 for(const days of [[0],[0,0],[1,7],[1,2,3,4,5],[0,2]]){
   const f=fixture();
   f.draft({...baseline,days,minutes:days[1]===2&&days.length===2?"0":"30"});
   f.quickPreview(false);await f.confirmQuick();
   assert.equal(f.writes.length,0);
 }
});

test("V8 opens on illustrated goals and preserves four-step contract",()=>{
 const f=fixture(); f.quickSetup(0);
 const h=f.reads.at(-1).body;
 assert.match(h,/Mục tiêu · 1\/4/);
 assert.equal((h.match(/name="goal"/g)||[]).length,4);
 assert.equal((h.match(/name="level"/g)||[]).length,3);
 assert.match(h,/Khôi phục bản sao lưu/);
 assert.doesNotMatch(h,/name="age"/);
});
test("V8 prefill does not silently replace advanced day or duration values",()=>{
 const f=fixture();
 const draft=f.quizDraftFrom({environment:"gym",goal:"hypertrophy",focus:"v_taper",quizExperience:"returning",days:[0,1,2,4,6],min:60,equipment:["db","rope"]},{name:"Minh",age:34});
 assert.equal(draft.goal,"hypertrophy"); assert.equal(draft.focus,"v_taper");
 assert.equal(draft.level,"returning"); assert.equal(draft.health,"");
 assert.deepEqual([...draft.days],[0,1,2,4,6]); assert.equal(draft.minutes,"");
 assert.deepEqual([...draft.equipment],["db","rope"]);
 assert.equal(draft.priorAdvanced,true);
 assert.equal(f.quizWeekBudget([0,2,4],"30"),"3 buổi · 90 phút/tuần");
});
test("V8 materializes only selected catalog IDs; never all gym equipment",async()=>{
 const f=fixture(); const draft={...baseline,name:"",env:"gym",equipment:[]};
 f.draft(draft); f.quickPreview(false); await f.confirmQuick(); assert.equal(f.writes.length,0);
 assert.deepEqual([...f.validQuizEquipment(["db","no_such_gear","db","bench"])],["db","bench"]);
 f.draft({...draft,env:"basic",equipment:["db","cable"]});
 f.quickPreview(false); await f.confirmQuick();
 assert.deepEqual([...f.c.state.plans[0].equipment],["wall","chair"]);
 assert.equal(f.c.state.identity.name,"Bạn");
});

test("V8 unanswered health gate and existing hold cannot be bypassed",async()=>{
 const unanswered=fixture();
 unanswered.draft({...baseline,health:""});
 unanswered.quickPreview(false); await unanswered.confirmQuick();
 assert.equal(unanswered.writes.length,0);
 const held=fixture({existing:true});
 held.state.plans[0].specialCondition=true;
 held.draft(baseline); held.quickPreview(false); await held.confirmQuick();
 assert.equal(held.c.state.plans.at(-1).specialCondition,true);
 assert.doesNotMatch(held.reads.at(-1).body,/Dùng lịch này/);
});
