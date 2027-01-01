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
  // 28 × 24 cells, with room around for the jumps. The mouth is a seismograph: a needle writes the earthquake of one station, then the next one,
  // over the previous record. The height of each column is the largest acceleration of the simulation in that stretch; the ups and downs are drawn.
  const tremi = (() => {
    const INK = "#f6f1ea", DARK = "#160903", HOT = "#ff6a2a", OLD = "#8f3d18", FOOT = "#cdc4b9", W = 28, H = 24, GX = 3, GY = 6, COLS = 22, TOP = 5, STEP = .17, REST = 7;
    const cv = document.createElement("canvas"), c = cv.getContext("2d"), until = { blink: 0, scare: 0, shake: 0, joy: 0 }, next = { blink: 2, look: 4, shift: 1.5 };
    let cell = 0, drawn = "", records = [], clock = 0, before = 0, glance = null, low = 0, foot = -1;
    const write = v => { const n = v.length / COLS, big = Array.from({ length: COLS }, (_, i) => { let m = 0; for (let k = Math.max(1, i * n | 0); k < (i + 1) * n; k++) m = Math.max(m, Math.abs(v[k] - v[k - 1])); return m; }), top = Math.max(...big); return big.map(m => Math.round(TOP * (m / top) ** .65)); };
    const fit = () => { const r = devicePixelRatio || 1, k = Math.max(1, Math.round(who.clientWidth / W * r)); if (k === cell) return; cell = k; cv.width = (W + 2 * GX) * k; cv.height = (H + GY) * k; cv.style.width = cv.width / r + "px"; cv.style.height = cv.height / r + "px"; cv.style.left = (who.clientWidth - cv.width / r) / 2 + "px"; cv.style.top = who.clientHeight - cv.height / r + "px"; drawn = ""; };
    const draw = (now, run) => {
      fit(); const scared = now < until.scare, shaking = scared || now < until.shake, joy = now < until.joy, age = scared ? 1.2 - (until.scare - now) : joy ? .45 - (until.joy - 1 - now) : 9;
      const up = age < .4 ? Math.round(5 * Math.sin(Math.PI * age / .4)) : 0, dx = shaking && !up ? (Math.floor(now * 14) % 2 ? 1 : -1) : 0, b = run && !up ? low : 0, flip = Math.floor(now * 9) % 2;
      const pass = Math.floor(clock / STEP), lap = Math.floor(pass / (COLS + REST)), pen = run ? pass % (COLS + REST) : COLS, fresh = records[lap % records.length], past = records[(lap + records.length - 1) % records.length];
      const shut = !run || now < until.blink, eye = glance || [pen < 7 ? -1 : pen > 14 && pen < COLS ? 1 : 0, pen < COLS ? 1 : 0], led = run && now % 2 < 1;
      const key = [up, dx, b, shut, scared, joy, eye, foot, pen, lap, led, shaking || pen < COLS + 2 ? flip : 0].join(); if (key === drawn) return; drawn = key;
      const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect((GX + dx + x) * cell, (GY - up + y) * cell, w * cell, h * cell); };
      c.clearRect(0, 0, cv.width, cv.height); [5, 19].forEach((x, i) => box(x, 22, 4, up || foot === i ? 1 : 2, FOOT));
      box(2, 21 + b, 24, 1, FOOT); box(2, b, 24, 1, INK); box(1, 1 + b, 26, 20, INK); box(3, 2 + b, 22, 17, DARK); box(22, 19 + b, 2, 1, led ? HOT : "#8a7c70");
      const two = f => [8, 18].forEach(f);
      if (scared) two(x => box(x - 1, 3 + b, 4, 4, HOT)), two(x => box(x, 4 + b, 2, 2, DARK)); else if (joy) two(x => { box(x - 1, 5 + b, 1, 1, HOT); box(x, 4 + b, 2, 1, HOT); box(x + 2, 5 + b, 1, 1, HOT); }); else if (shut) two(x => box(x - 1, 5 + b, 4, 1, HOT)); else two(x => box(x + eye[0], 3 + eye[1] + b, 2, 3, HOT));
      for (let i = 0; i < COLS; i++) {
        if (!shaking && (i === pen + 1 || i === pen + 2)) continue;                         // the paper just ahead of the needle is clean
        const near = pen - i, wild = shaking || near >= 0 && near < 5, h = shaking ? 2 + (i * 7 + flip * 3) % 4 : (i <= pen ? fresh : past)[i], odd = (i + (wild ? flip : 0)) % 2, y = 13 + b;
        box(3 + i, odd ? y - h : y, 1, h + 1, i === pen && !shaking ? INK : i <= pen || shaking ? HOT : OLD);
      }
    };
    return {
      start() { records = COVER.stations.map(s => write(s.v)); clock = COLS * STEP; who.append(cv); who.classList.add("live"); who.addEventListener("pointerenter", () => { if (COVER.run) until.joy = performance.now() / 1000 + 1.45; }); },
      shake(ms) { until.shake = performance.now() / 1000 + ms / 1000; }, scare(now) { until.scare = now + 1.2; }, still() { drawn = ""; low = 0; foot = -1; glance = null; for (const k in until) until[k] = 0; },
      live(now) {
        clock += Math.min(.2, now - before); before = now;
        if (now > next.blink) { until.blink = now + .13; next.blink = now + (Math.random() < .2 ? .3 : pick(2.4, 6)); }
        if (now > next.look) { glance = glance ? null : [Math.random() < .3 ? -2 : 2, Math.random() < .5 ? 1 : 0]; next.look = now + (glance ? pick(.7, 1.8) : pick(4, 9)); }   // it follows the needle, and now and then looks at the block
        if (now > next.shift) { low = low ? 0 : 1; foot = low || Math.random() < .6 ? -1 : Math.random() * 2 | 0; next.shift = now + (foot >= 0 ? .28 : pick(.55, 1.1)); }
        draw(now, true);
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
    if (!calm) { if (run && past(COVER.stations[0].hit)) tremi.scare(now); if (run) tremi.live(now); else { if (ran !== false) tremi.still(); tremi.draw(now, false); } }
    last = t; ran = run;
  }, 80);
})();
