const guestSession = "betterme.guest.active";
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
    sessionStorage.removeItem(guestSession);
  } catch {}
  location.reload();
}
function openGuest() {
  let welcome = document.querySelector("#welcome");
  try {
    sessionStorage.setItem(guestSession, "yes");
  } catch {}
  welcome?.remove();
  document.body.classList.remove("welcome");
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
  try {
    if (sessionStorage.getItem(guestSession) === "yes") return openGuest();
    returning = !!(localStorage.betterLabV2 || localStorage.betterLab);
  } catch {}
  document.body.classList.add("welcome");
  document.querySelector("main").innerHTML = `<div id="welcome">
 <div class="poster">
 <svg viewBox="0 0 320 250" aria-hidden="true">
 <g transform="rotate(-28 160 125)" fill="none" stroke-width="16">
 <ellipse cx="160" cy="125" rx="132" ry="92" stroke="#383942"/>
 <ellipse cx="160" cy="125" rx="132" ry="92" stroke="#f53649" pathLength="100" stroke-dasharray="75 25" stroke-linecap="round"/>
 <ellipse cx="160" cy="125" rx="106" ry="68" stroke="#ff9e9a" pathLength="100" stroke-dasharray="55 45" stroke-linecap="round"/>
 <path d="M87 125H233M116 96V154M99 109V141M204 96V154M221 109V141" stroke="#fff" stroke-width="13" stroke-linecap="round"/>
 </g></svg>
 <h1>${returning ? "Chào bạn trở lại!" : "Tập theo nhịp<br>của bạn."}</h1>
 <p>${returning ? "Mở lại lịch tập và nhật ký trên máy này." : "Chọn thời gian, lên lịch tập và theo dõi từng bữa ăn."}</p></div>
 <button class="wide red" id="enter">Tiếp tục với tư cách khách →</button>
 <p><small>Không cần tài khoản. Dữ liệu khách chỉ lưu trong trình duyệt này và có thể được người dùng chung máy xem lại. Xóa dữ liệu trang sẽ xóa nhật ký.</small></p></div>`;
  document.querySelector("#enter").onclick = openGuest;
}
welcomeGuest();
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    location.reload();
  });
  navigator.serviceWorker.register("./sw.js").then((reg) => reg.update?.()).catch(() => {});
}
