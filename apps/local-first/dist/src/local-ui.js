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
function quizPlan(draft, old, hold, key, id){
  const goal=quizGoals[draft.goal], env=setupEnv[draft.env], slot=validQuizDays(draft.days)?{days:[...draft.days],min:Number(draft.minutes)}:presets[draft.schedule];
  return {...old,id,key,goal:goal.goal,focus:draft.preserveFocus&&old?.focus?old.focus:goal.focus,environment:env.environment,gear:env.gear,
    equipment:[...(env.equipment || (validQuizEquipment(draft.equipment)) || [])],days:[...slot.days].sort((a,b)=>a-b),min:slot.min,time:old?.time||"18:00",
    level:draft.preserveLevel && old?.level ? old.level : draft.level==="regular"?"Trung cấp":"Mới tập",quizExperience:draft.level,split:old?.split||"auto",customMuscles:goal.focus==="v_taper"?[]:[...(old?.customMuscles||[])],
    avoid:old?.avoid||[],avoidIds:old?.avoidIds||[],
    specialCondition:!!hold,contentVersion:LF_VERSION,engineVersion:"v2"};
}
function openProfile(){
  if(!profile())return quickSetup(0);
  const name=state.identity?.name;
  show("Hồ sơ trên máy",(name?'<p><b>'+esc(name)+'</b> · '+esc(state.identity.age)+' tuổi</p>':"")+btn("Làm quiz để chỉnh lịch","quickSetup(0)","wide red")+
    btn("Tinh chỉnh nâng cao","config()","wide")+btn("Gợi ý & tùy chỉnh","openCoach()","wide")+btn("Sao lưu & khôi phục","openBackup()","wide"));
}
function guestMenu(){openBackup();}
const quizDays=["T2","T3","T4","T5","T6","T7","CN"];
const longQuizDays=["Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy","Chủ nhật"];
const quizArt={hypertrophy:["Tăng cơ","0% 0%"],fat_loss:["Giảm mỡ","100% 0%"],strength:["Tăng sức mạnh","0% 50%"],fitness:["Vận động đều","100% 50%"]};
const quizEnvArt={basic:"plank",dumbbells:"goblet",gym:"chest_press"};
const quizIcons=["db","bench","cable","pulldown","leg_press","pullup_bar","rope","chest_machine","bike"];
function validQuizEquipment(values){
  return [...new Set((Array.isArray(values)?values:[]).filter(k=>Object.hasOwn(LIB_DATA.EQUIPMENT_VI,k)))];
}
function quizDraftFrom(old,identity){
  const goal=old && (LIB_DATA.GOAL_MAP_V1_TO_V2[old.goal] || old.goal);
  const env=old?(old.environment&&old.environment!=="home"&&old.environment!=="gym"?"":old.environment==="gym"||old.gear==="Gym & Máy"?"gym":old.equipment?.includes("db")||old.gear==="Tạ đơn"?"dumbbells":"basic"):"";
  return {name:identity?.name||"",age:identity?.age||"",goal:quizArt[goal]?goal:"",
    focus:old?.focus==="v_taper"?"v_taper":"balanced",preserveFocus:!!old?.focus,
    env, level:old?.quizExperience&&Object.hasOwn(quizLevels,old.quizExperience)?old.quizExperience:"",
    preserveLevel:!!old?.quizExperience,
    equipment:validQuizEquipment(old?.equipment),days:Array.isArray(old?.days)?[...old.days]:[0,2,4],
    minutes:old?.min!=null?([20,30,45].includes(Number(old.min))?String(old.min):""):"30",health:"",
    priorAdvanced:!!old&&((old.days?.length>4)||![20,30,45].includes(Number(old.min))||(!!old.environment&&!["home","gym"].includes(old.environment)))};
}
function quizFrame(step,title,html,onSubmit){
  const prev=Math.min(4,qDraft.step||1), progress=Math.min(step,4);
  qDraft.step=step;
  const stage=["Mục tiêu","Nơi tập","Lịch tập","Sức khỏe","Kết quả"][step-1];
  const back=step>1?btn("‹","quickSetup("+(step-2)+",true)","qback"):'<b class="q-logo" aria-hidden="true">BetterMe</b>';
  show(title,'<section class="wizard q-v8"><div class="qtop">'+back+
    '<strong>'+stage+(step<5?' · '+step+'/4':'')+'</strong>'+btn("×","closeModal()","qclose")+'</div>'+
    '<div role="progressbar" aria-label="Tiến trình" aria-valuemin="0" aria-valuemax="4" aria-valuenow="'+progress+'"><i style="--from:'+prev/4+';--to:'+progress/4+'"></i></div>'+
    '<div class="qbody '+(prev>step?'reverse':'')+'"><h2 tabindex="-1">'+esc(title)+'</h2>'+html+'</div></section>');
  const root=d.querySelector(".wizard");
  if(!root)return;
  d.querySelector(".sticky").hidden=true;
  root.querySelector(".qback")?.setAttribute("aria-label","Quay lại");
  root.querySelector(".qclose").setAttribute("aria-label","Đóng");
  root.querySelector("h2").focus({preventScroll:true});
  const form=root.querySelector("form");
  if(!form)return;
  function sync(event){
    const data=new FormData(form);
    const oldGoal=qDraft.goal;
    for(const field of ["name","age","goal","level","minutes","health"])
      if(data.has(field))qDraft[field]=data.get(field);
    if(event?.target.name==="level")qDraft.preserveLevel=false;
    if(step===1){
      if(oldGoal!==qDraft.goal){qDraft.preserveFocus=false;qDraft.focus="balanced";}
      form.querySelector(".q-focus-link").hidden=qDraft.goal!=="hypertrophy";
      form.querySelector(".q-focus-value").textContent=qDraft.focus==="v_taper"?"Vai và lưng":"Toàn thân";
    }
    if(step===3){
      qDraft.days=data.getAll("day").map(Number);
      form.querySelector("output").textContent=quizWeekBudget(qDraft.days,qDraft.minutes);
      form.querySelector(".q-day-names").textContent=qDraft.days.map(i=>longQuizDays[i]).join(", ");
    }
    form.querySelector("#quiz-status").hidden=true;
  }
  form.addEventListener("input",sync);
  form.addEventListener("submit",event=>{
    event.preventDefault();sync();onSubmit();
  });
  form.querySelectorAll('[name="env"]').forEach(input=>input.addEventListener("change",()=>{
    if(input.value==="gym"){
      form.querySelectorAll('[name="env"]').forEach(r=>r.checked=r.value===qDraft.env);
      quizDrawer("gear",input);
    }else{
      qDraft.env=input.value;
      form.querySelector(".q-equipment-link").hidden=true;
      form.querySelector("#quiz-status").hidden=true;
    }
  }));
}
function quizWeekBudget(days,minutes){
  return days.length+" buổi · "+(minutes?days.length*Number(minutes)+" phút/tuần":"chưa chọn thời lượng");
}
function quizDrawer(type,trigger){
  const root=d.querySelector(".q-v8");
  if(!root||root.querySelector(".q-drawer"))return;
  const gear=type==="gear", title=gear?"Dụng cụ bạn có":"Nhóm cơ ưu tiên";
  const drawer=document.createElement("dialog");
  drawer.className="q-drawer";drawer.setAttribute("aria-labelledby","q-drawer-title");
  const common=["db","bench","cable","pulldown","leg_press","pullup_bar","rope","chest_machine","bike"].filter(k=>Object.hasOwn(LIB_DATA.EQUIPMENT_VI,k));
  const all=Object.keys(LIB_DATA.EQUIPMENT_VI);
  const item=k=>'<label><input type="checkbox" name="gear" value="'+k+'" '+(qDraft.equipment.includes(k)?"checked":"")+'><span>'+
    (quizIcons.includes(k)?'<svg viewBox="0 0 60 40" aria-hidden="true"><use href="./media/v8/equipment.svg#'+k+'"/></svg>':'')+
    esc(LIB_DATA.EQUIPMENT_VI[k])+'</span></label>';
  const image='<div class="q-body-figure"><img src="./media/v8/body-focus.jpg" alt="Minh họa mặt trước và mặt sau" onerror="this.parentElement.hidden=true"><button type="button" class="q-hotspot front" aria-label="Chọn vai"></button><button type="button" class="q-hotspot rear" aria-label="Chọn lưng"></button></div>';
  drawer.innerHTML='<div class="q-drawer-head"><h2 id="q-drawer-title">'+title+'</h2><button type="button" class="q-drawer-close" aria-label="Đóng">×</button></div>'+
    '<form><div class="q-drawer-scroll">'+(gear
      ?'<p>Chọn những dụng cụ bạn có thể sử dụng.</p><div class="q-gear-grid">'+common.map(item).join("")+'</div><details><summary>Xem thêm dụng cụ</summary><div class="q-gear-grid">'+all.filter(k=>!common.includes(k)).map(item).join("")+'</div></details>'
      :'<p>Chạm vào vai hoặc lưng để chọn cả hai.</p>'+image+'<div class="q-focus-choices">'+[["balanced","Toàn thân"],["v_taper","Vai và lưng"]].map(([k,v])=>'<label><input type="radio" name="focus" value="'+k+'" '+(qDraft.focus===k?"checked":"")+'><span>'+v+'</span></label>').join("")+'</div>')+
    '</div><div class="q-drawer-foot"><p role="alert" hidden></p><button class="wide red" type="submit">'+(gear?"Xong · "+qDraft.equipment.length+" dụng cụ":"Áp dụng")+'</button></div></form>';
  root.append(drawer);
  const form=drawer.querySelector("form"), submit=form.querySelector('button[type=submit]'), alert=form.querySelector('[role=alert]');
  const sync=()=>{
    if(gear){submit.textContent="Xong · "+new FormData(form).getAll("gear").length+" dụng cụ";alert.hidden=true;}
    else drawer.querySelector(".q-body-figure").classList.toggle("q-body-neutral",new FormData(form).get("focus")!=="v_taper");
  };
  form.addEventListener("input",sync);
  drawer.querySelectorAll(".q-hotspot").forEach(b=>b.onclick=()=>{form.querySelector('[value="v_taper"]').checked=true;sync();});
  drawer.querySelector(".q-drawer-close").onclick=()=>dismissSheet(drawer);
  drawer.addEventListener("close",()=>{drawer.remove();trigger?.focus({preventScroll:true});},{once:true});
  form.addEventListener("submit",event=>{
    event.preventDefault();
    const data=new FormData(form);
    if(gear){
      const equipment=validQuizEquipment(data.getAll("gear"));
      if(!equipment.length){alert.textContent="Chọn ít nhất một dụng cụ đang có.";alert.hidden=false;return;}
      qDraft.equipment=equipment;qDraft.env="gym";
      root.querySelectorAll('[name="env"]').forEach(r=>r.checked=r.value==="gym");
      const link=root.querySelector(".q-equipment-link");link.hidden=false;
      link.querySelector("span").textContent=equipment.length+" dụng cụ";
      root.querySelector("#quiz-status").hidden=true;
    }else{
      qDraft.focus=data.get("focus")==="v_taper"?"v_taper":"balanced";qDraft.preserveFocus=false;
      root.querySelector(".q-focus-value").textContent=qDraft.focus==="v_taper"?"Vai và lưng":"Toàn thân";
    }
    dismissSheet(drawer);
  });
  prepareSheet(drawer);sync();drawer.showModal();revealSheet(drawer);
}
function quickSetup(step,back=false){
  if(state.active)return show("Đang có buổi tập",'<p>Kết thúc buổi đang dở trước khi đổi kế hoạch.</p>'+btn("Tiếp tục buổi tập","start()","wide red"));
  if(step===0&&!back)qDraft=quizDraftFrom(profile(),state.identity);
  if(!qDraft)return;
  qDraft.preview=null;
  const fail=msg=>{
    const e=d.querySelector("#quiz-status");e.hidden=false;e.textContent=msg;e.scrollIntoView({block:"nearest"});
  };
  const page=(title,body,validate,next=()=>quickSetup(step+1),cta="Tiếp tục")=>
    quizFrame(step+1,title,'<form id="quiz-form" novalidate>'+body+'<div class="qfoot"><p id="quiz-status" role="alert" hidden></p><button type="submit" class="wide red">'+cta+'</button>'+
      (step===0?btn("Khôi phục bản sao lưu","openBackup()","q-quiet wide"):'')+'</div></form>',()=>{
        const error=validate?.();if(error)return fail(error);next();
      });
  const chip=(name,k,label,value,check=false)=>'<label><input type="'+(check?'checkbox':'radio')+'" name="'+name+'" value="'+k+'" '+(value?'checked':'')+'><span>'+esc(label)+'</span></label>';
  if(step===0){
    const goals=Object.entries(quizArt).map(([k,[label,pos]])=>'<label class="q-goal"><input type="radio" name="goal" value="'+k+'" '+(qDraft.goal===k?'checked':'')+'><span class="q-goal-photo" aria-hidden="true" style="background-position:'+pos+'"></span><b>'+label+'</b></label>').join("");
    const exp=Object.entries({new:"Mới tập",returning:"Tập lại",regular:"Tập đều"}).map(([k,v])=>chip("level",k,v,qDraft.level===k)).join("");
    return page("Bạn muốn đạt điều gì?",'<fieldset><legend class="q-sr">Mục tiêu</legend><div class="q-goals">'+goals+'</div></fieldset>'+
      '<button type="button" class="q-focus-link" '+(qDraft.goal==="hypertrophy"?"":"hidden")+' onclick="quizDrawer(\'focus\',this)">Nhóm cơ ưu tiên <span class="q-focus-value">'+(qDraft.focus==="v_taper"?"Vai và lưng":"Toàn thân")+'</span></button>'+
      '<fieldset><legend>Kinh nghiệm tập</legend><div class="q-chips">'+exp+'</div></fieldset>',
      ()=>!qDraft.goal?"Chọn một mục tiêu.":!qDraft.level?"Chọn mức kinh nghiệm tập.":"");
  }
  if(step===1){
    const choices=Object.entries(setupEnv).map(([k,v])=>'<label class="pick"><img alt="" width="56" height="56" src="./media/'+quizEnvArt[k]+'/v1/m/poster.webp" onerror="this.hidden=true"><span><b>'+v.label+'</b></span><input type="radio" name="env" value="'+k+'" '+(qDraft.env===k?'checked':'')+'></label>').join("");
    return page("Bạn tập ở đâu?",'<fieldset><legend class="q-sr">Nơi tập</legend><div class="picks">'+choices+'</div></fieldset>'+
      '<button type="button" class="q-equipment-link" '+(qDraft.env==="gym"?"":"hidden")+' onclick="quizDrawer(\'gear\',this)">Sửa dụng cụ <span>'+qDraft.equipment.length+' dụng cụ</span></button>',
      ()=>!qDraft.env?"Chọn một nơi tập.":qDraft.env==="gym"&&!qDraft.equipment.length?"Chọn ít nhất một dụng cụ đang có.":"");
  }
  if(step===2){
    const days=quizDays.map((day,i)=>'<label><input type="checkbox" name="day" aria-label="'+longQuizDays[i]+'" value="'+i+'" '+(qDraft.days.includes(i)?'checked':'')+'><span>'+day+'</span></label>').join("");
    const times=[20,30,45].map(n=>chip("minutes",n,n+" phút",Number(qDraft.minutes)===n)).join("");
    return page("Bạn rảnh ngày nào?",(qDraft.priorAdvanced?'<p class="bm-note">Lịch nhanh dùng 2–4 buổi và các thời lượng dưới đây. Lịch hiện tại vẫn giữ nguyên cho tới khi bạn xác nhận.</p>':'<p>Chọn từ 2 đến 4 ngày mỗi tuần.</p>')+
      '<fieldset><legend class="q-sr">Ngày tập</legend><div class="qdays">'+days+'</div></fieldset>'+
      '<fieldset><legend>Thời gian mỗi buổi</legend><div class="q-chips">'+times+'</div></fieldset>'+
      '<div class="q-budget"><small>Thời gian dự kiến</small><output aria-live="polite">'+quizWeekBudget(qDraft.days,qDraft.minutes)+'</output><small class="q-day-names">'+qDraft.days.filter(i=>i>=0&&i<7).map(i=>longQuizDays[i]).join(", ")+'</small></div>',
      ()=>!validQuizDays(qDraft.days)?"Chọn từ 2 đến 4 ngày tập.":!qDraft.minutes?"Chọn thời gian mỗi buổi.":"");
  }
  return page("Trước khi lên lịch",'<label>Tên hiển thị · không bắt buộc<input name="name" autocomplete="nickname" maxlength="40" type="text" value="'+esc(qDraft.name)+'" placeholder="Để trống để dùng tên Bạn"></label>'+
    '<label>Tuổi<input name="age" type="number" inputmode="numeric" min="18" max="120" step="1" value="'+esc(qDraft.age)+'" placeholder="Từ 18 tuổi"></label>'+
    '<fieldset><legend>Lưu ý sức khỏe</legend><p>Bạn đang đau bất thường, có chấn thương, đang mang thai hoặc được dặn hạn chế vận động?</p>'+
    '<div class="q-chips">'+chip("health","no","Không",qDraft.health==="no")+chip("health","hold","Có hoặc chưa chắc",qDraft.health==="hold")+'</div></fieldset>'+
    '<small>Nếu có hoặc chưa chắc, BetterMe chưa tạo lịch. Hồ sơ chỉ lưu trên thiết bị.</small>',
    ()=>quizIdentity(qDraft.name?.trim()||"Bạn",qDraft.age).error||(!qDraft.health?"Hãy trả lời câu hỏi sức khỏe.":""),()=>quickPreview(qDraft.health==="hold"),"Xem kế hoạch");
}
function validQuizDays(days){
  return Array.isArray(days)&&days.length>=2&&days.length<=4&&new Set(days).size===days.length&&days.every(i=>Number.isInteger(i)&&i>=0&&i<=6);
}
function quickPreview(hold){
  const identity=quizIdentity(qDraft?.name?.trim()||"Bạn",qDraft?.age);
  if(identity.error||!["no","hold"].includes(qDraft?.health)||!Object.hasOwn(quizGoals,qDraft?.goal)||!Object.hasOwn(setupEnv,qDraft?.env)||
     !Object.hasOwn(quizLevels,qDraft?.level)||!(qDraft.days ? validQuizDays(qDraft.days)&&[20,30,45].includes(Number(qDraft.minutes)) : Object.hasOwn(presets,qDraft.schedule))||state.active||(qDraft.env==="gym"&&!validQuizEquipment(qDraft.equipment).length))return;
  const start=dateKey(), hasPain=!!(state.flags[start+":pain"]||profile()?.abnormalPain);
  const paused=!!(hold||qDraft.health==="hold"||hasPain||profile()?.specialCondition);
  const adjusted=qDraft.goal==="hypertrophy"&&qDraft.focus==="v_taper"?{...qDraft,goal:"shoulders"}:qDraft;
  const next=quizPlan(adjusted,profile(),paused,start,uid());
  const rows=paused?[]:Array.from({length:7},(_,i)=>{
    const key=dateKey(i,new Date(start+"T12:00"));
    return {key,dayName:new Date(key+"T12:00").toLocaleDateString("vi-VN",{weekday:"long"}),...planned(next,key)};
  });
  const workouts=rows.filter(r=>!r.isRestDay);
  const viable=!paused&&workouts.length===next.days.length&&workouts.every(r=>!r.blocked&&r.ids.length&&r.seconds>0&&r.seconds<=next.min*60);
  qDraft.preview={identity,next,start,rev:repo.current.rev,canSave:paused||viable,hold:!!hold,sourcePlan:profile()?.id};
  const head='<div class="quiz-summary"><b>'+esc(quizGoals[adjusted.goal].label)+'</b><span>'+esc(next.days.length+" buổi · "+next.min+" phút/buổi")+'</span></div>';
  const reason=viable?'<p class="quiz-reason">Lịch khớp ngày bạn chọn. Buổi dài nhất dự kiến '+Math.ceil(Math.max(...workouts.map(r=>r.seconds))/60)+' phút.</p>':"";
  const days='<ul class="lf-week quiz-week">'+rows.map(r=>{
    const label=esc(r.dayName)+" · "+esc(short(r.key));
    if(r.isRestDay)return '<li><div class="restday">'+label+'<span>Nghỉ</span></div></li>';
    if(!r.ids.length||r.blocked)return '<li>'+label+' · Chưa đủ bài phù hợp</li>';
    const items=r.ids.map(id=>'<div>'+esc(DB_MAP[id]?.name_vi||id)+
      (r.counts?.[id]?" × "+r.counts[id]+" hiệp":"")+'</div>').join("");
    return '<li><details name="preview"><summary><div>'+label+'<small>'+esc(r.kind||"Buổi tập")+'</small></div><span>'+Math.ceil(r.seconds/60)+' phút</span></summary>'+items+'</details></li>';
  }).join("")+'</ul>';
  const adjust=btn("Chỉnh lịch","quickSetup(2,true)","wide q-quiet")+
    '<details name="preview" class="q-edits"><summary>Chỉnh mục tiêu hoặc dụng cụ</summary>'+btn("Đổi nơi tập hoặc dụng cụ","quickSetup(1,true)","wide q-quiet")+btn("Chọn lại mục tiêu","quickSetup(0,true)","wide q-quiet")+'</details>';
  quizFrame(5,"Kế hoạch của bạn",paused?
    '<p class="alert-box" role="status">Chưa bật lịch tập tự động vì có lưu ý sức khỏe. Bạn vẫn xem được Thư viện và nhật ký.</p>'+btn("Lưu hồ sơ, chưa bật tập","confirmQuick()","wide red")+btn("Quay lại","quickSetup(3,true)","wide q-quiet"):
    head+days+reason+(viable?'<p class="quiz-disclaimer">Lịch gợi ý và video đang ở bản thử nghiệm, chưa được duyệt chuyên môn.</p>'+btn("Dùng lịch này","confirmQuick()","wide red"):
    '<p class="alert-box" role="status">Chưa đủ bài phù hợp cho tất cả các buổi. Thử thêm dụng cụ bạn thực sự có hoặc chọn thời lượng khác. Lịch chưa được lưu.</p>')+adjust);
}
async function confirmQuick(){
  const p=qDraft?.preview;
  if(saveBusy||blockedWrite||!p?.canSave||state.active)return;
  if(p.start!==dateKey()||p.sourcePlan!==profile()?.id||(!p.next.specialCondition&&(state.flags[dateKey()+":pain"]||profile()?.abnormalPain||profile()?.specialCondition)))return quickPreview(p.hold);
  saveBusy=true;
  try{
    const candidate={...state,identity:p.identity,plans:[...state.plans,p.next],initial:state.initial||p.next};
    const result=await repo.write(candidate,p.rev);
    if(!result.ok){
      blockedWrite=true;pendingBackup=null;
      return showStorageConflict("Tab khác vừa thay đổi hồ sơ. Lịch mới chưa được lưu và không ghi đè dữ liệu.");
    }
    state=candidate;qDraft=null;selected=dateKey();go(0);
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
    go(0);
  }catch{show("Chưa khôi phục",'<p>Không ghi được dữ liệu. Bản hiện tại vẫn giữ nguyên.</p>'+btn("Quay lại sao lưu","openBackup()","wide"));}
  finally{saveBusy=false;}
}
