const {test}=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm"), path=require("node:path");
const app=fs.readFileSync(path.join(__dirname,"../dist/src/app.js"),"utf8");
const code=app.slice(app.indexOf("async function changeRest("),app.indexOf("let lastFinishReceipt"));
function fixture(options={}){
 let ms=240000, saves=0, views=0, rendered=0, release;
 const day="2026-12-16";
 const a={id:"q",key:day,count:0,queue:["left","left"],rest:0,results:[],rests:{},status:"in_progress"};
 const ex={id:"left",per_side:true,name_vi:"Bài một bên"};
 const values={kg:null,reps:10,repsR:12,rir:null,breaks:30};
 const el={checkValidity:()=>!options.invalid,closest:()=>null,reportValidity:()=>views++};
 const clock={dataset:{},innerHTML:""};
 const ctx={state:{active:a},saveBusy:false,blockedWrite:false,Date:{now:()=>ms},
   resolveEx:()=>ex,n:k=>values[k],$:k=>k==="#clock"?clock:["#reps","#kg","#repsR"].includes(k)?el:null,
   d:{open:true,querySelectorAll:()=>[el]},ring:()=>"",render:()=>rendered++,show:()=>views++,
   btn:()=>"",undoButton:()=>"",esc:s=>s,demo:()=>{},workoutHold:()=>options.hold?"blocked":"",
   showWorkoutHold:()=>views++,save:async()=>{saves++;if(options.wait){ctx.saveBusy=true; await new Promise(r=>{release=r});ctx.saveBusy=false;}return true;}};
 vm.runInNewContext(code,ctx);
 return {ctx,a,clock,saves:()=>saves,views:()=>views,rendered:()=>rendered,release:()=>release?.(),advance:n=>{ms+=n}};
}
test("Double tap only records one set; preserve unequal left/right and missing kg/RIR",async()=>{
 const f=fixture({wait:true});
 const p=f.ctx.complete(0); await f.ctx.complete(0);f.release();await p;
 assert.equal(f.saves(),1);assert.equal(f.a.results.length,1);assert.equal(f.a.count,1);
 const r=f.a.results[0];
 assert.equal(r.left.reps,10);assert.equal(r.right.reps,12);assert.equal(r.kg,null);assert.equal(r.rir,null);
});
test("Invalid values, safety hold or expired expected index never write",async()=>{
 for(const mode of [{invalid:true},{hold:true},{}]){
   const f=fixture(mode);
   await f.ctx.complete(mode.invalid || mode.hold?0:1);
   assert.equal(f.saves(),0);
   assert.equal(f.a.results.length,0);
 }
});
test("Add 15 seconds, expired rest does not record another set",async()=>{
 const f=fixture();
 await f.ctx.complete(0);
 const before=f.a.rest;
 await f.ctx.changeRest(false);
 assert.equal(f.a.rest,before+15000);assert.equal(f.a.duration,45);
 assert.match(f.clock.innerHTML,/0:45/);
 f.advance(46000);
 f.ctx.tick();assert.equal(f.a.count,1);assert.equal(f.a.results.length,1);
});
