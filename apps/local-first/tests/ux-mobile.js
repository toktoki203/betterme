// Run against a local server with isolated, synthetic profiles. See UX_QA.md.
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const axePath = require.resolve("axe-core/axe.min.js");
const url = "http://127.0.0.1:8191/";
const sizes = [[320,568],[390,844],[430,932]];
const issues = [];
let views = 0;

async function checkUI(browser, width, height, colorScheme) {
  const p = await browser.newPage({
    viewport:{width,height}, isMobile:true, hasTouch:true, colorScheme,
    reducedMotion:"reduce", timezoneId:"Asia/Ho_Chi_Minh"
  });
  p.setDefaultTimeout(6000);
  const id = width + "-" + colorScheme;
  const run = code => p.evaluate(code);
  const tap = selector => p.locator(selector).first().tap();
  p.on("pageerror", e => issues.push([id, e.message]));
  await p.clock.setFixedTime(new Date("2026-12-18T08:00:00Z"));
  await p.goto(url);
  await p.waitForSelector(".wizard");
  await p.addScriptTag({path:axePath});
  async function measure(name, code) {
    if (code) await run(code);
    const result = await p.evaluate(async () => {
      await document.fonts.ready;
      const scroll = document.querySelector(".q-drawer[open] .q-drawer-scroll") ||
        document.querySelector("dialog[open] .qbody") ||
        document.querySelector("dialog[open]") || document.scrollingElement;
      const area = scroll.closest("dialog") || document.body;
      const blocked = scroll === document.scrollingElement
        ? innerHeight - document.querySelector("#miniBar:not([hidden]), nav:not([hidden])").getBoundingClientRect().top
        : scroll.matches("dialog") ? scroll.querySelector(".sticky").offsetHeight : 0;
      const distance = scroll.scrollHeight - scroll.clientHeight;
      const swipes = Math.ceil(distance / ((scroll.clientHeight - blocked) * .60));
      const errors = [];
      if (swipes > 3) errors.push("scroll " + swipes);
      if (scroll.scrollWidth > scroll.clientWidth) errors.push("horizontal overflow");
      const controls = area.querySelectorAll("button,select,summary,input:not([type=hidden])");
      for (const control of controls) {
        if (!control.getClientRects().length || control.closest("dialog:not([open])")) continue;
        const target = control.closest("label") || control;
        if (target.offsetWidth < 44 || target.offsetHeight < 44)
          errors.push("target " + (control.innerText || control.id).slice(0,25));
      }
      const audit = await axe.run(area, {runOnly:["color-contrast"]});
      for (const violation of audit.violations) {
        for (const node of violation.nodes) errors.push("contrast " + node.target.join(" "));
      }
      return {distance, swipes, errors};
    });
    views++;
    console.log(id, name, result.distance, result.swipes);
    if (result.errors.length) issues.push([id,name,result.errors]);
  }

  await measure("goal","document.querySelector('[name=goal][value=hypertrophy]').click();document.querySelector('[name=level]').click()");
  await tap(".q-focus-link");
  await measure("focus");
  await p.keyboard.press("Escape");
  await p.waitForSelector(".q-drawer",{state:"detached"});
  assert(await run("d.open && document.activeElement.matches('.q-focus-link')"));
  await run("quickSetup(1)");
  await measure("place");
  await tap("label:has([value=gym])");
  await measure("gear");
  await tap(".q-drawer summary");
  await measure("all-gear");
  await tap(".q-drawer-close");
  await p.waitForSelector(".q-drawer",{state:"detached"});
  await run(`Object.assign(qDraft,{env:"gym",equipment:["db","bench","cable"],name:"Minh",age:30,
    level:"new",days:[0,2,4],minutes:"30",health:"no",goal:"hypertrophy"});quickSetup(2)`);
  await measure("days");
  await measure("safety","quickSetup(3)");
  await measure("preview","quickPreview(false)");
  await run("confirmQuick()");
  await p.waitForSelector(".v8-home");
  await measure("home");
  await measure("attendance","m.querySelector('summary').click()");
  await measure("profile","openProfile()");
  await measure("coach","openCoach();d.querySelector('details').open=true");
  await measure("config","config()");
  for (let i=1; i<5; i++)
    await measure("config-"+i,"d.querySelectorAll('[name=plan]')["+i+"].open=true");
  await run("d.querySelector('[name=avoid]').closest('details').open=true");
  const avoid = "dialog details[open] input[name=avoid]:visible";
  await tap(avoid);
  await tap("dialog details[open] .v8-pager button:last-child");
  await tap(avoid);
  const selected = await run("checkedStr('avoid')");
  assert.equal(selected.length, 2);
  await tap("dialog form button[type=submit]");
  await measure("review");
  await tap("[data-edit]");
  assert.deepEqual(await run("checkedStr('avoid')"), selected);
  await tap("dialog .sticky button");
  assert(await run("!d.open"), "Reduced motion should close immediately");
  await measure("training","go(1)");
  await measure("quick-settings","m.querySelector('.today-settings summary').click()");
  await measure("session","m.querySelectorAll('.v8-link')[0].click()");
  await measure("volume","d.close();m.querySelectorAll('.v8-link')[1].click()");
  await run("d.close();showTraining('library')");
  await measure("library");
  assert(await run(`(() => {
    const pager = m.querySelector(".v8-pager");
    const all = new Set();
    for (let i = 0; i < pager.querySelector("select").length; i++) {
      for (const row of m.querySelectorAll(".item:not([hidden])")) all.add(row.getAttribute("onclick"));
      pager.lastElementChild.click();
    }
    return all.size === DB.length;
  })()`));
  await p.selectOption("#libEnv","home");
  const atHome = await run("filteredExercises().map(x=>x.id)");
  await p.fill("#libSearch","a");
  assert(await run("filteredExercises().every(x => document.querySelector('#libEnv').value === 'home')"));
  assert((await run("filteredExercises().map(x=>x.id)")).every(x=>atHome.includes(x)));
  assert.equal(await p.locator("#libList .item").count(), await run("filteredExercises().length"));
  await p.fill("#libSearch","khongco123");
  await measure("empty");
  await tap("#libClear");
  await tap(".v8-lib-tools button:last-child");
  await measure("map");
  await run("d.querySelector('[data-m]').dispatchEvent(new MouseEvent('click',{bubbles:true}))");
  assert(await run("!d.open && filterMuscle !== 'all' && filterMuscle === $('#libMuscle').value"));
  await measure("demo","demo('squat')");
  await measure("video","d.querySelector('.motion-guide').open=true");
  for (let step=1;step<=5;step++)
    await measure("advanced-"+step, "bodyFocusWizard("+step+");d.querySelector('details')?.setAttribute('open','')");
  await measure("food","go(2)");
  await measure("add","add()");
  await run(`d.close();
    for (let i=0;i<30;i++) {
      const key=dateKey();
      state.food.push({key,meal:'Tối',name:'Cơm gà và rau xào '+i,value:400});
      state.weights.push({key,value:65});
      state.waist.push({key,cm:85});
      state.drinks.push({localDate:key,amountMl:250});
      state.logs.push({key,attendanceDate:key,kind:'Thân trên và vai',count:15,min:45,status:'completed',
        results:Array.from({length:15},()=>({exerciseId:'squat',reps:12,kg:22}))});
    }
    go(2)`);
  await measure("meals","m.querySelector('.bm8-entry').open=true");
  await measure("recent","m.querySelector('.v8-link').click()");
  await measure("water","hydration()");
  await measure("progress","go(3);m.querySelector('.bm8-entry').open=true");
  await measure("history","m.querySelector('.v8-link').click();d.querySelector('details').open=true");
  for (let i=1;i<4;i++)
    await measure("progress-"+i,"d.close();m.querySelectorAll('.v8-link')["+i+"].click()");
  // Reload the saved profile. Synthetic history above was only in memory.
  await p.reload();
  await p.waitForSelector(".v8-home");
  await p.addScriptTag({path:axePath});
  await run("start()");
  await p.waitForSelector(".v8-player");
  for (let i=0;i<5;i++)
    await measure("player-"+i,"d.querySelectorAll('details')["+i+"].open=true");
  await p.close();
}

