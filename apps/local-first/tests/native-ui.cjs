const {test}=require("node:test"), assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const code=fs.readFileSync(require("node:path").join(__dirname,"../dist/src/app.js"),"utf8");
const slice=(a,b)=>code.slice(code.indexOf("function "+a+"("),code.indexOf("function "+b+"("));
function card({active=null,rest=false,hold="",selected="2026-12-14"}={}){
 const ctx=vm.createContext({state:{active},selected,dateKey:()=>"2026-12-15",profile:()=>({min:30}),normalizeProfileV2:p=>p,
 planned:(p,key)=>({kind:key,isRestDay:rest,ids:rest?[]:["squat"],queue:rest?[]:["squat"],seconds:900}),daily:()=>false,
 workoutHold:()=>hold,esc:v=>v,short:k=>k,btn:(name)=>name,resolveEx:i=>({id:i,name_vi:i})});
 vm.runInContext(slice("compactWorkoutCard","showTraining"),ctx);return ctx;
}
test("Today uses today's plan even when training is browsing another day",()=>{
 const c=card();assert.match(c.compactWorkoutCard(true),/<h2>2026-12-15<\/h2>/);assert.match(c.compactWorkoutCard(false),/<h2>2026-12-14<\/h2>/);
});
test("rest and pain states do not promote starting a workout",()=>{
 for(const c of [card({rest:true}),card({hold:"Lưu ý an toàn"})])assert.doesNotMatch(c.compactWorkoutCard(true),/Bắt đầu tập/);
});
test("resume bar offers safety notice rather than resume while a pain hold is active",()=>{
 const a={queue:["squat"],count:0,status:"paused"};
 const target={hidden:true,innerHTML:""},ctx=vm.createContext({state:{active:a},page:2,profile:()=>({}),esc:s=>s,btn:s=>s,resolveEx:()=>({name_vi:"Squat"}),
 workoutHold:()=>"Đã báo đau",document:{querySelector:()=>target,body:{classList:{toggle(){}}}}});
 vm.runInContext(slice("sessionMini","advice"),ctx);ctx.sessionMini();
 assert.equal(target.hidden,false);assert.match(target.innerHTML,/Xem lưu ý/);assert.doesNotMatch(target.innerHTML,/Tiếp tục/);
});
