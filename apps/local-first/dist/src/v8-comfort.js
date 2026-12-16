// Keep the native dialog in the top layer until its exit finishes. A new
// screen can reuse the same node before that happens (e.g. a rest timer).
const sheetEffects = new WeakMap();
function resetSheet(panel) {
  sheetEffects.get(panel)?.cancel();
  sheetEffects.delete(panel);
  delete panel.dataset.leaving;
  panel.style.transform = "";
}
function moveSheet(panel, frames, duration) {
  const effect = panel.animate(frames, {duration, easing:"cubic-bezier(.2,.75,.2,1)"});
  sheetEffects.set(panel, effect);
  return effect;
}
function revealSheet(panel, replacing = false) {
  if (reduce.matches || (replacing && panel.querySelector(".wizard"))) return;
  const offset = replacing ? 4 : 24;
  moveSheet(panel, [
    {opacity: replacing ? .8 : .3, transform:"translateY(" + offset + "px)"},
    {opacity:1, transform:"none"}
  ], replacing ? 135 : 225);
}
function dismissSheet(panel) {
  if (!panel.open || panel.dataset.leaving) return;
  const from = panel.style.transform || "translateY(0)";
  resetSheet(panel);
  if (reduce.matches) return panel.close();
  panel.dataset.leaving = "true";
  const effect = moveSheet(panel, [
    {transform:from, opacity:1},
    {transform:from + " translateY(26px)", opacity:0}
  ], 165);
  effect.onfinish = () => {
    if (sheetEffects.get(panel) !== effect) return;
    resetSheet(panel);
    panel.close();
  };
}
function prepareSheet(panel) {
  panel.addEventListener("cancel", e => {
    if (e.target !== panel) return;
    e.preventDefault();
    dismissSheet(panel);
  });
  // Don't submit a form from a second tap during the exit.
  for (const name of ["click","submit"]) {
    panel.addEventListener(name, e => {
      if (panel.dataset.leaving) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
  }
}
function dragSheet(panel, handle) {
  let start;
  handle.onpointerdown = e => {
    if (!e.isPrimary || panel.dataset.leaving) return;
    resetSheet(panel);
    start = e.clientY;
    handle.setPointerCapture(e.pointerId);
  };
  handle.onpointermove = e => {
    if (handle.hasPointerCapture(e.pointerId))
      panel.style.transform = "translateY(" + Math.max(0, e.clientY - start) + "px)";
  };
  handle.onpointercancel = handle.onpointerup = e => {
    if (!handle.hasPointerCapture(e.pointerId)) return;
    if (e.type === "pointerup" && e.clientY - start > 75) return closeModal();
    const from = panel.style.transform;
    resetSheet(panel);
    if (from && !reduce.matches) moveSheet(panel, [{transform:from},{transform:"none"}], 160);
  };
}

// Keep the original fields in the form so checked values on other pages
// remain available to FormData, checked() and checkedStr().
function mountPages(root) {
  for (const group of root.querySelectorAll("[data-page-size]:not([data-paged])")) {
    const rows = Array.from(group.children);
    const size = Number(group.dataset.pageSize);
    const total = Math.ceil(rows.length / size);
    if (!size || total <= 1) continue;
    group.dataset.paged = "true";
    const bar = document.createElement("div");
    bar.className = "v8-pager";
    bar.setAttribute("role","group");
    bar.setAttribute("aria-label",group.getAttribute("aria-label") || "Chuyển trang");
    bar.innerHTML = '<button type="button" aria-label="Trang trước">‹</button>' +
      '<select aria-label="Chọn trang"></select>' +
      '<button type="button" aria-label="Trang sau">›</button>';
    const [prev, select, next] = bar.children;
    for (let i=0; i<total; i++)
      select.add(new Option("Trang " + (i+1) + " / " + total, String(i)));
    function jump(page, scroll = true) {
      rows.forEach((row,i) => {
        row.hidden = Math.floor(i / size) !== page;
        if (row.hidden && row.matches("details")) row.open = false;
      });
      select.selectedIndex = page;
      prev.disabled = page === 0;
      next.disabled = page === total-1;
      if (scroll) {
        const first = rows[page*size];
        const target = first.matches("button") ? first : first.querySelector("input,summary,button");
        (target || select).focus({preventScroll:true});
        first.scrollIntoView({block:"nearest"});
      }
    }
    prev.onclick = () => jump(select.selectedIndex-1);
    next.onclick = () => jump(select.selectedIndex+1);
    select.onchange = () => jump(select.selectedIndex);
    group.after(bar);
    jump(0,false);
  }
}

// Long optional sections get their own reading area. No nested scrolling
// inside the main tab, and the native opener restores focus on dismissal.
function sheetLink(label, content) {
  return '<button type="button" class="v8-link" onclick="openSection(this)">' +
    esc(label) + '</button><template>' + content + '</template>';
}
function openSection(button) {
  show(esc(button.textContent), button.nextElementSibling.innerHTML);
}