async function checkMotion(browser) {
  const p = await browser.newPage({viewport:{width:390,height:844},reducedMotion:"no-preference"});
  p.setDefaultTimeout(5000);
  await p.goto(url);
  await p.waitForSelector(".wizard");
  await p.click("label:has([name=goal][value=hypertrophy])");
  await p.click(".q-focus-link");
  await p.keyboard.press("Escape");
  await p.waitForSelector(".q-drawer",{state:"detached"});
  assert(await p.evaluate("d.open && !d.dataset.leaving"));
  await p.evaluate("show('A','');closeModal();show('B','')");
  await p.waitForTimeout(300);
  assert(await p.evaluate("d.open && d.getAttribute('aria-label')==='B'"));
  async function drag(distance) {
    const box = await p.locator("dialog .handle").boundingBox();
    await p.mouse.move(190,box.y+6);
    await p.mouse.down();
    await p.mouse.move(190,box.y+6+distance,{steps:6});
    await p.mouse.up();
    await p.waitForTimeout(250);
  }
  await drag(32);
  assert(await p.evaluate("d.open && !d.style.transform"));
  await drag(90);
  assert(await p.evaluate("!d.open"));
  await p.close();
}

(async () => {
  const browser = process.env.BROWSER === "webkit"
    ? await webkit.launch({executablePath:webkit.executablePath()}) : await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    await checkMotion(browser);
    for (const [width,height] of sizes)
      for (const theme of ["light","dark"]) await checkUI(browser,width,height,theme);
    console.log(views,"views checked");
    assert.deepEqual(issues,[]);
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
