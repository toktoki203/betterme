const {test}=require("node:test"), assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const engine=require("../dist/src/engine"), attendance=require("../dist/src/attendance");
const code=fs.readFileSync(require("node:path").join(__dirname,"../dist/src/app.js"),"utf8");
const src=code.slice(code.indexOf("function v8DailyLabel("),code.indexOf("/* ==================== Home, Training, Coach Views"));
const k="2026-12-16", old={key:"2026-12-01",id:"plan1"};
const log=(key,mut={})=>({key,attendanceDate:key,status:"completed",dailyPlanId:key,planId:"plan1",count:1,min:22,results:[{reps:3}],...mut});
function run(overrides={}){
 const state={plans:[old],food:[],drinks:[],weights:[],waist:[],checkins:["2026-12-15"],logs:[],...overrides};
 const c=vm.createContext({state,profile:()=>state.plans.at(-1)||{},BM_ATTENDANCE:attendance,
  dateKey:(d=0,ref=new Date(k+"T12:00"))=>engine.dateKey(d,ref),weekday:engine.weekday,
  planned:(p,key)=>[0,2,4].includes(engine.weekday(key))?{ids:["squat"]}:{isRestDay:true,ids:[]},
  fmt:n=>n==null?"—":String(n),esc:x=>String(x),total:engine.total,waterOn:engine.waterOn,meals:()=>state.food.filter(x=>x.key===k),btn:x=>x});
 vm.runInContext(src,c);return c;
}
test("nutrition separates today's journal and water, marks incomplete macros",()=>{
 const c=run({food:[{key:k,name:"Táo",p:null,c:20,f:0,value:50},{key:"2026-12-15",name:"Xôi",p:0,c:40,f:0,value:300}],drinks:[{localDate:k,amountMl:250},{localDate:"2026-12-15",amountMl:500}]});
 const html=c.nutrition();
 assert.match(html,/Thiếu thông tin|thiếu thông tin/u);
 assert.match(html,/50 <small>kcal/);
 assert.match(html,/<span>250 ml<\/span>/);
 assert.doesNotMatch(html,/>300 <small>kcal|<b>Xôi<\/b>/);
});
test("week catches duplicate scheduled workouts, extra and manual check-in",()=>{
 const c=run({logs:[log("2026-12-14"),log("2026-12-14"),log("2026-12-16",{extra:true,planId:"legacy"}),log("2026-12-16")]});
 const x=c.v8ProgressData(k,"week");
 assert.equal(x.days,2);
 assert.equal(x.sets,4);
 assert.equal(x.scheduled.done,2);
 assert.equal(x.scheduled.total,3);
 assert.equal(x.scheduled.pct,67);
});
test("ambiguous plan versions suppress the percentage without hiding actual days",()=>{
 const c=run({plans:[old,{id:"newA",key:k},{id:"newB",key:k}],logs:[log("2026-12-14")]});
 assert.equal(c.v8ProgressData(k,"week").scheduled,null);
 assert.equal(c.v8ProgressData(k,"week").days,1);
 assert.equal(c.v8ProgressData(k,"month").days,1);
});
test("completion after midnight keeps planned-day ratio separate from actual day count",()=>{
 const c=run({logs:[log("2026-12-14",{attendanceDate:"2026-12-15"})]});
 const x=c.v8ProgressData(k,"week");
 assert.equal(x.scheduled.done,1);
 assert.equal(x.observed[0].day,"2026-12-15");
 assert.equal(x.days,1);
});
