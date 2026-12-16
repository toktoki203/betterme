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
  const goal=quizGoals[draft.goal], env=setupEnv[draft.env], slot=validQuizDays(draft.days)?{days:[...draft.days],min:Number(draft.minutes)}:presets[draft.schedule];
  return {...old,id,key,goal:goal.goal,focus:goal.focus,environment:env.environment,gear:env.gear,
    equipment:[...(env.equipment || draft.equipment || gymEquipment)],days:[...slot.days],min:slot.min,time:old?.time||"18:00",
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
const quizArt={
  fitness:"chair_squat",hypertrophy:"goblet",shoulders:"lateral",strength:"db_press",fat_loss:"cycle",
  new:"chair_squat",returning:"curl",regular:"cable_row",basic:"plank",dumbbells:"goblet",gym:"chest_press"
};
const quizDays=["T2","T3","T4","T5","T6","T7","CN"];
function quizImage(id){
  return '<img alt="" width="72" height="80" src="./media/'+id+'/v1/m/poster.webp">';
}
function quizChoices(name,options,value){
  return '<div class="picks">'+Object.entries(options).map(([k,v])=>
    '<label class="pick">'+quizImage(quizArt[k])+'<span><b>'+esc(v.label||v)+'</b>'+
    (v.hint?'<small>'+esc(v.hint)+'</small>':'')+'</span><input required type="radio" name="'+name+'" value="'+k+'" '+(value===k?'checked':'')+'></label>'
  ).join("")+'</div>';
}
function quizFrame(step,title,html,onSubmit){
  const prev=qDraft.step||1;
  qDraft.step=step;
  const stage=["Thông tin","Mục tiêu","Kinh nghiệm","Nơi tập","Lịch tập","Sức khỏe","Kế hoạch"][step-1];
  const back=step>1?btn("‹","quickSetup("+(step-2)+",true)","qback"):"<span></span>";
  show(title,'<section class="wizard"><div class="qtop">'+back+
    '<strong>'+stage+' · '+step+'/7</strong>'+btn("×","closeModal()","qclose")+'</div>'+
    '<div role="progressbar" aria-label="Tiến trình" aria-valuemin="0" aria-valuemax="7" aria-valuenow="'+step+'"><i style="--from:'+prev/7+';--to:'+step/7+'"></i></div>'+
    '<div class="qbody '+(prev>step?'reverse':'')+'"><h2 tabindex="-1">'+esc(title)+'</h2>'+html+'</div></section>');
  const root=d.querySelector(".wizard");
  if(!root)return;
  d.querySelector(".sticky").hidden=true;
  root.querySelector(".qback")?.setAttribute("aria-label","Quay lại");
  root.querySelector(".qclose").setAttribute("aria-label","Đóng");
  root.querySelector("h2").focus({preventScroll:true});
  const form=root.querySelector("form");
  if(!form)return;
  function sync(){
    const data=new FormData(form);
    for(const field of ["name","age","env","goal","level","minutes"])
      if(data.has(field))qDraft[field]=data.get(field);
    if(step===4){
      qDraft.equipment=data.getAll("gear");
      form.querySelector("fieldset").hidden=qDraft.env!=="gym";
    }
    if(step===5){
      qDraft.days=data.getAll("day").map(Number);
      form.querySelector("output").textContent=qDraft.days.length+" buổi/tuần · "+qDraft.minutes+" phút/buổi";
    }
    form.querySelector("#quiz-status").hidden=true;
  }
  form.addEventListener("input",sync);
  form.addEventListener("submit",event=>{
    event.preventDefault();sync();onSubmit();
  });
}
function quickSetup(step,back=false){
  if(state.active)return show("Đang có buổi tập",'<p>Kết thúc buổi đang dở trước khi đổi kế hoạch.</p>'+btn("Tiếp tục buổi tập","start()","wide red"));
  if(step===0&&!back)qDraft={name:state.identity?.name||"",age:state.identity?.age||"",equipment:[],days:[0,2,4],minutes:"30"};
  if(!qDraft)return;
  qDraft.preview=null;
  const fail=msg=>{
    const e=d.querySelector("#quiz-status");e.hidden=false;e.textContent=msg;e.scrollIntoView({block:"nearest"});
  };
  function page(title,body,validate){
    quizFrame(step+1,title,'<form id="quiz-form">'+body+'<div class="qfoot"><p id="quiz-status" role="alert" hidden></p><button type="submit" class="wide red">Tiếp tục</button></div></form>',()=>{
      const error=validate?.();
      if(error)return fail(error);
      quickSetup(step+1);
    });
  }
  if(step===0)return page("Mình gọi bạn là gì?",
    '<p>Chọn tên bạn muốn thấy mỗi khi mở BetterMe.</p>'+
    '<label>Tên hoặc biệt danh<input name="name" autocomplete="nickname" maxlength="40" type="text" required value="'+esc(qDraft.name)+'" placeholder="Ví dụ: Minh"></label>'+
    '<label>Tuổi<input name="age" type="number" inputmode="numeric" min="1" max="120" step="1" required value="'+esc(qDraft.age)+'" placeholder="Từ 18 tuổi"></label>'+
    '<small>Thông tin chỉ lưu trên thiết bị này sau khi bạn xác nhận kế hoạch.</small>',()=>quizIdentity(qDraft.name,qDraft.age).error);
  if(step===1)return page("Bạn muốn đạt điều gì?",'<p>Chọn một mục tiêu chính cho lịch tập.</p>'+quizChoices("goal",quizGoals,qDraft.goal));
  if(step===2)return page("Dạo này bạn tập thế nào?",quizChoices("level",quizLevels,qDraft.level));
  if(step===3){
    const gear=LIB_DATA.ENVIRONMENTS.gym.default_equipment.map(k=>
      '<label><input type="checkbox" name="gear" value="'+k+'" '+(qDraft.equipment.includes(k)?"checked":"")+'>'+esc(LIB_DATA.EQUIPMENT_VI[k]||k)+'</label>').join("");
    return page("Bạn sẽ tập ở đâu?",quizChoices("env",setupEnv,qDraft.env)+
      '<fieldset '+(qDraft.env==="gym"?"":"hidden")+'><legend>Chọn dụng cụ bạn có</legend><div class="gear">'+gear+'</div></fieldset>',
      ()=>qDraft.env==="gym"&&!qDraft.equipment.length?"Chọn ít nhất một dụng cụ có ở phòng gym.":"");
  }
  if(step===4){
    const days=quizDays.map((day,i)=>'<label><input type="checkbox" name="day" aria-label="'+(i===6?'Chủ nhật':'Thứ '+(i+2))+'" value="'+i+'" '+(qDraft.days.includes(i)?'checked':'')+'><span>'+day+'</span></label>').join("");
    const times=[20,30,45].map(n=>'<label><input type="radio" name="minutes" value="'+n+'" '+(Number(qDraft.minutes)===n?'checked':'')+'><span>'+n+' phút</span></label>').join("");
    return page("Bạn rảnh ngày nào?",'<p>Chạm để chọn hoặc bỏ ngày tập. Chọn từ 2 đến 4 ngày mỗi tuần.</p>'+
      '<fieldset><legend>Ngày tập</legend><div class="qdays">'+days+'</div></fieldset>'+
      '<fieldset><legend>Thời lượng mỗi buổi</legend><div class="qtimes">'+times+'</div></fieldset>'+
      '<output aria-live="polite">'+qDraft.days.length+' buổi/tuần · '+qDraft.minutes+' phút/buổi</output>',
      ()=>!validQuizDays(qDraft.days)?"Hãy chọn từ 2 đến 4 ngày tập.":"");
  }
  quizFrame(6,"Trước khi lên lịch",
    '<p>Bạn đang đau bất thường, có chấn thương, đang mang thai hoặc được dặn hạn chế vận động?</p><p>Nếu có hoặc chưa chắc, BetterMe sẽ tạm dừng tạo lịch tự động. Bạn không cần ghi chi tiết.</p>'+
    btn("Không · Xem lịch đề xuất","quickPreview(false)","wide red")+btn("Có hoặc chưa chắc","quickPreview(true)","wide"));
}
function validQuizDays(days){
  return Array.isArray(days)&&days.length>=2&&days.length<=4&&new Set(days).size===days.length&&days.every(i=>Number.isInteger(i)&&i>=0&&i<=6);
}
function quickPreview(hold){
  const identity=quizIdentity(qDraft?.name,qDraft?.age);
  if(identity.error||!Object.hasOwn(quizGoals,qDraft?.goal)||!Object.hasOwn(setupEnv,qDraft?.env)||
     !Object.hasOwn(quizLevels,qDraft?.level)||!(qDraft.days ? validQuizDays(qDraft.days)&&[20,30,45].includes(Number(qDraft.minutes)) : Object.hasOwn(presets,qDraft.schedule))||state.active)return;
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
  const head='<p><b>'+esc(identity.name)+', đây là lịch gợi ý của bạn.</b></p><div class="quiz-summary"><b>'+esc(quizGoals[qDraft.goal].label)+'</b><span>'+esc(setupEnv[qDraft.env].label)+' · '+esc(next.days.length+" buổi · "+next.min+" phút/buổi")+'</span><span>'+esc(quizLevels[qDraft.level])+'</span></div>';
  const days='<ul class="lf-week quiz-week">'+rows.map(r=>{
    const label=esc(r.dayName)+" · "+esc(short(r.key));
    if(r.isRestDay)return '<li><div class="restday">'+label+'<span>Nghỉ</span></div></li>';
    if(!r.ids.length||r.blocked)return '<li>'+label+' · Chưa đủ bài phù hợp</li>';
    const items=r.ids.map(id=>'<div>'+esc(DB_MAP[id]?.name_vi||id)+
      (r.counts?.[id]?" × "+r.counts[id]+" hiệp":"")+'</div>').join("");
    return '<li><details><summary>'+label+'<span>'+Math.ceil(r.seconds/60)+' phút</span></summary>'+items+'</details></li>';
  }).join("")+'</ul>';
  quizFrame(7,paused?"Lưu hồ sơ":"7 ngày của bạn",paused?
    '<p class="alert-box">Chưa bật lịch tập tự động cho hồ sơ này. Bạn vẫn có thể xem Thư viện và nhật ký.</p>'+btn("Lưu hồ sơ, chưa bật tập","confirmQuick()","wide red")+btn("Quay lại","quickSetup(5,true)","wide"):
    head+days+(viable?'<p class="quiz-disclaimer">Lịch gợi ý và video đang ở bản thử nghiệm, chưa được duyệt chuyên môn.</p>'+btn("Dùng lịch này","confirmQuick()","wide red"):
    '<p class="alert-box">Chưa đủ bài phù hợp cho tất cả các buổi. Thử đổi dụng cụ hoặc thời lượng. Lịch chưa được lưu.</p>')+
    btn("Đổi nơi tập hoặc dụng cụ","quickSetup(3,true)","wide")+btn("Đổi ngày hoặc thời lượng","quickSetup(4,true)","wide")+btn("Chọn lại mục tiêu","quickSetup(1,true)","wide"));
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
