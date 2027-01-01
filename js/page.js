/* Everything on the page except the scene of Quito: section in view, reveals, enlarged images, the explorer and the clock. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("moves");
  const still = () => { $("#top").classList.remove("pre"); $("#top").classList.add("still"); };
  addEventListener("error", ev => { if (ev.target.tagName === "SCRIPT") still(); }, true);      // a file of the scene did not arrive: the image takes its place

  // the hour in Quito
  const clock = () => ($("#clock").textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "America/Guayaquil" }).format(new Date())); clock(); setInterval(clock, 1e4);

  if (matchMedia("(hover: none)").matches) $("#hint").textContent = "Drag to turn. Tap the ground to place a station.";

  // the menu marks the section that crosses the middle of the window
  const links = $$("nav a"), parts = links.map(a => $(a.getAttribute("href"))); let asked = false;
  const mark = () => { asked = false; const y = innerHeight * .45, end = scrollY + innerHeight > document.documentElement.scrollHeight - 4; let k = -1; parts.forEach((p, i) => { if (p.getBoundingClientRect().top < y) k = i; }); if (end) k = parts.length - 1;
    links.forEach((a, i) => { a.classList.toggle("now", i === k); if (i === k) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); document.body.classList.toggle("below", scrollY > innerHeight * .6);
    if (!calm) for (const v of wide) { const b = v.getBoundingClientRect(); if (b.bottom > -80 && b.top < innerHeight + 80) v.firstElementChild.style.transform = `translate3d(0,${(((b.top + b.height / 2) / innerHeight - .5) * -7).toFixed(2)}%,0) scale(1.16)`; } };
  const wide = $$(".view"); addEventListener("scroll", () => { if (!asked) { asked = true; requestAnimationFrame(mark); } }, { passive: true }); addEventListener("resize", mark); mark();

  // each block comes in once
  const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -7% 0px" });
  $$(".rv").forEach(e => seen.observe(e));

  // enlarged images, with their neighbours
  const box = $("#zoom"), big = box.querySelector("img"), cap = box.querySelector("p"), all = $$("[data-zoom]"); let set = [], at = 0;
  const show = i => { at = (i + set.length) % set.length; const b = set[at], im = b.querySelector("img"), c = b.parentElement.querySelector("figcaption, h3"); big.src = im.currentSrc || im.src; big.alt = im.alt; cap.textContent = c ? c.innerText.replace(/\s*\n\s*/g, ". ").replace(/\.? ?Read the draft$/, "") : im.alt; };
  all.forEach(b => b.addEventListener("click", () => { set = all.filter(x => x.dataset.zoom === b.dataset.zoom); show(set.indexOf(b)); box.classList.toggle("one", set.length < 2); box.showModal(); }));
  box.addEventListener("click", ev => { if (ev.target.closest(".prev")) show(at - 1); else if (ev.target.closest(".next")) show(at + 1); else if (ev.target !== big) box.close(); });
  box.addEventListener("keydown", ev => { if (ev.key === "ArrowLeft") show(at - 1); if (ev.key === "ArrowRight") show(at + 1); });

  // the explorer weighs about 90 MB, so it loads only when someone asks for it
  const run = $("#run"), block = $("#explorer"); let frame = null;
  run.addEventListener("click", () => { if (frame) { frame.remove(); frame = null; block.classList.remove("live"); run.textContent = "Run it here"; return; } frame = document.createElement("iframe"); frame.src = run.dataset.src; frame.title = "Surrogate Explorer"; frame.allow = "fullscreen; autoplay"; block.querySelector(".view").append(frame); block.classList.add("live"); run.textContent = "Close the explorer"; block.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }); });
})();
