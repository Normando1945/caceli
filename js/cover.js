/* The retro layer of the cover: the phrases, the broken channel that changes them, and Tremi, the terminal of the logo.
   It follows the clock of the scene (window.COVER), so the pause button also stops it. Without the scene, the first phrase and a still Tremi stay. */
(() => {
  const $ = s => document.querySelector(s), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, pick = (a, b) => a + Math.random() * (b - a);
  const head = $("#head"), who = $("#tremi"), record = () => COVER.stations[0].v;             // the ground at the first station, from -1 to 1

  // ---- phrases -------------------------------------------------------------------------------------------------------------
  // The first one is the h1 of the page. The others are in #phrases, in index.html. A reader of the screen hears only the first.
  const PHRASES = [[$("#head h1").innerHTML, $("#head > p").innerHTML], ...[...document.querySelectorAll("#phrases li")].map(l => [l.querySelector("b").innerHTML, l.querySelector("span").innerHTML])];
  const say = i => `<b>${PHRASES[i][0]}</b><span>${PHRASES[i][1]}</span>`, saying = document.createElement("div"), noise = document.createElement("canvas"), g = noise.getContext("2d");
  let at = 0, busy = false; saying.className = "saying"; saying.setAttribute("aria-hidden", "true"); saying.innerHTML = say(0); noise.className = "noise"; noise.setAttribute("aria-hidden", "true"); head.append(saying, noise); head.classList.add("live");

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

  // ---- Tremi ---------------------------------------------------------------------------------------------------------------
  // 16 × 16 cells, with room around for the jumps. The mouth draws the last second and a half of the record; with the ground at rest, it smiles.
  const tremi = (() => {
    const INK = "#f6f1ea", DARK = "#160903", HOT = "#ff6a2a", FOOT = "#cdc4b9", GX = 2, GY = 4, cv = document.createElement("canvas"), c = cv.getContext("2d"); let cell = 0, drawn = "";
    const until = { blink: 0, scare: 0, shake: 0, joy: 0 }, next = { blink: 2, look: 3, shift: 1.5 }; let look = [0, 0], low = 0, foot = -1;
    const fit = () => { const r = devicePixelRatio || 1, k = Math.max(1, Math.round(who.clientWidth / 16 * r)); if (k === cell) return; cell = k; cv.width = (16 + 2 * GX) * k; cv.height = (16 + GY) * k; cv.style.width = cv.width / r + "px"; cv.style.height = cv.height / r + "px"; cv.style.left = -GX * k / r + "px"; cv.style.top = -GY * k / r + "px"; drawn = ""; };
    const draw = (now, t, run) => {
      fit(); const scared = now < until.scare, shaking = scared || now < until.shake, joy = now < until.joy, age = scared ? 1 - (until.scare - now) : joy ? .45 - (until.joy - now) : 9;
      const up = age < .4 ? Math.round(3.4 * Math.sin(Math.PI * age / .4)) : 0, dx = shaking && !up ? (Math.floor(now * 14) % 2 ? 1 : -1) : 0, b = run && !up ? low : 0, v = record(), dt = t => { const i = t / COVER.TEND * (v.length - 1); return i < 0 ? 0 : v[Math.min(v.length - 1, Math.round(i))]; };
      const shut = !run || now < until.blink, m = Array.from({ length: 10 }, (_, i) => -Math.round(dt(t - (9 - i) * .16) * 3)), rest = m.every(y => !y), key = [up, dx, b, shut, scared, joy, look, foot, m, run && now % 2 < 1].join(); if (key === drawn) return; drawn = key;
      const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect((GX + dx + x) * cell, (GY - up + y) * cell, w * cell, h * cell); };
      c.clearRect(0, 0, cv.width, cv.height); [3, 11].forEach((x, i) => box(x, 14, 2, up || foot === i ? 1 : 2, FOOT));
      box(2, 13 + b, 12, 1, FOOT); box(2, 1 + b, 12, 1, INK); box(1, 2 + b, 14, 11, INK); box(2, 3 + b, 12, 9, DARK); box(12, 12 + b, 1, 1, run && now % 2 < 1 ? HOT : "#8a7c70");
      const ex = [4 + look[0], 11 + look[0]], ey = 4 + look[1] + b;
      if (joy && !scared) ex.forEach(x => { box(x - 1, 5 + b, 1, 1, HOT); box(x, 4 + b, 1, 1, HOT); box(x + 1, 5 + b, 1, 1, HOT); }); else if (scared) [4, 10].forEach(x => box(x, 4 + b, 2, 2, HOT)); else if (shut) [4, 10].forEach(x => box(x, 5 + b, 2, 1, HOT)); else ex.forEach(x => box(x, ey, 1, 2, HOT));
      m.forEach((y, i) => { const side = i < 3 || i > 6, top = y2 => Math.max(side ? -1 : -3, Math.min(3, y2)), a = rest && (i === 0 || i === 9) ? -1 : top(y), p = i ? top(m[i - 1]) : a; box(3 + i, 8 + b + Math.min(a, p), 1, Math.abs(a - p) + 1, HOT); });
    };
    return {
      start() { who.append(cv); who.classList.add("live"); who.addEventListener("pointerenter", () => { if (COVER.run) until.joy = performance.now() / 1000 + .45 + 1; }); },
      shake(ms) { until.shake = performance.now() / 1000 + ms / 1000; }, scare(now) { until.scare = now + 1; }, still() { drawn = ""; low = 0; foot = -1; look = [0, 0]; for (const k in until) until[k] = 0; },
      live(now, t) {
        if (now > next.blink) { until.blink = now + .13; next.blink = now + (Math.random() < .2 ? .3 : pick(2.4, 6)); }
        if (now > next.look) { look = look[0] || look[1] || Math.random() < .3 ? [0, 0] : [Math.random() < .5 ? -1 : 1, Math.random() < .3 ? 1 : 0]; next.look = now + (look[0] ? pick(.7, 1.8) : pick(2, 5)); }
        if (now > next.shift) { low = low ? 0 : 1; foot = low || Math.random() < .6 ? -1 : Math.random() * 2 | 0; next.shift = now + (foot >= 0 ? .28 : pick(.55, 1.1)); }
        draw(now, t, true);
      }, draw
    };
  })();

  // ---- the clock of the scene ------------------------------------------------------------------------------------------------
  // The earthquake repeats every 17.5 s. The phrase changes when it starts again and when it is half done. Tremi jumps when the S wave reaches the first station.
  let last = 0, ready = false, ran = null;
  setInterval(() => {
    if (!window.COVER || document.hidden || !COVER.seeing || $("#top").matches(".still, .pre")) return;
    const now = performance.now() / 1000, t = COVER.t, run = COVER.run, past = x => last < x && t >= x && t - last < 1, half = COVER.TEND / 2;
    if (!ready) { ready = true; if (!calm) tremi.start(); }
    if (run && (past(half) || t < last - 1) && +getComputedStyle(head).opacity > .9) tune((at + 1) % PHRASES.length);
    if (!calm) { if (run && past(COVER.stations[0].hit)) tremi.scare(now); if (run) tremi.live(now, t); else { if (ran !== false) tremi.still(); tremi.draw(now, t, false); } }
    last = t; ran = run;
  }, 80);
})();
