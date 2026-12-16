const guestSession = "betterme.guest.active";
const guestExited = "betterme.guest.exited";
function guestMenu() {
  show(
    "Hồ sơ khách",
    "<p>Nhật ký được lưu trong trình duyệt này. Người dùng cùng trình duyệt có thể mở lại dữ liệu khi vào chế độ khách.</p>" +
      btn("Mục tiêu và lịch tập", "config()", "wide") +
      btn("Thoát chế độ khách", "leaveGuest()", "wide red") +
      "<p><small>Thoát vẫn giữ nhật ký và buổi tập đang dở.</small></p>",
  );
}
function leaveGuest() {
  try {
    sessionStorage.setItem(guestExited, "yes");
    sessionStorage.removeItem(guestSession);
  } catch {}
  location.reload();
}
function openGuest(initialMode) {
  let welcome = document.querySelector("#welcome");
  try {
    sessionStorage.removeItem(guestExited);
    sessionStorage.setItem(guestSession, "yes");
  } catch {}
  if (initialMode === "library") {
    window.__bmInitialSubTab = "library";
  }
  welcome?.remove();
  document.body.classList.remove("welcome");
  const guestHeaderBtn = document.querySelector("header button.on");
  if (guestHeaderBtn && guestHeaderBtn.dataset.label) {
    guestHeaderBtn.textContent = guestHeaderBtn.dataset.label;
    delete guestHeaderBtn.dataset.label;
  }
  const script = document.createElement("script");
  script.src = "./src/app.js";
  script.onerror = () => {
    document.querySelector("main").textContent =
      "Chưa tải được ứng dụng. Hãy kết nối mạng và tải lại.";
  };
  document.body.append(script);
}
function welcomeGuest() {
  let returning = false;
  let hasActive = false;
  let exited = false;
  try {
    if (sessionStorage.getItem(guestSession) === "yes") return openGuest();
    exited = sessionStorage.getItem(guestExited) === "yes";
    const raw = localStorage.betterLabV2 || localStorage.betterLab;
    if (raw) {
      returning = true;
      const parsed = JSON.parse(raw);
      hasActive = !!parsed?.active;
    }
  } catch {}
  // Never block returning users who have an active workout in progress
  if (hasActive && !exited) return openGuest();

  document.body.classList.add("welcome");
  const guestHeaderBtn = document.querySelector("header button.on");
  if (guestHeaderBtn && !guestHeaderBtn.dataset.label) {
    guestHeaderBtn.dataset.label = guestHeaderBtn.textContent;
    guestHeaderBtn.textContent = "";
  }
  document.querySelector("main").innerHTML = `<div id="welcome" class="bm-enter">
 <div class="welcome-hero" aria-hidden="true">
  <svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMid slice">
   <defs>
    <linearGradient id="bwLight" x1="0" y1="0" x2="1" y2="1">
     <stop offset="0%" stop-color="#14161c"/>
     <stop offset="52%" stop-color="#2a2d36"/>
     <stop offset="100%" stop-color="#0d0f14"/>
    </linearGradient>
    <radialGradient id="bwRim" cx="78%" cy="22%" r="60%">
     <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
     <stop offset="65%" stop-color="#ffffff" stop-opacity="0.04"/>
     <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
   </defs>
   <rect width="400" height="280" fill="url(#bwLight)"/>
   <rect width="400" height="280" fill="url(#bwRim)"/>
   <g opacity="0.16" stroke="#ffffff" stroke-width="1">
    <line x1="250" y1="0" x2="250" y2="280"/>
    <line x1="310" y1="0" x2="310" y2="280"/>
    <line x1="0" y1="196" x2="400" y2="196"/>
   </g>
   <g fill="#f5f6f8">
    <circle cx="206" cy="76" r="24" opacity="0.92"/>
    <path d="M180 112c14-10 42-10 56 2l26 42c6 10 1 23-10 26l-18 5 10 68h-28l-14-56-18 56h-28l22-86-16-24c-7-10-4-24 18-33z" opacity="0.88"/>
    <path d="M138 148h124" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.95"/>
    <rect x="122" y="131" width="12" height="34" rx="3" fill="#d8dbe2"/>
    <rect x="108" y="137" width="10" height="22" rx="3" fill="#aeb3bf"/>
    <rect x="266" y="131" width="12" height="34" rx="3" fill="#d8dbe2"/>
    <rect x="282" y="137" width="10" height="22" rx="3" fill="#aeb3bf"/>
   </g>
   <line x1="28" y1="248" x2="112" y2="248" stroke="#de2036" stroke-width="3" stroke-linecap="round"/>
  </svg>
 </div>
 <div class="welcome-copy">
  <h1>${returning ? "Chào bạn trở lại!" : "Tập theo cách <br>của bạn"}</h1>
  <p class="welcome-sub">${returning ? "Mở lại lịch tập và nhật ký trên máy này." : "Lịch tập vừa với thời gian của bạn."}</p>
  <button type="button" class="wide red" id="enter">Bắt đầu</button>
  <button type="button" class="welcome-link" id="enterTry">Tiếp tục với chế độ khách</button>
  <p class="welcome-note"><small>Không cần tài khoản. Dữ liệu chỉ lưu trong trình duyệt này.</small></p>
 </div>
</div>`;
  document.querySelector("#enter").onclick = () => openGuest();
  document.querySelector("#enterTry").onclick = () => openGuest("library");
}
welcomeGuest();
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  const hadController = !!navigator.serviceWorker.controller;
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || refreshing) return;
    refreshing = true;
    location.reload();
  });
  navigator.serviceWorker.register("./sw.js").then((reg) => reg.update?.()).catch(() => {});
}
