const LF_VERSION="v1";
function backupNudge(){
 const done=state.logs.filter(BM_ATTENDANCE.isTraining).length;
 return done>=2&&!state.backupNudgeHidden?'<section class="lf-backup-nudge"><b>Giữ lại '+done+' buổi đã tập</b><p>Lưu một bản sao để không mất tiến độ khi đổi máy.</p>'+btn("Sao lưu tiến độ","openBackup()","red")+btn("Để sau","dismissBackupNudge()","")+'</section>':"";
}
async function dismissBackupNudge(){
 if(saveBusy||blockedWrite)return;
 state.backupNudgeHidden=true;if(await save())render();
}
let qDraft=null, importDraft=null;
const quizGoals={
  fitness:{label:"Vận động đều hơn",hint:"Muốn bớt ì và tạo thói quen tập",goal:"fitness",focus:"balanced"},
  hypertrophy:{label:"Tăng cơ toàn thân",hint:"Muốn cơ thể săn chắc và có cơ hơn",goal:"hypertrophy",focus:"balanced"},
  shoulders:{label:"Tăng cơ, ưu tiên vai và lưng",hint:"Muốn vai và lưng trên nổi bật hơn",goal:"hypertrophy",focus:"v_taper"},
  strength:{label:"Khỏe hơn, nâng được nặng hơn",hint:"Muốn cải thiện sức mạnh",goal:"strength",focus:"balanced"},
  fat_loss:{label:"Vận động để hỗ trợ giảm mỡ",hint:"Muốn một lịch tập dễ duy trì; không tự cắt calo",goal:"fat_loss",focus:"balanced"},
};
const setupEnv={
  basic:{label:"Ở nhà · không tạ",environment:"home",gear:"Không cần tạ",equipment:["wall","chair"]},
  dumbbells:{label:"Ở nhà · có tạ đơn",environment:"home",gear:"Tạ đơn",equipment:["wall","chair","db"]},
  gym:{label:"Phòng gym",environment:"gym",gear:"Gym & Máy",equipment:null}
};
const quizLevels={new:"Mới tập",returning:"Tập lại sau khi nghỉ",regular:"Đang tập đều"};
const presets={"2x20":{days:[0,3],min:20},"3x30":{days:[0,2,4],min:30},"3x45":{days:[0,2,4],min:45},"4x45":{days:[0,1,3,5],min:45}};
const scheduleLabel=k=>presets[k].days.length+" buổi · "+presets[k].min+" phút/buổi";
function quizIdentity(name, age) {
  const clean=String(name ?? "").trim().replace(/\s+/g," ");
  const years=Number(age);
  if (!clean || clean.length>40 || /[<>]/.test(clean)) return {error:"Nhập tên gọi tối đa 40 ký tự, không dùng < hoặc >."};
  if (!Number.isInteger(years) || years<1 || years>120) return {error:"Nhập tuổi bằng số nguyên."};
  if (years<18) return {error:"Quiz này chỉ tạo lịch cho người từ 18 tuổi. Chưa có lịch hay hồ sơ nào được lưu."};
  return {name:clean,age:years};
}
function quizPlan(draft, old, hold, key, id, gymEquipment){
  const goal=quizGoals[draft.goal], env=setupEnv[draft.env], slot=presets[draft.schedule];
  return {...old,id,key,goal:goal.goal,focus:goal.focus,environment:env.environment,gear:env.gear,
    equipment:[...(env.equipment || gymEquipment)],days:[...slot.days],min:slot.min,time:old?.time||"18:00",
    level:draft.level==="regular"?"Trung cấp":"Mới tập",split:"auto",customMuscles:[],
    avoid:old?.avoid||[],avoidIds:old?.avoidIds||[],
    specialCondition:!!hold,contentVersion:LF_VERSION,engineVersion:"v2"};
}
function openProfile(){
  if(!profile())return quickSetup(0);
  const name=state.identity?.name;
  show("Hồ sơ trên máy",(name?'<p><b>'+esc(name)+'</b> · '+esc(state.identity.age)+' tuổi</p>':"")+btn("Làm quiz để chỉnh lịch","quickSetup(0)","wide red")+
    btn("Tinh chỉnh nâng cao","config()","wide")+btn("Sao lưu & khôi phục","openBackup()","wide"));
}
function guestMenu(){openBackup();}
function quizChoices(name, options, value){
 return '<div class="quiz-choices">'+Object.entries(options).map(([k,v])=>'<label class="quiz-choice"><input type="radio" name="'+name+'" value="'+k+'" '+(k===value?"checked":"")+' required><span><b>'+esc(typeof v==="string"?v:v.label)+'</b>'+(v.hint?'<small>'+esc(v.hint)+'</small>':"")+'</span></label>').join("")+'</div>';
}
function quizFrame(step,title,html,onSubmit){
  show(title,'<div class="quiz-shell"><div class="quiz-progress" aria-label="Bước '+step+' trên 4"><span>Bước '+step+'/4</span><progress max="4" value="'+step+'"></progress></div>'+html+'</div>');
  const heading=d.querySelector("h2");
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
  const form=d.querySelector("#quiz-form");
  if(form)form.addEventListener("submit",event=>{
    event.preventDefault();onSubmit(new FormData(form));
  });
}
function quickSetup(step, back=false){
  if(state.active)return show("Đang có buổi tập",'<p>Kết thúc buổi đang dở trước khi đổi kế hoạch.</p>'+btn("Tiếp tục buổi tập","start()","wide red"));
  if(step===0&&!back){
    qDraft={name:state.identity?.name||"",age:state.identity?.age||"",env:"",level:"",schedule:null};
  }
  if(!qDraft)return;
  qDraft.preview=null;
  const backBtn=step?btn("Quay lại",`quickSetup(${step-1},true)`,"wide"):"";
  const form=(body,label)=>'<form id="quiz-form">'+body+'<p id="quiz-status" role="alert" hidden></p><button class="wide red" type="submit">'+label+'</button>'+backBtn+'</form>';
  const fail=msg=>{const e=d.querySelector("#quiz-status");e.hidden=false;e.textContent=msg;};
  if(step===0)return quizFrame(1,"BetterMe gọi bạn là gì?",form(
    '<p>Dùng tên gọi hoặc biệt danh. Tên và tuổi chỉ lưu trong trình duyệt này khi bạn xác nhận.</p><label>Tên gọi<input name="name" type="text" maxlength="40" required value="'+esc(qDraft.name)+'" placeholder="Ví dụ: Minh"></label><label>Tuổi<input name="age" type="number" inputmode="numeric" min="1" max="120" step="1" required value="'+esc(qDraft.age)+'"></label>',"Tiếp tục"),data=>{
      qDraft.name=data.get("name");qDraft.age=data.get("age");
      const info=quizIdentity(qDraft.name,qDraft.age);if(info.error)return fail(info.error);
      Object.assign(qDraft,info);quickSetup(1);
    });
  if(step===1)return quizFrame(2,"Bạn muốn thay đổi điều gì nhất?",form(
    '<p>Chọn điều gần với ý bạn nhất. Không cần biết tên chương trình tập.</p>'+quizChoices("goal",quizGoals,qDraft.goal),"Tiếp tục"),data=>{
      const k=data.get("goal");if(Object.hasOwn(quizGoals,k)){qDraft.goal=k;quickSetup(2);}
    });
  if(step===2){
    const scheduleOptions=Object.fromEntries(Object.keys(presets).map(k=>[k,scheduleLabel(k)]));
    quizFrame(3,"Lịch nào hợp với bạn?",form(
      '<label>Nơi và dụng cụ tập<select name="env" required><option value="">Chọn nơi tập</option>'+Object.entries(setupEnv).map(([k,v])=>'<option value="'+k+'" '+(k===qDraft.env?"selected":"")+'>'+esc(v.label)+'</option>').join("")+'</select></label>'+
      '<label>Dạo này bạn tập thế nào?<select name="level" required><option value="">Chọn mức gần nhất</option>'+Object.entries(quizLevels).map(([k,v])=>'<option value="'+k+'" '+(k===qDraft.level?"selected":"")+'>'+esc(v)+'</option>').join("")+'</select></label>'+
      '<label>Bạn rảnh tập bao nhiêu?<select name="schedule" required><option value="">Chọn nhịp tập</option>'+Object.entries(scheduleOptions).map(([k,v])=>'<option value="'+k+'" '+(k===qDraft.schedule?"selected":"")+'>'+esc(v)+'</option>').join("")+'</select></label><small>Ngày tập và thời lượng có thể chỉnh sau.</small>',"Xem bước cuối"),data=>{
        const env=data.get("env"),level=data.get("level"),schedule=data.get("schedule");
        if(!Object.hasOwn(setupEnv,env)||!Object.hasOwn(quizLevels,level)||!Object.hasOwn(presets,schedule))return;
        Object.assign(qDraft,{env,level,schedule});quickSetup(3);
      });
    const level=d.querySelector('[name="level"]'), schedule=d.querySelector('[name="schedule"]');
    level.addEventListener("change",()=>{if(!schedule.value&&level.value)schedule.value=level.value==="regular"?"3x30":"2x20";});
    return;
  }
  quizFrame(4,"Một lưu ý trước khi xem lịch",
    '<p>Bạn đang đau bất thường, có chấn thương, đang mang thai hoặc được dặn hạn chế vận động?</p><p>Không cần ghi chi tiết. Nếu có hoặc chưa chắc, BetterMe sẽ không bật lịch tập tự động.</p>'+
    btn("Không · Xem lịch đề xuất","quickPreview(false)","wide red")+btn("Có hoặc chưa chắc","quickPreview(true)","wide")+backBtn);
}
function quickPreview(hold){
  const identity=quizIdentity(qDraft?.name,qDraft?.age);
  if(identity.error||!Object.hasOwn(quizGoals,qDraft?.goal)||!Object.hasOwn(setupEnv,qDraft?.env)||
     !Object.hasOwn(quizLevels,qDraft?.level)||!Object.hasOwn(presets,qDraft?.schedule)||state.active)return;
  const start=dateKey(), hasPain=!!(state.flags[start+":pain"]||profile()?.abnormalPain);
  const paused=!!(hold||hasPain);
  const next=quizPlan(qDraft,profile(),paused,start,uid(),LIB_DATA.ENVIRONMENTS.gym.default_equipment);
  const rows=paused?[]:Array.from({length:7},(_,i)=>{
    const key=dateKey(i,new Date(start+"T12:00"));
    return {key,dayName:new Date(key+"T12:00").toLocaleDateString("vi-VN",{weekday:"long"}),...planned(next,key)};
  });
  const workouts=rows.filter(r=>!r.isRestDay);
  const viable=!paused&&workouts.length===next.days.length&&workouts.every(r=>!r.blocked&&r.ids.length&&r.seconds>0&&r.seconds<=next.min*60);
  qDraft.preview={identity,next,start,rev:repo.current.rev,canSave:paused||viable,hold:!!hold,sourcePlan:profile()?.id};
  const head='<p><b>'+esc(identity.name)+', đây là lịch gợi ý của bạn.</b></p><div class="quiz-summary"><b>'+esc(quizGoals[qDraft.goal].label)+'</b><span>'+esc(setupEnv[qDraft.env].label)+' · '+esc(scheduleLabel(qDraft.schedule))+'</span><span>'+esc(quizLevels[qDraft.level])+'</span></div>';
  const days='<ul class="lf-week quiz-week">'+rows.map(r=>'<li><b>'+esc(r.dayName)+' · '+esc(short(r.key))+'</b><span>'+
    (r.isRestDay?'Nghỉ':r.ids.length&&!r.blocked?'Khoảng '+Math.ceil(r.seconds/60)+' phút · '+esc(r.ids.map(i=>DB_MAP[i]?.name_vi||i).join(" · ")):"Chưa đủ bài phù hợp")+'</span></li>').join("")+'</ul>';
  quizFrame(4,"Xem trước 7 ngày",paused?
    '<p class="alert-box">Chưa bật lịch tập tự động cho hồ sơ này. Bạn vẫn có thể xem Thư viện và nhật ký.</p>'+btn("Lưu hồ sơ, chưa bật tập","confirmQuick()","wide red")+btn("Quay lại","quickSetup(3,true)","wide"):
    head+days+(viable?'<p class="quiz-disclaimer">Lịch gợi ý và video đang ở bản thử nghiệm, chưa được duyệt chuyên môn.</p>'+btn("Dùng lịch này","confirmQuick()","wide red"):
    '<p class="alert-box">Chưa đủ bài phù hợp cho tất cả các buổi. Chọn lại nơi tập hoặc thời lượng; chưa có gì được lưu.</p>')+
    btn("Chỉnh nơi tập hoặc thời lượng","quickSetup(2,true)","wide")+btn("Chọn lại mục tiêu","quickSetup(1,true)","wide"));
}
async function confirmQuick(){
  const p=qDraft?.preview;
  if(saveBusy||blockedWrite||!p?.canSave||state.active)return;
  if(p.start!==dateKey()||p.sourcePlan!==profile()?.id)return quickPreview(p.hold);
  saveBusy=true;
  try{
    const candidate={...state,identity:p.identity,plans:[...state.plans,p.next],initial:state.initial||p.next};
    const result=await repo.write(candidate,p.rev);
    if(!result.ok){
      blockedWrite=true;pendingBackup=null;
      return showStorageConflict("Tab khác vừa thay đổi hồ sơ. Lịch mới chưa được lưu và không ghi đè dữ liệu.");
    }
    state=candidate;qDraft=null;selected=dateKey();d.close();go(0);
  }catch{
    show("Chưa lưu lịch",'<p role="alert">Dữ liệu hiện tại vẫn giữ nguyên. Bạn có thể thử lưu lại.</p>'+
      btn("Thử lưu lại","confirmQuick()","wide red")+btn("Quay lại xem lịch","quickPreview("+p.hold+")","wide"));
  }finally{saveBusy=false;}
}
function downloadBackup(draft=false){
  const data=draft?pendingBackup:repo.current.state;
  if(!data)return;
  const url=URL.createObjectURL(new Blob([BM_LOCAL.encode(data)],{type:"application/json"}));
  const a=document.createElement("a");a.href=url;
  a.download="BetterMe-"+(draft?"chua-luu-":"sao-luu-")+dateKey()+".json";
  a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function openBackup(){
  show("Sao lưu & khôi phục",'<p>Dữ liệu chỉ nằm trong trình duyệt này. File sao lưu có thông tin cá nhân, anh/chị nên giữ riêng. Đổi máy hoặc xóa dữ liệu trình duyệt có thể làm mất tiến độ.</p>'+
    (repo.current.state?btn("Xuất bản sao lưu JSON","downloadBackup()","wide red"):'<p>Chưa có dữ liệu đã lưu để xuất.</p>')+
    '<label for="bm-import">Chọn bản sao lưu BetterMe (.json)</label><input id="bm-import" type="file" accept=".json,application/json"><p id="bm-import-status" role="status"></p>');
  $("#bm-import").onchange=async(e)=>{
    const file=e.target.files?.[0], target=e.target; if(!file)return;
    try{if(file.size>BM_LOCAL.LIMIT)throw Error("File vượt 8 MB.");
      const backup=BM_LOCAL.decode(await file.text());
      if(target.isConnected) await previewRestore(backup);
    }catch(err){if(target.isConnected)$("#bm-import-status").textContent=err.message;}
  };
}
function restoreStats(s){
  if(!s)return "Không có dữ liệu";
  const v=BM_LOCAL.summary(s);
  return v.logs+" buổi · "+v.plans+" lịch · "+v.checkins+" lần điểm danh"+(v.active?" · Có buổi đang dở":"")+
    (v.first?" · "+v.first+" đến "+v.last:"");
}
async function previewRestore(backup,stale=false){
  const latest=await repo.readLatest();
  importDraft={backup,revision:latest.rev};
  show("Xem trước bản khôi phục",`${stale?'<p role="alert">Tab khác vừa thay đổi dữ liệu. Chưa thay thế gì. Hãy xem lại hai bản.</p>':""}
    <p><b>Đang lưu trên máy:</b> ${esc(restoreStats(latest.state))}</p>
    <p><b>Trong file:</b> ${esc(restoreStats(backup))}</p>
    <p>Chỉ thay thế trên trình duyệt này khi bạn xác nhận. Không gộp và không tải dữ liệu lên server.</p>`+
    (latest.state?btn("Xuất bản hiện tại trước","downloadLatest()","wide"):"")+
    btn("Thay dữ liệu bằng bản sao lưu","confirmRestore()","wide red")+btn("Hủy","openBackup()","wide"));
}
async function downloadLatest(){
  const before=pendingBackup; pendingBackup=(await repo.readLatest()).state;downloadBackup(true);pendingBackup=before;
}
async function confirmRestore(){
  if(saveBusy||!importDraft)return; saveBusy=true;
  const {backup,revision}=importDraft;
  try{
    const r=await repo.write(backup,revision);
    if(!r.ok)return await previewRestore(backup,true);
    state={...blankLocal(),...backup}; importDraft=null; pendingBackup=null; blockedWrite=false;
    d.close();go(0);
  }catch{show("Chưa khôi phục",'<p>Không ghi được dữ liệu. Bản hiện tại vẫn giữ nguyên.</p>'+btn("Quay lại sao lưu","openBackup()","wide"));}
  finally{saveBusy=false;}
}
