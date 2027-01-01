/* The retro layer of the cover: the phrases, the broken channel that changes them, and the clock that Tremi follows (js/tremi.js).
   It follows the clock of the scene (window.COVER), so the pause button also stops it. Without the scene, the first phrase and a still Tremi stay. */
(() => {
  const $ = s => document.querySelector(s), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, pick = (a, b) => a + Math.random() * (b - a);
  const head = $("#head"), tremi = window.TREMI || { ready() {}, start() {}, scare() {}, live() {}, still() {} }, record = () => COVER.stations[0].v;             // the ground at the first station, from -1 to 1

  // ---- phrases -------------------------------------------------------------------------------------------------------------
  // The first one is the h1 of the page. The others are in #phrases, in index.html. A reader of the screen hears only the first.
  const PHRASES = [[$("#head h1").innerHTML, $("#head > p").innerHTML], ...[...document.querySelectorAll("#phrases li")].map(l => [l.querySelector("b").innerHTML, l.querySelector("span").innerHTML])];
  const say = i => `<b>${PHRASES[i][0]}</b><span>${PHRASES[i][1]}</span>`, saying = document.createElement("div"), noise = document.createElement("canvas"), g = noise.getContext("2d");
  let at = 0, busy = false; saying.className = "saying"; saying.setAttribute("aria-hidden", "true"); saying.innerHTML = say(0); noise.className = "noise"; noise.setAttribute("aria-hidden", "true"); head.append(noise); head.insertBefore(saying, head.querySelector(".begin")); head.classList.add("live");
  // the phrases have different lengths: the box keeps the height of the longest, so that the button under it does not move
  const level = () => { const probe = saying.cloneNode(); probe.style.cssText = "position:absolute;visibility:hidden;min-height:0;left:0;right:0"; head.append(probe); let top = 0; PHRASES.forEach((_, i) => { probe.innerHTML = say(i); top = Math.max(top, probe.offsetHeight); }); probe.remove(); saying.style.minHeight = top + "px"; };
  level(); addEventListener("resize", level); document.fonts?.ready.then(level);

  // The broken channel: a front climbs through the text from below, as the waves do. Near it, the record of the earthquake moves each strip.
  const tune = i => {
    if (busy || i === at) return; const old = at; at = i;
    if (calm) { saying.style.opacity = 0; setTimeout(() => { saying.innerHTML = say(i); saying.style.opacity = ""; }, 250); return; }
    busy = true; const before = saying.offsetHeight; saying.innerHTML = say(i); const H = Math.max(before, saying.offsetHeight), W = head.clientWidth, N = innerWidth < 760 ? 14 : 22, v = record(), P = 4, TIME = 620;
    const strips = Array.from({ length: N }, (_, k) => { const d = document.createElement("div"); d.className = "strip"; d.setAttribute("aria-hidden", "true"); d.style.cssText = `height:${H}px;clip-path:inset(${100 * k / N}% -80px ${100 - 100 * (k + 1) / N}% -80px)`; d.innerHTML = `<div class="saying">${say(old)}</div>`; return { d, y: (k + .5) / N, k, past: false }; });
    saying.style.visibility = "hidden"; head.append(...strips.map(s => s.d)); head.append(noise); const w = Math.round((W + 24) / P), h = Math.round(H / P); noise.width = w; noise.height = h; noise.style.width = w * P + "px"; noise.style.height = h * P + "px"; tremi.shake(TIME);
    const t0 = performance.now(), step = now => {
      const q = Math.min(1, (now - t0) / TIME), front = 1.06 - q * 1.2; g.clearRect(0, 0, w, h);
      for (const s of strips) {
        if (s.y > front && !s.past) { s.past = true; s.d.firstChild.innerHTML = say(i); }
        const near = Math.exp(-(((s.y - front) / .2) ** 2)), x = Math.round(v[(40 + s.k * 5 + Math.floor(q * 26) * 3) % v.length] * near * W * .24 / P) * P;
        s.d.style.transform = `translateX(${x}px)`; s.d.style.textShadow = near > .25 ? `${Math.round(near * 7)}px 0 #ff6a2acc, ${-Math.round(near * 5)}px 0 #ffffff55` : "none";
      }
      for (let n = 0; n < w * 1.5; n++) { g.fillStyle = Math.random() < .45 ? "#ff6a2a" : Math.random() < .5 ? "#cdc4b9" : "#3a2015"; g.fillRect(Math.random() * w | 0, Math.round((front + (Math.random() + Math.random() - 1) * .09) * h), pick(1, 5) | 0, 1); }
      if (q < 1) return requestAnimationFrame(step);
      strips.forEach(s => s.d.remove()); g.clearRect(0, 0, w, h); saying.style.visibility = ""; busy = false;
    }; requestAnimationFrame(step);
  };

  // ---- the clock of the scene ------------------------------------------------------------------------------------------------
  // The earthquake repeats every 17.5 s. The phrase changes when it starts again and when it is half done. Tremi jumps when the S wave reaches the first station.
  let last = 0, ready = false;
  setInterval(() => {
    if (!window.COVER || document.hidden || $("#top").matches(".still, .pre")) return;
    if (!ready) { ready = true; tremi.ready(); if (!calm) tremi.start(); }                    // also when the page opens in another section
    if (!COVER.seeing) return;
    const now = performance.now() / 1000, t = COVER.t, run = COVER.run, past = x => last < x && t >= x && t - last < 1, half = COVER.TEND / 2;
    if (run && !tremi.lock && (past(half) || t < last - 1) && +getComputedStyle(head).opacity > .9) tune((at + 1) % PHRASES.length);
    if (!calm) { if (run && past(COVER.stations[0].hit)) tremi.scare(now); if (run) tremi.live(now); else tremi.still(now); }
    last = t;
  }, 80);
})();
