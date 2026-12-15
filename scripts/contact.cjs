// Contact sheet for rig QA: node scripts/contact.cjs [out.png] [ids,comma] [times,comma]
const path = require("path");
const RIG = require("../src/rig.js");
const { chromium } = require(process.env.PW || "playwright-core");
(async () => {
  const out = process.argv[2] || "contact.png";
  const ids = process.argv[3] ? process.argv[3].split(",") : RIG.ids();
  const times = (process.argv[4] || "0,1.5,3").split(",").map(Number);
  const cells = ids
    .map((id) => `<div><b>${id}</b><div class=r>${times.map((t) => RIG.render(id, t, { width: 200 })).join("")}</div></div>`)
    .join("");
  const html = `<html><body style="margin:0;font:12px sans-serif;display:flex;flex-wrap:wrap;gap:6px;width:${times.length * 206 * 2 + 20}px"><style>.r{display:flex;gap:2px}</style>${cells}</body></html>`;
  const b = await chromium.launch({ executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome" });
  const p = await b.newPage({ viewport: { width: times.length * 206 * 2 + 20, height: 400 } });
  await p.setContent(html);
  await p.screenshot({ path: out, fullPage: true });
  await b.close();
  console.log(out);
})();
