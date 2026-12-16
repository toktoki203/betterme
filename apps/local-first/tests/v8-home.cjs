const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm"),fs=require("node:fs");
const engine=require("../dist/src/engine");
const code=fs.readFileSync(require("node:path").join(__dirname,"../dist/src/app.js"),"utf8");
function sample(){
 const p={id:"test-plan",key:"2026-12-14",goal:"hypertrophy",environment:"gym",equipment:["db","bench","cable"],focus:"v_taper",days:[0,2,4],min:30,level:"Mới tập"};
 const state={active:null,logs:[]};
 const rendered=[], starts=[];
 const c=vm.createContext({profile:()=>p,dateKey:()=>"2026-12-18",state,planSessionV2:engine.planSessionV2,planned:engine.planSessionV2,daily:()=>null,workoutHold:()=>"",blockedWrite:false,saveBusy:false,repo:{current:{rev:5}},show:(title,markup)=>rendered.push({title,markup}),btn:(label,action)=>label+" "+action,esc:x=>x,resolveEx:id=>({name_vi:id}),start:(extra,plan)=>starts.push({extra,plan})});
 vm.runInContext(code.slice(code.indexOf("let twentyPreview"),code.indexOf("function openWeek()")),c);
 return {c,p,state,rendered,starts};
}
test("20-minute alternative never writes before approval, preserves the weekly configuration",()=>{
 const {c,p,rendered,starts}=sample();c.openTwenty();
 assert.match(rendered[0].title,/20 phút/);
 assert.match(rendered[0].markup,/Bắt đầu buổi rút gọn/);
 assert.equal(starts.length,0);
 c.acceptTwenty();c.acceptTwenty();
 assert.equal(starts.length,1);assert.equal(starts[0].extra,false);
 assert.ok(starts[0].plan.seconds>0&&starts[0].plan.seconds<=1200);
 assert.equal(p.min,30);assert.deepEqual(p.days,[0,2,4]);
});
test("short preview cannot start after revision, midnight or an active workout changes",()=>{
 for(const update of [c=>c.repo.current.rev++,c=>c.dateKey=()=>"2026-12-19",c=>c.state.active={id:"other"},c=>c.workoutHold=()=>"Đã báo đau"]){
  const {c,starts,rendered}=sample();c.openTwenty();update(c);c.acceptTwenty();
  assert.equal(starts.length,0);assert.equal(rendered.at(-1).title,"Lịch đã thay đổi");
 }
});
test("coach candidate at render time stays read-only and deterministic",()=>{
 const codePart=code.slice(code.indexOf("function coachSuggestion()"),code.indexOf("function openCoachAction()"));
 const state={advice:[],flags:{},active:null};
 const c=vm.createContext({state,profile:()=>({id:"p"}),meals:()=>[],dateKey:()=>"2026-12-18",coach:engine.coach});
 vm.runInContext(codePart,c);
 assert.equal(c.coachSuggestion().id,c.coachSuggestion().id);assert.deepEqual(state.advice,[]);
});
