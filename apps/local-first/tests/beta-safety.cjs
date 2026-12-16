const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,"../dist");
const app=fs.readFileSync(path.join(root,"src/app.js"),"utf8");
const code=app.slice(app.indexOf("function workoutHold"),app.indexOf("function undoSet"));
const action=app.slice(app.indexOf("function complete(count)"),app.indexOf("let lastFinishReceipt"));
const day="2026-12-15";
function setup(profile={}, active=null, opts={}){
 let render=0,saves=0; const views=[];
 const scope={Date,saveBusy:false,blockedWrite:false, state:{flags:{},active},dateKey:()=>day,profile:()=>profile,
   show:(t,h)=>views.push([t,h]),esc: t=>t,btn:t=>t,save:()=>{saves++;return !opts.fail;},
   render:()=>render++,work:()=>{},daily:()=>false,planned:()=>{throw Error("must not plan");},DB_MAP:{},
   $:id=>id==="#painChk"?{checked:opts.pain}:id==="#reps"?{value:10}:null,
   d:{querySelectorAll:()=>{throw Error("must stop before validation");}}};
 vm.createContext(scope);vm.runInContext(code+action,scope);
 return {scope,views,saves:()=>saves};
}
test("pain stops immediately, leaves previous reps unchanged and prevents continuing that day",async()=>{
 const a={status:"in_progress",count:1,results:[{id:"prev"}],rest:0};
 const {scope,views,saves}=setup({},a,{pain:true});
 await scope.complete(1);
 assert.equal(a.status,"paused");assert.equal(a.results.length,1);assert.equal(a.count,1);
 assert.equal(scope.state.flags[day+":pain"],true);assert.equal(saves(),1);
 assert.match(views.at(-1)[1],/Không ghi hiệp/);
 await scope.start();
 await scope.startSingle("squat");
 assert.equal(saves(),1);assert.equal(views.length,3);assert.equal(scope.state.active,a);
});
test("health flag blocks both regular and individual workout without mutation",async()=>{
 const {scope,views,saves}=setup({specialCondition:true});
 await scope.start();await scope.startSingle("squat");
 assert.equal(scope.state.active,null);assert.equal(saves(),0);assert.equal(views.length,2);
});
test("storage failure reports pause cannot be persisted, keeps current set untouched",async()=>{
 const a={status:"in_progress",count:0,results:[],rest:0};
 const {scope,views}=setup({},a,{fail:true});
 await scope.reportWorkoutPain();
 assert.equal(a.count,0);assert.equal(a.results.length,0);assert.match(views.at(-1)[1],/Chưa lưu được/);
});
test("artifact contains only the curated clips and no draft gallery",()=>{
 assert.equal(fs.existsSync(path.join(root,"duyet-video.html")),false);
 assert.equal(fs.existsSync(path.join(root,"media/review")),false);
 const repo=require("../dist/content/v1/repo-motion.js");
 const expected=["media/guides/motion/squat-mau-goc.mp4",...Object.values(repo).flatMap(variants=>Object.values(variants).map(clip=>clip[0]))].sort();
 assert.deepEqual(fs.readdirSync(root,{recursive:true}).filter(p=>/\.(mp4|webm)$/i.test(p)).sort(),expected);
});
