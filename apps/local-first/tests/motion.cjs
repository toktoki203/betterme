const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
const dist=path.resolve(__dirname,"../dist");
const lib=require("../dist/content/v1/catalog.js");
const manifest=require("../dist/content/v1/repo-motion.js");
const sha=require("./repo-motion-sha256.json");
const code=fs.readFileSync(path.join(dist,"src/app.js"),"utf8");
const ctx={BM_REPO_MOTION:manifest,esc:x=>x};
vm.runInNewContext(code.slice(code.indexOf("const MOTION_GUIDES"),code.indexOf("function mountMotionGuide"))+";this.asset=motionAsset;this.guide=motionGuide;this.choices=motionVariants;",ctx);
const hash=path=>crypto.createHash("sha256").update(fs.readFileSync(path)).digest("hex");
test("all 54 exercises map only to repo media bearing their exact ID, with byte-for-byte copies",()=>{
 assert.equal(sha.commit,"6abd7c80d314511834977a4e135e615ca706dbf8");
 assert.deepEqual(Object.keys(manifest).sort(),lib.EXERCISES.map(e=>e.id).sort());
 let clips=0;
 for(const [id, variants] of Object.entries(manifest)){
   for(const [key, [video,poster,width,height,duration]] of Object.entries(variants)){
     const dir="media/repo-motion/6abd7c8/"+id+"/", suffix=key==="main"?"":"-"+key;
     assert.equal(video,dir+"loop"+suffix+".mp4");assert.equal(poster,dir+"poster"+suffix+".webp");
     assert.equal(hash(path.join(dist,video)), sha.files[video]);assert.equal(hash(path.join(dist,poster)), sha.files[poster]);
     assert.ok(width>0 && height>0 && duration>=1);clips++;
   }
 }
 assert.equal(clips,70);
});
test("eight side pairs, legacy squat choice, no fallback to another exercise or autoplay",()=>{
 const sides=Object.entries(manifest).filter(([,a])=>a.left && a.right);
 assert.equal(sides.length,8);
 for(const [id,a] of sides){
  const markup=ctx.guide(lib.BY_ID[id]);
  assert.match(markup,/value="left"/); assert.match(markup,/value="right"/);
  assert.notEqual(sha.files[a.left[0]],sha.files[a.right[0]]);
 }
 assert.match(ctx.guide(lib.BY_ID.squat),/Mẫu gốc 20 giây/);
 assert.equal(hash(path.join(dist,"media/guides/motion/squat-mau-goc.mp4")),"fcef85662d6ac1fac7d3cb8a5d86b79574ad440bfb3a12d57fad05a85bbe082b");
 assert.equal(ctx.guide({id:"constructor"}),"");
 for(const e of lib.EXERCISES){
   const html=ctx.guide(e);
   assert.match(html,/playsinline preload="none"/);
   assert.doesNotMatch(html,/<source|\sautoplay[\s=>]|<video[^>]+\ssrc=/);
 }
 assert.match(fs.readFileSync(path.join(dist,"index.html"), "utf8"), /media-src 'self';/);
 assert.match(code, /\$\{live \? logger\(idOrIdx\) : ""\}\s*\$\{motionGuide\(exObj\)\}/);
});
test("exercise details have video and written cues instead of the still-image lesson", () => {
 const html = [];
 const exercise = lib.BY_ID.goblet;
 const view = {
  resolveEx: () => exercise,
  state: { active: { queue: [exercise.id], count: 0, sets: 1 }, flags: {}, logs: [] },
  profile: () => ({}), planned: () => ({ ids: [] }), selected: "2026-12-16", today: "2026-12-16",
  lastPerfFor: () => null, doubleProgressionV2: () => ({}), muscleLabel: x => x, equipLabel: x => x,
  bodyMapSvg: () => "", btn: name => name, logger: () => "LOG_SET_CONTROL", mountMotionGuide: () => {},
  motionGuide: ctx.guide, esc: x => x, show: (title, body) => html.push(body),
 };
 vm.runInNewContext(code.slice(code.indexOf("function demo("), code.indexOf("function list(")) + "\nthis.demo = demo;", view);
 view.demo(exercise.id);
 view.demo(exercise.id, true);
 for (const markup of html) {
   assert.match(markup, /<video controls playsinline/);
   assert.match(markup, /Cách tập/);
   assert.doesNotMatch(markup, /<img |Ảnh hướng dẫn|pose-track/);
 }
 assert.match(html[1], /LOG_SET_CONTROL[\s\S]*<video/);
 assert.doesNotMatch(code, /imageGuide\(|mountImageGuide\(|plate\.webp|static-pose-thumb/);
 assert.match(code, /failure\.hidden = false;\s*d\.querySelector\("\.exercise-cues"\)\?\.setAttribute\("open", ""\)/);
});
