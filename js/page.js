/* Everything on the page except the scene of Quito: section in view, reveals, enlarged images, the explorer and the clock. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("moves");
  const still = () => { $("#top").classList.remove("pre"); $("#top").classList.add("still"); };
  addEventListener("error", ev => { if (ev.target.tagName === "SCRIPT" && /(three\.min|quito|scene)\.js/.test(ev.target.src)) still(); }, true);      // a file of the scene did not arrive: the image takes its place

  // the hour in Quito
  const clock = () => ($("#clock").textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "America/Guayaquil" }).format(new Date())); clock(); setInterval(clock, 1e4);

  if (matchMedia("(hover: none)").matches) $("#hint").textContent = "Drag to turn. Tap the ground to place a station.";

  // the menu marks the section that crosses the middle of the window
  const links = $$("nav a"), parts = links.map(a => $(a.getAttribute("href"))); let asked = false; const up = $("#up"), traces = $$("[data-trace]").map(e => [e, e.closest("section, footer")]);
  const mark = () => { asked = false; { const v = $("#explorer .view").getBoundingClientRect(); document.body.classList.toggle("playing", $("#explorer").classList.contains("live") && v.top < innerHeight * .5 && v.bottom > innerHeight * .5); } const y = innerHeight * .45, end = scrollY + innerHeight > document.documentElement.scrollHeight - 4; let k = -1; parts.forEach((p, i) => { if (p.getBoundingClientRect().top < y) k = i; }); if (end) k = parts.length - 1;
    links.forEach((a, i) => { a.classList.toggle("now", i === k); if (i === k) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); const c = $("#cover"); document.body.classList.toggle("below", scrollY > c.offsetHeight - innerHeight * .45); up.style.setProperty("--read", (100 * scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(1)); for (const [e, box] of traces) { const b = box.getBoundingClientRect(); e.style.setProperty("--read", Math.min(100, Math.max(0, (innerHeight * .8 - b.top) / b.height * 100)).toFixed(1) + "%"); }
    if (!calm) for (const v of wide) { const b = v.getBoundingClientRect(); if (b.bottom > -80 && b.top < innerHeight + 80) v.firstElementChild.style.transform = `translate3d(0,${(((b.top + b.height / 2) / innerHeight - .5) * -7).toFixed(2)}%,0) scale(1.16)`; } };
  const wide = $$(".view"); addEventListener("scroll", () => { if (!asked) { asked = true; requestAnimationFrame(mark); } }, { passive: true }); addEventListener("resize", mark); new ResizeObserver(mark).observe(document.body); mark();

  // the link of the cover stops where the block shows its inside
  if (calm) $(".cue").textContent = "Continue to the page";
  $(".cue").addEventListener("click", ev => { if (calm) return; ev.preventDefault(); scrollTo({ top: ($("#cover").offsetHeight - innerHeight) * .86, behavior: "smooth" }); });

  // each block comes in once
  const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -7% 0px" });
  $$(".rv").forEach(e => seen.observe(e));

  // the reel of the explorer
  const reel = $("#reel"), arrows = $$("[data-reel]"), ends = () => { arrows[0].disabled = reel.scrollLeft < 8; arrows[1].disabled = reel.scrollLeft + reel.clientWidth > reel.scrollWidth - 8; };
  arrows.forEach(b => b.addEventListener("click", () => reel.scrollBy({ left: b.dataset.reel * reel.clientWidth * .6, behavior: calm ? "auto" : "smooth" }))); reel.addEventListener("scroll", ends, { passive: true }); addEventListener("load", ends); addEventListener("resize", ends); ends();

  // the lesson: a chapter of the list and its frame
  const player = $("#player"), names = [...player.querySelectorAll(".list button")], frames = [...player.querySelectorAll(".shot")], ticks = [...player.querySelectorAll(".ticks i")];
  const chapter = i => { names.forEach((b, k) => { b.classList.toggle("now", k === i); b.setAttribute("aria-pressed", k === i); }); frames.forEach((f, k) => { f.classList.toggle("now", k === i); if (Math.abs(k - i) < 2) f.querySelector("img").loading = "eager"; }); const c = names[i].querySelector("span").textContent; ticks.forEach(t => t.classList.toggle("now", t.dataset.c === c)); };
  names.forEach((b, i) => { b.addEventListener("click", () => chapter(i)); b.addEventListener("pointerenter", ev => { if (ev.pointerType === "mouse") chapter(i); }); }); chapter(0);

  // images that move: the still one waits until it is in view and comes back with the pause button. The one that moves is not asked for before that. Nor with the data saver of the browser on.
  // The small ones, with data-secs, take turns: two at a time, one round each, and the one under the pointer as long as it stays there
  const going = () => !calm && !(window.COVER && !COVER.run), lean = navigator.connection && navigator.connection.saveData, films = calm || lean ? [] : $$("img[data-move]").map(im => ({ im, on: false, n: 0, last: 0, end: 0, still: im.getAttribute("src"), move: im.dataset.move, secs: +im.dataset.secs || 0, host: im.closest("summary, a, button, .flat") })), over = f => f.host && f.host.matches(":hover, :focus-visible"); let begun = 0;
  const play = (f, on) => { if (on === f.on) return; f.on = on; const n = ++f.n; f.last = performance.now(); if (!on) { f.im.src = f.still; return; } const next = new Image(); next.src = f.move; next.decode().then(() => { if (f.n !== n) return; f.im.src = f.move; f.end = performance.now() + f.secs * 1000; if (f.secs) round(f, n); }, () => { if (f.n === n) play(f, false); }); };
  const round = (f, n) => setTimeout(() => { if (f.n !== n) return; if (over(f)) { f.end += f.secs * 1000; round(f, n); } else play(f, false); }, Math.max(0, f.end - performance.now()));
  const inView = im => { const q = im.getBoundingClientRect(); return q.width > 0 && q.bottom > -60 && q.top < innerHeight + 60 && q.right > 0 && q.left < innerWidth && (!im.checkVisibility || im.checkVisibility({ visibilityProperty: true })); };
  setInterval(() => { if (document.hidden) return; const go = going(), now = performance.now(), wait = []; let busy = 0; for (const f of films) { const on = go && inView(f.im); if (!on || !f.secs) play(f, on); else if (f.on) busy += !over(f); else if (over(f)) play(f, true); else wait.push(f); } if (busy < 2 && wait.length && now - begun > 900) { begun = now; play(wait.reduce((a, b) => (b.last < a.last ? b : a)), true); } }, 250);

  // repositories: all, public or private
  const shows = $$("[data-show]"); shows.forEach(b => b.addEventListener("click", () => { shows.forEach(x => x.setAttribute("aria-pressed", x === b)); $$(".repo").forEach(r => { r.hidden = b.dataset.show !== "all" && r.dataset.kind !== b.dataset.show; r.classList.add("in"); }); mark(); }));

  // one row open at a time: the one that is pressed stays in its place when the other closes
  $$(".repo summary").forEach(b => b.addEventListener("click", () => { const y = b.getBoundingClientRect().top; requestAnimationFrame(() => scrollBy({ top: b.getBoundingClientRect().top - y, behavior: "instant" })); }));

  // citations
  $$("[data-cite]").forEach(b => b.addEventListener("click", async () => { const text = b.dataset.cite; let ok = true; try { await navigator.clipboard.writeText(text); } catch { const a = document.createElement("textarea"); a.value = text; document.body.append(a); a.select(); ok = document.execCommand("copy"); a.remove(); } b.textContent = ok ? "Citation copied" : "The browser did not allow it"; clearTimeout(b.wait); b.wait = setTimeout(() => (b.textContent = "Copy the citation"), 2200); }));

  // enlarged images, with their neighbours
  const box = $("#zoom"), big = box.querySelector("img"), cap = box.querySelector("p"), all = $$("[data-zoom]"); let set = [], at = 0;
  const pan = box.querySelector(".pan"), fit = () => { // on a phone, a wide image takes the height of the screen and slides to the sides
    const k = big.naturalWidth / big.naturalHeight, wide = innerWidth < 760 && k > 1.15 && big.naturalWidth > 0; pan.classList.toggle("wide", wide); big.style.height = wide ? Math.round(Math.max(innerWidth / k, Math.min(innerHeight * .66, big.naturalHeight * 1.1))) + "px" : ""; if (wide) pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2; };
  big.addEventListener("load", fit); addEventListener("resize", () => box.open && fit());
  const show = i => { at = (i + set.length) % set.length; const b = set[at], im = b.querySelector("img"), c = b.parentElement.querySelector("figcaption, h3"); big.src = b.dataset.full || (films.length && going() && im.dataset.move) || im.currentSrc || im.src; big.alt = b.dataset.alt || im.alt; cap.textContent = c ? [...c.childNodes].map(n => n.textContent.trim()).filter(x => x && x !== "Read the draft").join(". ") : b.dataset.cap || im.alt; };
  all.forEach(b => b.addEventListener("click", () => { set = all.filter(x => x.dataset.zoom === b.dataset.zoom); show(set.indexOf(b)); box.classList.toggle("one", set.length < 2); box.showModal(); if (big.complete) fit(); }));
  box.addEventListener("click", ev => { if (ev.target.closest(".prev")) show(at - 1); else if (ev.target.closest(".next")) show(at + 1); else if (ev.target !== big) box.close(); });
  box.addEventListener("keydown", ev => { if (ev.key === "ArrowLeft") show(at - 1); if (ev.key === "ArrowRight") show(at + 1); });

  // the explorer weighs about 90 MB, so it loads only when someone asks for it
  const run = $("#run"), block = $("#explorer"); let frame = null;
  run.addEventListener("click", () => { if (frame) { frame.remove(); frame = null; block.classList.remove("live"); run.textContent = "Run it here"; mark(); return; } frame = document.createElement("iframe"); frame.src = run.dataset.src; frame.title = "Surrogate Explorer"; frame.allow = "fullscreen; autoplay"; block.querySelector(".view").append(frame); block.classList.add("live"); run.textContent = "Close the explorer"; block.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }); });
})();
