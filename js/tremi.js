/* Tremi, the old terminal of the logo: how it is drawn, how it speaks and where it walks.
   js/cover.js gives it the clock of the scene, so the pause button stops it too. On the cover it walks between the block and the labels. In the rest of the
   page it walks over the records, the titles and the edges of the cards and images, where there is room: it never covers a text or a button. */
window.TREMI = (() => {
  // What it says, by place. Only the letters go into the signs; the translation shows the whole sentence.
  const LINES = {
    home: ["P first. S later. Always.", "I don't crash. I yield.", "I speak Baudot. Look it up.", "Have you tried more damping?", "CFL under one, or I bite.", "It converged. Don't touch it.", "Five taps, one secret.", "Press T. I need air."],
    roof: ["I sway, therefore I am.", "One mode is enough for me.", "Nice view. Nice period."],
    ridge: ["I'm a hidden layer.", "You saw nothing.", "Free surface! At last."],
    title: ["Residual displacement.", "It was like that.", "Kerning is a force."],
    dizzy: ["Turn the block back. I get dizzy."],
    trace: ["Mind the S wave.", "Steep. I like it.", "I walk on real data.", "This is my kind of road."],
    edge: ["Nice boundary condition.", "Free top, fixed base.", "Just a surface wave.", "I live on the edge. Of a div."],
    cable: ["Simple pendulum. Small angles."], floor: ["Ground level. Very stable."],
    learn: ["Read the notes. I did.", "Lesson one: hold on."], book: ["Read it. I am not in it. Yet."], research: ["Reviewer 2 was here.", "More data. Always more data."], software: ["It compiles on my feet.", "Works on my machine. I am the machine."],
    ladruno: ["These are my humans.", "Four humans, one terminal."], torrefuerte: ["Strong tower. I checked. I jumped.", "Here Reviewer 2 is gravity."], about: ["He still turns me off.", "I knew him before coffee."], contact: ["Write to him. I do not read mail."]
  };
  const NAGS = { 3: "Stop it. Two more and I talk.", 4: "One more. I dare you." };                  // the fifth press in a row opens its story, js/origin.js
  // Its alphabet is ITA2, the Baudot code of the teleprinters: five bits per letter. A spike is a 1 and a flat line is a 0.
  const BAUDOT = { A: "11000", B: "10011", C: "01110", D: "10010", E: "10000", F: "10110", G: "01011", H: "00101", I: "01100", J: "11010", K: "11110", L: "01001", M: "00111", N: "00110", O: "00011", P: "01101", Q: "11101", R: "01010", S: "10100", T: "00001", U: "11100", V: "01111", W: "11001", X: "10111", Y: "10101", Z: "10001" };
  const EVERY = 15;                                                                             // seconds at home before the next walk

  const $ = s => document.querySelector(s), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, mix = (a, b, q) => a + (b - a) * q, pick = (a, b) => a + Math.random() * (b - a), ease = q => q * q * (3 - 2 * q);
  const INK = "#f6f1ea", DARK = "#160903", HOT = "#ff6a2a", OLD = "#8f3d18", FOOT = "#cdc4b9", GLOW = "#ffcf8a", W = 28, H = 24, GX = 3, GY = 6, COLS = 22, TOP = 5, STEP = .17, REST = 7;
  const $$ = s => [...document.querySelectorAll(s)], hero = $("#top"), who = $("#tremi"), ratio = () => devicePixelRatio || 1, secs = () => performance.now() / 1000;

  // ---- drawing: 28 × 24 cells, with room around for the jumps ------------------------------------------------------------------
  const sprite = () => {
    const cv = document.createElement("canvas"), c = cv.getContext("2d"); let cell = 0, drawn = "";
    return {
      cv, get w() { return cv.width / ratio(); }, get h() { return cv.height / ratio(); }, get cell() { return cell / ratio(); }, redo() { drawn = ""; },
      size(k) { if (k === cell) return false; cell = k; cv.width = (W + 2 * GX) * k; cv.height = (H + GY) * k; cv.style.width = this.w + "px"; cv.style.height = this.h + "px"; drawn = ""; return true; },
      paint(o) {
        const key = JSON.stringify(o); if (key === drawn) return; drawn = key;
        const { up = 0, dx = 0, b = 0, feet = [2, 2], eyes = "open", look = [0, 0], mouth = [], led, mask, off, halo, gate } = o, box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect((GX + dx + x) * cell, (GY - up + y) * cell, w * cell, h * cell); }, two = f => [8, 18].forEach(f);
        c.clearRect(0, 0, cv.width, cv.height);
        if (o.away) { // nobody home: the frame that it broke and the prompt stay. gate: how much of the frame is drawn, how far its right side bends, and the foot that got caught
          const { grow = 1, bend = 0, open = true, foot, bits = -1, hot } = gate || {}, line = hot ? HOT : OLD, tall = Math.round(23 * grow), side = (x, k) => { for (let y = 0; y < tall; y++) if (!k || !open || y < 4 || y > 18) box(x + (k ? Math.round(bend * Math.exp(-(((y - 11) / 6) ** 2))) : 0), y - 1, 1, 1, line); };
          side(-1, 0); side(28, 1); const top = Math.round(14 * grow); box(-1, -2, top, 1, line); box(29 - top, -2, top, 1, line); if (bits >= 0) [[28, 5, 0], [29, 9, 1], [28, 13, 1], [30, 7, 0], [29, 15, 0]].forEach(([x, y, d], i) => { const h = y + Math.round(bits * bits * (26 + 7 * i)); if (h < 23) box(Math.min(30, x + (d && bits > .15 ? 1 : 0)), h, 1, 1, i % 2 ? HOT : GLOW); });
          if (foot >= 0) { box(7, 21, 2 + foot, 1, "#8a7c70"); box(5, 22, 4, 2, FOOT); } if (!gate || gate.prompt) { [0, 1, 2, 1, 0].forEach((x, i) => box(3 + x, 17 + i, 1, 1, FOOT)); if (led) box(8, 17, 3, 5, HOT); } return;
        }
        feet.forEach((n, i) => n && box([5, 19][i], 22, 4, n, FOOT));
        box(2, 21 + b, 24, 1, FOOT); box(2, b, 24, 1, INK); box(1, 1 + b, 26, 20, INK); box(3, 2 + b, 22, 17, DARK); box(22, 19 + b, 2, 1, led ? HOT : "#8a7c70");
        if (halo) { [[9, 0, 10], [8, 1, 1], [19, 1, 1], [9, 2, 10]].forEach(([x, k, w]) => { c.fillStyle = GLOW; c.fillRect((GX + dx + x) * cell, (GY + Math.max(-GY, -up - 5) + k) * cell, w * cell, cell); }); }
        if (off) return; if (eyes === "wide") two(x => { box(x - 1, 3 + b, 4, 4, HOT); box(x, 4 + b, 2, 2, DARK); }); else if (eyes === "joy") two(x => { box(x - 1, 5 + b, 1, 1, HOT); box(x, 4 + b, 2, 1, HOT); box(x + 2, 5 + b, 1, 1, HOT); }); else if (eyes === "shut") two(x => box(x - 1, 5 + b, 4, 1, HOT)); else if (eyes === "dead") two(x => [0, 1, 2, 3].forEach(i => { box(x - 1 + i, 3 + i + b, 1, 1, HOT); box(x + 2 - i, 3 + i + b, 1, 1, HOT); })); else two(x => box(x + look[0], 3 + look[1] + b, 2, 3, HOT));
        mouth.forEach(([h, odd, col], i) => h < 0 || box(3 + i, 13 + b - (odd ? h : 0), 1, h + 1, [HOT, OLD, INK][col]));
        if (mask) mask.forEach((y, i) => y < cv.height && c.clearRect(i * cell, Math.max(0, y), cell, cv.height));
      }
    };
  };

  // The mouth is a seismograph: a needle writes the earthquake of one station, then the next one, over the previous record. The height of each
  // column is the largest acceleration of the simulation in that stretch; the ups and downs are drawn. When Tremi speaks, the needle goes wild.
  let records = [], clock = 0;
  const write = v => { const n = v.length / COLS, big = Array.from({ length: COLS }, (_, i) => { let m = 0; for (let k = Math.max(1, i * n | 0); k < (i + 1) * n; k++) m = Math.max(m, Math.abs(v[k] - v[k - 1])); return m; }), top = Math.max(...big); return big.map(m => Math.round(TOP * (m / top) ** .65)); };
  const needle = run => run ? Math.floor(clock / STEP) % (COLS + REST) : COLS;
  const mouth = (now, run, mood) => {
    const beat = Math.floor(now * 9), flip = beat % 2, pen = needle(run), lap = Math.floor(clock / STEP / (COLS + REST)), fresh = records[lap % records.length], past = records[(lap + records.length - 1) % records.length];
    return Array.from({ length: COLS }, (_, i) => {
      if (mood === "talk") return [Math.round(TOP * Math.sin(Math.PI * (i + .5) / COLS) * (.25 + .75 * ((i * 7 + beat * 3) % 10) / 9)), (i + flip) % 2, 0];
      if (mood) return [2 + (i * 7 + flip * 3) % 4, (i + flip) % 2, 0];
      if (i === pen + 1 || i === pen + 2) return [-1, 0, 0];                                    // the paper just ahead of the needle is clean
      return [(i <= pen ? fresh : past)[i], (i + (pen - i >= 0 && pen - i < 5 ? flip : 0)) % 2, i === pen ? 2 : i < pen ? 0 : 1];
    });
  };
  const follow = pen => [pen < 7 ? -1 : pen > 14 && pen < COLS ? 1 : 0, pen < COLS ? 1 : 0];      // the eyes follow the needle

  // ---- its voice: a bubble with the signs, and the sentence when someone asks for it ------------------------------------------------
  const bubble = document.createElement("div"), signs = document.createElement("canvas"), plain = document.createElement("span"), aloud = document.createElement("p"); let talk = null, taught = false; const said = {};
  bubble.className = "talk"; bubble.hidden = true; bubble.setAttribute("aria-hidden", "true"); bubble.append(signs, plain); aloud.className = "aloud"; aloud.setAttribute("role", "status"); hero.append(bubble, aloud);
  const script = (text, n, cv = signs) => { // the signs of a sentence, up to the letter n
    const k = Math.max(1, Math.round(2 * ratio())), c = cv.getContext("2d"), words = text.toUpperCase().replace(/[^A-Z ]/g, "").split(" ").filter(Boolean), cells = words.reduce((a, w) => a + w.length * 6 + 3, -4); if (cv.width !== cells * k) { cv.width = cells * k; cv.height = 7 * k; cv.style.width = cells * k / ratio() + "px"; cv.style.height = 7 * k / ratio() + "px"; }
    c.clearRect(0, 0, cv.width, cv.height); let x = 0, i = 0; const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x * k, y * k, w * k, h * k); };
    for (const w of words) { for (const l of w) { if (i++ < n) [...BAUDOT[l]].forEach((bit, j) => box(x + j, +bit && j % 2 ? 0 : 3, 1, +bit ? 4 : 1, HOT)); else if (i === n + 1) box(x, 1, 2, 5, INK); x += 6; } x += 3; }
  };
  const keys = !matchMedia("(hover: none)").matches, roomy = () => !calm && hero.clientWidth >= 1100 && hero.clientHeight >= 620, lineFor = place => { const all = LINES[place].filter(l => keys && !calm || !l.startsWith("Press T")), k = said[place] = said[place] === undefined ? Math.random() * all.length | 0 : (said[place] + 1) % all.length; return all[k]; };
  const speak = (place, where, side, text = lineFor(place)) => { const n = text.replace(/[^a-z]/gi, "").length; plain.textContent = text; bubble.classList.remove("plain"); bubble.hidden = false; bubble.style.opacity = place === "home" ? 1 : 0; talk = { text, n, shown: calm ? n : 0, age: place === "home" ? 0 : -.6, left: 3.6, where, side, tell: !taught }; script(text, talk.shown); seat(); return talk; };
  const translate = () => { if (!talk || bubble.classList.contains("plain")) return; bubble.classList.add("plain"); talk.left = Math.max(talk.left, 2.5); taught = true; };
  const hush = () => { talk = null; bubble.hidden = true; who.parentElement.classList.remove("says"); };
  // The bubble takes the side of Tremi where it disturbs least: outside the window or over a text costs the most.
  const seat = () => {
    const o = base(), [x, top, bottom] = talk.where(), bw = bubble.offsetWidth, bh = bubble.offsetHeight, half = talk.half || 28, mid = (top + bottom) / 2, at = { up: [x - bw / 2, top - bh - 12], left: [x - half - 14 - bw, mid - bh / 2], right: [x + half + 14, mid - bh / 2], low: [x - half + 2, bottom + 10] };
    if (!talk.sided) { const keep = ["nav", "#tune", ".saying", ".corner", ".time", ".hint", ".spec", ".cue", ...(talk.home ? [] : [".who"])].map(s => $(s)).filter(Boolean).map(e => e.getBoundingClientRect()), boxes = talk.keep || keep.map(k => [k.left - o.left, k.top - o.top, k.right - o.left, k.bottom - o.top]); const cost = ([l, t]) => { const r = l + bw, b = t + bh; let c = Math.max(0, 8 - l, r - o.width + 8) * 50 + Math.max(0, o.roof + 8 - t) * 50; for (const k of boxes) c += Math.max(0, Math.min(r + 6, k[2]) - Math.max(l - 6, k[0])) * Math.max(0, Math.min(b + 4, k[3]) - Math.max(t - 4, k[1])); return c; }; talk.sided = talk.side.reduce((a, b) => cost(at[b]) < cost(at[a]) ? b : a); talk.cost = cost(at[talk.sided]); bubble.dataset.side = talk.sided; }
    const [l, t] = at[talk.sided], L = Math.round(Math.min(Math.max(8, l), o.width - bw - 8)), T = Math.round(Math.max(6, t)); bubble.style.transform = `translate(${L}px,${T}px)`; bubble.style.setProperty("--tail", Math.round(Math.min(bw - 14, Math.max(8, x - L - 3))) + "px"); talk.box = [L, T, L + bw, T + bh];
  };
  // Where it is now: on the cover, or on the page, where the coordinates are those of the document and the body scrolls with the rest.
  let yard = false; const base = () => { if (yard) return { left: -scrollX, top: -scrollY, width: document.documentElement.clientWidth, roof: scrollY + lid() }; const o = hero.getBoundingClientRect(); return { left: o.left, top: o.top, width: hero.clientWidth, roof: 0 }; };
  const lid = () => { const q = $("nav").getBoundingClientRect(); return q.top < 60 ? q.bottom : 0; }, sill = () => { const q = $("nav").getBoundingClientRect(); return q.top < 60 ? innerHeight : q.top; };      // the menu is above, and on phones below
  const voice = dt => { // the labels have a moment to move away; then it types one letter at a time, waits, and goes
    talk.age += dt; if (talk.age >= 0 && !talk.told) { talk.told = true; if (window.MUSIC && talk.shown < talk.n) MUSIC.chat(talk.text, talk.n * .055 + .25); } bubble.style.opacity = talk.age < 0 ? 0 : 1; const n = Math.max(0, Math.min(talk.n, Math.floor(talk.age / .055))); if (n !== talk.shown && talk.shown < talk.n) { talk.shown = n; script(talk.text, n); }
    if (talk.shown >= talk.n) { talk.left -= dt; if (talk.tell && talk.left < 2.5) translate(); } seat(); if (talk.left <= 0) hush();
  };
  const typing = () => talk && talk.age >= 0 && talk.shown < talk.n;
  bubble.addEventListener("click", translate); bubble.addEventListener("pointerenter", ev => { if (ev.pointerType === "mouse") translate(); });

  // ---- at home ------------------------------------------------------------------------------------------------------------------
  const home = sprite(), until = { blink: 0, scare: 0, shake: 0, joy: 0 }, next = { blink: 2, look: 4, shift: 1.5 }; let before = 0, glance = null, low = 0, foot = -1, started = false, living = false, halo = false, taps = 0, tapped = 0, gate = null;
  const fit = () => { const k = Math.max(1, Math.round(who.clientWidth / W * ratio())); home.size(k); const l = (who.clientWidth - home.w) / 2 + "px", t = who.clientHeight - home.h + "px"; if (home.cv.style.left !== l) home.cv.style.left = l; if (home.cv.style.top !== t) home.cv.style.top = t; };
  const dock = () => { const now = secs(); home.paint({ away: 1, led: now % 2 < 1, gate: gate && { ...gate, hot: gate.hot && now % .2 < .1 } }); };
  const draw = (now, run) => {
    fit(); const led = run && now % 2 < 1; if (walk) return dock();
    const mine = talk && talk.home, scared = now < until.scare, shaking = scared || now < until.shake, joy = now < until.joy, age = scared ? 1.2 - (until.scare - now) : joy ? .45 - (until.joy - 1 - now) : 9, up = age < .4 ? Math.round(5 * Math.sin(Math.PI * age / .4)) : 0;
    home.paint({ halo, up, dx: shaking && !up ? (Math.floor(now * 14) % 2 ? 1 : -1) : 0, b: run && !up ? low : 0, feet: [0, 1].map(i => up || foot === i ? 1 : 2), led, eyes: scared ? "wide" : joy ? "joy" : !run && !mine || now < until.blink ? "shut" : "open", look: mine ? [0, 0] : glance || follow(needle(run)), mouth: mouth(now, run, shaking ? "wild" : mine && typing() ? "talk" : "") });
  };
  // It can be pressed: it says something. Another press translates it. While it is out, a press calls it back.
  const poke = document.createElement("button"); poke.type = "button"; poke.className = "poke"; poke.setAttribute("aria-label", "Tremi, the terminal of the logo. Press to hear it"); if (keys) poke.title = "Press T to send Tremi for a walk";
  const spot = () => { const a = who.getBoundingClientRect(), o = hero.getBoundingClientRect(); return [a.left - o.left + a.width / 2, a.top - o.top, a.bottom - o.top]; };
  const answer = (place, text) => { speak(place, spot, ["low"], text); talk.home = true; talk.half = who.clientWidth / 2; talk.sided = ""; talk.age = COVER.run && !calm ? 0 : 99; bubble.style.opacity = 1; who.parentElement.classList.add("says"); seat(); aloud.textContent = "Tremi says: " + talk.text; wake(); };
  poke.addEventListener("click", () => {
    const now = secs(); taps = now - tapped < 2.5 ? taps + 1 : 1; tapped = now;
    if (walk) { taps = 0; recall(); } else if (taps === 5) { taps = 0; hush(); window.ORIGIN && ORIGIN.open(poke); } else if (NAGS[taps]) { hush(); answer("home", NAGS[taps]); translate(); } else if (talk) translate(); else answer("home");
  });
  poke.addEventListener("pointerenter", () => { if (started && COVER.run && !walk) until.joy = secs() + 1.45; });

  // ---- outside: the body that walks ---------------------------------------------------------------------------------------------------
  // P is the point where it stands, in pixels of the cover. A walk is a list of movements; each one takes the seconds that have passed and returns when it is done.
  const out = sprite(), P = { x: 0, y: 0 }; let walk = null, wait = EVERY, letter = null, bag = [], spooked = 0; out.cv.id = "roam"; out.cv.setAttribute("aria-hidden", "true"); out.cv.hidden = true; $("#gl").after(out.cv);
  let relief = [], seenAt = -9; const sky = x => { const now = secs(); if (now - seenAt > .12) { seenAt = now; relief = COVER.skyline(0, 2, Math.ceil(hero.clientWidth / 2)); } return relief[Math.round(x / 2)] ?? 1e4; };   // the top of the relief, every two pixels
  const pause = function* (s) { for (let a = 0; a < s;) a += yield; };
  const leap = function* (goal, s, tall, above) { P.b = 1; yield* pause(.1); const x = P.x, y = P.y, size = P.s; P.hold = null; P.b = 0; P.air = true; for (let a = 0; a < s;) { const q = Math.min(1, a / s), g = goal(); P.x = mix(x, g[0], q); P.y = mix(y, g[1], q) - 4 * tall * q * (1 - q); P.s = mix(size, P.to, ease(q)); P.look = [g[0] > x ? 2 : -2, q < .5 ? -1 : 1]; if (above && q > .45) { above(); above = null; } a += yield; } P.air = false; P.hold = goal; P.b = 1; P.look = [0, 0]; yield* pause(.1); P.b = 0; };
  const stroll = function* (path, s) { for (let a = 0; a < s;) { const q = a / s; P.hold = () => path(q); P.look = [path(Math.min(1, q + .02))[0] > path(q)[0] ? 2 : -2, 0]; P.leg = Math.floor(a * 7) % 2; a += yield; } P.hold = () => path(1); P.leg = -1; P.look = [0, 0]; };
  const tell = function* (place, side, keep) { speak(place, () => P.rope ? [P.x, P.y + GY * out.cell, P.y + (GY + H) * out.cell] : [P.x, P.y - H * out.cell, P.y], side); if (keep) { talk.keep = keep; talk.sided = ""; seat(); if (talk.cost > 0) return hush(); } while (talk) yield; };      // in the page, without room for the bubble it says nothing
  const corner = () => COVER.foot(.45, .5), into = function* () { yield* leap(corner, .75, 30); },
  // Its place is a frame, and it does not fit through it. To go out it pushes the side until it breaks, and a foot gets caught. To come back it squeezes in through the same gap.
  // At home its cells are larger than outside (3 and 2 px on a wide screen), so the size changes during the leap. The name next to it gives way.
    name = $(".who > div"), seat0 = () => { const a = who.getBoundingClientRect(), o = base(); return [a.left - o.left + a.width / 2, a.bottom - o.top]; }, full = () => home.cell / out.cell, room = () => hero.clientWidth > 1000 ? 9 : 4, seen = () => COVER.seeing !== false && !document.body.matches(".below, .open") && who.getBoundingClientRect().bottom > 30,
    aside = (d, s = 0) => { const gap = Math.max(0, name.offsetLeft - who.offsetLeft - who.offsetWidth - 4), on = hero.clientWidth > 1000 ? Math.max(0, d * home.cell - gap) : 0; name.style.transition = s ? `transform ${s}s` : ""; name.style.transform = on ? `translateX(${on.toFixed(1)}px)` : ""; },
    at = (d, sx = 1, sy = 1) => { P.hold = () => { const s = seat0(); return [s[0] + d * home.cell, s[1]]; }; P.sx = sx; P.sy = sy; aside(d); },
    slide = function* (a, b, s, sx = 1, sy = 1, each) { const x0 = P.sx, y0 = P.sy; for (let k = 0; k < s;) { const q = ease(k / s); at(mix(a, b, q), mix(x0, sx, q), mix(y0, sy, q)); if (each) each(q); k += yield; } at(b, sx, sy); if (each) each(1); },
    escape = function* () {
      const far = room(); P.s = P.to = full(); gate = { grow: 0, open: false }; P.eyes = "wide"; yield* slide(0, 0, .2, 1, 1, q => (gate.grow = q)); P.look = [2, 0]; P.eyes = "";
      for (const k of [1, 2]) { yield* slide(0, -1, .13, .93, 1.05); P.eyes = "shut"; yield* slide(-1, k, .07, 1.05, .96, q => (gate.bend = k * q)); gate.hot = true; yield* pause(.1); gate.hot = false; yield* slide(k, 0, .13, 1, 1, q => (gate.bend = k * (1 - q))); P.eyes = ""; }
      yield* slide(0, -1.5, .2, .88, 1.09); P.eyes = "shut"; yield* slide(-1.5, 2, .06, 1.07, .95); Object.assign(gate, { open: true, bend: 1, bits: 0, foot: 0 }); P.caught = true; P.eyes = "wide"; yield* slide(2, far * .6, .12, 1.08, .95, q => { gate.foot = Math.round(far * .6 * q); gate.bits = .12 * q; });
      const pull = function* (a, b, s, sx, sy) { const from = gate.bits; yield* slide(a, b, s, sx, sy, q => { gate.foot = Math.round(mix(a, b, q)); gate.bits = from + s * q; }); }; yield* pull(far * .6, far * .3, .12, 1, 1); P.look = [-2, 2]; yield* pull(far * .3, far * .3, .28, 1, 1); P.look = [2, 0]; P.eyes = "shut";
      for (const k of [.75, 1]) { yield* pull(far * (k === 1 ? .45 : .3), far * k, .14, 1.1, .94); yield* pull(far * k, far * .45, .1, 1, 1); } yield* pull(far * .45, far * 1.1, .2, 1.13, .92); P.eyes = "joy"; P.caught = false; Object.assign(gate, { foot: -1, prompt: true, bits: -1 }); at(far * 1.1); P.hold = null; P.to = 1; },
    enter = function* () { // already in front of the gap, and at its full size
      const far = room(); if (!gate) gate = { open: true, prompt: false }; gate.prompt = false; P.s = P.to = full(); P.eyes = "wide"; P.look = [-2, 0]; yield* slide(far, far * .8, .1, .96, 1.04); let d = far * .8; P.eyes = "shut";
      for (const [to, back] of [[.45, .6], [.2, .36]]) { for (let k = 0; k < .26;) { P.leg = Math.floor(k * 22) % 2; const q = ease(Math.min(1, k / .26)); at(mix(d, far * to, q), mix(1, .88, q), mix(1, 1.08, q)); gate.bend = 2 * q; k += yield; } P.leg = -1; yield* slide(far * to, far * back, .12, .98, 1.01, q => (gate.bend = 2 - q)); d = far * back; }
      P.eyes = "wide"; yield* slide(d, -1, .09, .9, 1.08); Object.assign(gate, { open: false, bend: -1 }); yield* slide(-1, 0, .09, 1.1, .9, q => (gate.bend = q - 1)); P.eyes = "joy"; yield* slide(0, 0, .1, .96, 1.05); yield* slide(0, 0, .12, 1, 1); yield* pause(.25); yield* slide(0, 0, .22, 1, 1, q => (gate.grow = 1 - q)); P.eyes = ""; P.look = [0, 0]; P.inside = true; },
    door = () => { const s = seat0(); return [s[0] + room() * home.cell, s[1]]; }, under = () => { const d = door(), o = base(); return [d[0], name.getBoundingClientRect().bottom - o.top + H * out.cell + 4]; },      // under: below the name, so that no jump crosses it
    // a walk that starts or ends somewhere else on the page: it shoots up out of the window, and it falls from above
    flee = function* () { yield* leap(() => { const s = seat0(); return [s[0] + 90, s[1] - innerHeight * .2 - 160]; }, .42, 30); P.look = [0, 0]; P.eyes = ""; },
    fall = function* () { if (calm || !seen()) return; const s = seat0(); Object.assign(P, { x: door()[0], y: s[1] - 220, hold: null, mask: false, rope: 0, tv: 1, z: null, s: 1, to: full() }); yield* leap(door, .45, 20, () => aside(room(), .2)); yield* enter(); }, comeBack = function* () { hush(); mend(); P.eyes = ""; P.kick = P.caught = false; P.leg = -1; if (gate) gate.foot = -1; const far = P.x > corner()[0] + 40; if (far) { yield* leap(corner, .6, 34, () => (P.mask = false, P.z = null)); } yield* leap(under, far ? .6 : .45, far ? 20 : 8); P.to = full(); aside(room(), .2); yield* leap(door, .36, 12); yield* enter(); };   // one bounce on the corner of the block, so that the arc passes under the menu

  // To the roof of the example building. It sways with the answer that the page computes for it.
  const building = function* () {
    const { place, W, D, foot, depth } = COVER, e0 = Math.min(W - .4, Math.max(.3, place.e - 1.35)), n0 = Math.min(D - .1, Math.max(.16, place.n - .42)), e1 = place.e - .32;
    yield* leap(under, .34, 8); if (e0 > 1.5) yield* into(); yield* leap(() => foot(e0, n0), .8, 40); P.z = depth(e0, n0) + .01; yield* stroll(q => foot(mix(e0, e1, q), n0), Math.abs(e1 - e0) * 1.5); P.look = [1, -1]; yield* pause(.35);
    P.z = null; yield* leap(() => { const r = COVER.roof(); return [r[0], r[1] + 2]; }, .45, 26); P.z = depth(place.e, place.n) + .02; yield* pause(.3); yield* tell("roof", ["up", "right", "left"]); yield* comeBack();
  };
  // Behind the relief. The mask cuts what the mountain hides, column by column.
  const ridge = function* () {
    const { W, D, foot } = COVER, a = pick(.35, .8), b = pick(2, 2.5), tall = H * out.cell, xa = foot(a, D)[0], xb = foot(b, D)[0]; let sink = tall;
    const stand = x => { const y = sky(x); return () => [x, y + sink]; }, rise = function* (to, s) { const from = sink; for (let k = 0; k < s;) { sink = mix(from, to, ease(k / s)); k += yield; } sink = to; };
    yield* leap(under, .34, 8); yield* into(); yield* leap(stand(xa), .6, 44, () => (P.mask = sky)); P.z = -99; yield* pause(.35); yield* rise(tall * .62, .2); P.look = [-2, 0]; yield* pause(.45); P.look = [2, 0]; yield* pause(.45); yield* rise(tall + 6, .16); yield* pause(.25);
    P.hold = stand(xb); yield* pause(.1); yield* rise(tall * .62, .2); P.look = [-1, 1]; yield* pause(.5); yield* rise(tall * .12, .3); P.look = [0, 0]; yield* tell("ridge", ["left", "right", "up"]); yield* comeBack();
  };
  // Along the first line of the title. It loosens the last letter, pretends that nothing happened, and puts it back.
  const ground = (b = $(".saying b"), o = base()) => { const line = b && [...b.childNodes].find(n => n.nodeType === 3 && n.data.trim()); if (!line) return null; const fs = parseFloat(getComputedStyle(b).fontSize), r = document.createRange(), cut = line.data.search(/[a-z0-9?][^a-z0-9]*$/i); return { b, line, fs, cut, chars: [...line.data].slice(0, cut + 1).map((c, i) => { r.setStart(line, i); r.setEnd(line, i + 1); const q = r.getBoundingClientRect(); return { l: q.left - o.left, r: q.right - o.left, t: q.top - o.top + fs * (/[A-Z0-9bdfhiklt?]/.test(c) ? .275 : c === " " ? 9 : .455) }; }) }; };
  const clear = () => { const g = ground(), b = $(".who > div")?.getBoundingClientRect(), o = hero.getBoundingClientRect(); return g && g.cut > 3 && g.chars[0].t - H * out.cell - 4 > Math.max(b.bottom - o.top - 2, 0); };
  const title = function* () {
    while ($(".strip")) yield; const { line, fs, cut, chars } = ground(), end = chars[cut].l - 5 * out.cell, x0 = Math.min(end - 30, chars[0].l + 16), level = x => { const t = Math.min(...chars.slice(0, cut).filter(c => c.l < x + 9 * out.cell && c.r > x - 9 * out.cell).map(c => c.t)); return t > 1e3 ? chars[0].t : t; }; let y = level(x0);
    yield* leap(() => [x0, level(x0)], .55, 16); P.z = -99; yield* stroll(q => { const x = mix(x0, end, q); y += (level(x) - y) * .25; return [x, y]; }, cut * .12); P.hold = () => [end, level(end)]; yield* nudge(line, cut, fs, "title"); yield* comeBack();
  };
  const nudge = function* (line, cut, fs, place, keep) {
    P.look = [2, 1]; yield* pause(.45); const tail = line.splitText(cut), loose = document.createElement("i"); loose.className = "loose"; tail.replaceWith(loose); loose.append(tail); letter = { loose, tail };
    const push = a => (loose.style.transform = `translateX(${(.42 * a * fs).toFixed(1)}px) rotate(${(13 * a).toFixed(1)}deg)`);
    P.kick = true; yield* pause(.16); P.kick = false; for (let a = 0; a < .9;) { push(1 - Math.exp(-5 * a) * Math.cos(15 * a)); P.eyes = a < .6 ? "wide" : ""; a += yield; } push(1); P.eyes = ""; P.look = [0, 0]; yield* tell(place, ["right", "up"], keep);
    P.look = [2, 1]; for (let k = 3; k--;) { P.b = 1; for (let a = 0; a < .16;) { push((k + 1 - a / .16) / 3); a += yield; } push(k / 3); P.b = 0; yield* pause(.16); } mend(); P.eyes = "joy"; yield* pause(.4); P.eyes = "";
  };
  const mend = () => { if (!letter) return; const b = letter.loose.parentNode; letter.loose.replaceWith(letter.tail); if (b) b.normalize(); letter = null; };

  const WALKS = { building: [building, () => COVER.seen(COVER.place.e, COVER.place.n)], ridge: [ridge, () => true], title: [title, clear] };
  const quiet = () => hero.clientWidth >= 1100 && hero.clientHeight >= 620 && COVER.turned < .05 && !document.body.matches(".open, .near, .below") && Math.abs(COVER.V.az - COVER.HOME.az) < .35 && Math.abs(COVER.V.el - COVER.HOME.el) < .22 && Math.abs(COVER.V.r - 1) < .15;
  const settle = page => { if (yard === page) return; yard = page; if (page) field.append(out.cv, bubble); else { $("#gl").after(out.cv); hero.append(bubble); } };
  const begin = (go, name, page, keeps) => { hush(); settle(page); out.size(Math.max(1, Math.round(2 * ratio()))); Object.assign(P, { b: 0, leg: -1, look: [0, 0], eyes: "", air: false, mask: false, kick: false, hold: null, z: null, tv: 1, rope: 0, s: 1, to: 1, sx: 1, sy: 1, caught: false, inside: false }); gate = null; if (!calm && seen()) { const s = seat0(); P.x = s[0]; P.y = s[1]; P.s = full(); go = trip(go, !page && !!WALKS[name]); } walk = { go, name, page, keeps }; out.cv.hidden = false; wake(); return true; };
  const trip = function* (go, near) { yield* escape(); if (!near) { yield* flee(); P.s = P.to = 1; } yield* go; if (!near) yield* fall(); };
  const leave = name => { if (walk || calm || !started || !quiet()) return false; const s = spot(); P.x = s[0]; P.y = s[2]; return begin(WALKS[name][0](), name, false, quiet); };
  let last = ""; const stretch = () => { if (!bag.length) { bag = Object.keys(WALKS).sort(() => Math.random() - .5); if (bag[0] === last) bag.push(bag.shift()); } const k = bag.findIndex(n => WALKS[n][1]()); if (k < 0) { bag = []; return false; } return leave(last = bag.splice(k, 1)[0]); };

  // ---- the rest of the page ----------------------------------------------------------------------------------------------------------------------
  // A floor is a line where it can stand: the record of a section, a title, the edge of a card or of an image, or the relief of the block seen from any side.
  // at(x) is its height at x. Of each floor it takes the longest stretch in view where the body covers no text, no button and no menu.
  const words = () => { // the boxes of all the text and controls in view, in coordinates of the window
    const list = [], add = (q, e) => q.width > 1 && q.bottom > -90 && q.top < innerHeight + 90 && list.push([q.left, q.top, q.right, q.bottom, e]), r = document.createRange();
    for (const part of [hero, ...$$("main > section, footer")]) { const q = part.getBoundingClientRect(); if (q.bottom < 0 || q.top > innerHeight || part === hero && document.body.matches(".below")) continue; const t = document.createTreeWalker(part, NodeFilter.SHOW_TEXT); for (let n; n = t.nextNode();) { const e = n.parentElement; if (!n.data.trim() || e.closest(".lab, .aloud, .talk, script, #phrases, #tremi")) continue; const c = e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true; if (!c) continue; r.selectNodeContents(n); for (const b of r.getClientRects()) add(b, e); } }
    for (const e of $$("nav, #up, #tune, #side.open, .time, .axis, .corner, .who, .arrows, .reelbar button, #explorer .over a, #explorer .over button, .ticks")) add(e.getBoundingClientRect(), e); return list;
  };
  const floors = () => {
    const list = [], top = e => { const q = e.getBoundingClientRect(); return q.bottom > 0 && q.top < innerHeight && q.width ? q : null; }, free = e => !e.closest(".rv:not(.in), .frames, .reel, [hidden]"), add = (kind, el, a, b, at, more) => list.push({ kind, el, a: a + scrollX, b: b + scrollX, at, y0: el.getBoundingClientRect().top + scrollY, page: true, ...more });
    for (const e of $$(".trace svg")) { const q = top(e); if (!q) continue; const v = e.viewBox.baseVal, n = e.querySelector("path").getAttribute("d").match(/-?[\d.]+/g).map(Number), X = [], Y = []; for (let i = 0; i < n.length; i += 2) { X.push(q.left + scrollX + n[i] / v.width * q.width); Y.push(q.top + scrollY + n[i + 1] / v.height * q.height); } add("trace", e, q.left + 30, q.right - 30, x => { let m = 1e9; for (let i = 0; i < X.length; i++) if (X[i] > x - 9 && X[i] < x + 9) m = Math.min(m, Y[i]); return m < 1e9 ? m : Y[0]; }); }
    for (const e of $$("main h2, main h3, footer h2, .cut #acts h2")) { const q = top(e), g = q && free(e) && ground(e, { left: -scrollX, top: -scrollY }); if (!g || g.cut < 3) continue; const line = g.chars.filter(c => Math.abs(c.t - g.chars[0].t) < g.fs * .6), end = line[line.length - 1]; add("title", e, line[0].l - scrollX + 10, end.r - scrollX - 6, x => { const t = Math.min(...line.filter(c => c.l < x + 18 && c.r > x - 18).map(c => c.t)); return t < 1e6 && t > 0 ? t : line[0].t; }, { g, whole: line.length === g.chars.length }); }
    for (const e of $$(".card, .tool, .mate img, .board img, .cover img, .me img, .chapter img, .paper, .repo, .view, .player .frames")) { const q = top(e), y = q && q.top + scrollY; if (q && free(e.matches(".frames") ? e.parentElement : e)) add("edge", e, Math.max(0, q.left) + 30, Math.min(innerWidth, q.right) - 30, () => y); }
    if (COVER.seeing !== false && !document.body.matches(".below") && hero.getBoundingClientRect().bottom > innerHeight * .5) { seenAt = -9; list.push({ kind: "crest", el: hero, a: 30, b: hero.clientWidth - 30, at: sky, y0: 0, page: false }); }
    return list;
  };
  const scout = want => {
    const no = words(), lo = lid() + 64, hi = sill() - 10, good = [];
    for (const f of floors()) {
      if (want && f.kind !== want) continue; const o = f.page ? { left: -scrollX, top: -scrollY } : hero.getBoundingClientRect(); let from = null, best = null;
      for (let x = f.a; x < f.b + 8; x += 8) { const X = x + o.left, y = x <= f.b ? f.at(x) + o.top : 0, ok = y > lo && y < hi && !no.some(k => X + 31 > k[0] && X - 31 < k[2] && y - 60 < k[3] && y - 3 > k[1] && !f.el.contains(k[4])); if (ok) { if (from === null) from = x; } else if (from !== null) { if (!best || x - 8 - from > best[1] - best[0]) best = [from, x - 8]; from = null; } }
      if (best && best[1] - best[0] >= 90) good.push({ ...f, from: best[0], to: best[1], far: Math.abs(f.at((best[0] + best[1]) / 2) + o.top - innerHeight * .5), keep: no.filter(k => !(f.kind === "crest" && k[4] === hero)).map(k => [k[0] - o.left, k[1] - o.top, k[2] - o.left, k[3] - o.top]) });
    }
    const kinds = [...new Set(good.map(f => f.kind))], others = kinds.filter(k => k !== lately), kind = (others.length ? others : kinds)[Math.random() * (others.length || kinds.length) | 0]; return good.filter(f => f.kind === kind).sort((a, b) => a.far - b.far)[0] || null;
  };
  const zap = function* (on) { for (let a = 0; a < .34;) { P.tv = on ? a / .34 : 1 - a / .34; a += yield; } P.tv = on ? 1 : 0; };                     // an old screen that turns on, or off
  const ramble = function* (f) {
    const tall = H * out.cell, here = f.el.closest("section, footer"), own = here && LINES[here.id] ? here.id : "", room = f.to - f.from, long = Math.min(room, 430), gag = f.kind === "title" && f.whole && f.to > f.b - 12, a0 = gag ? f.to - long : f.from + Math.random() * (room - long), turn = !gag && Math.random() < .5, x0 = turn ? a0 + long : a0;
    const x1 = gag ? f.g.chars[f.g.cut].l - 5 * out.cell : turn ? a0 : a0 + long, drift = () => f.page ? f.el.getBoundingClientRect().top + scrollY - f.y0 : 0, level = x => f.at(x) + drift(); let sink = tall, y = level(x0);
    const stand = x => () => [x, level(x) + sink], rise = function* (to, s) { const from = sink; for (let k = 0; k < s;) { sink = mix(from, to, ease(k / s)); k += yield; } sink = to; }; P.x = x0; P.y = y; P.z = f.page ? null : -99;
    if (calm) { sink = 0; P.hold = stand((x0 + x1) / 2); yield* tell(own || f.kind, ["up", "right", "left"], f.keep); return; }
    if (f.kind === "title") { sink = 0; P.hold = stand(x0); yield* zap(true); } else { P.mask = level; P.hold = stand(x0); yield* rise(tall * .6, .22); P.look = [-2, 0]; yield* pause(.35); P.look = [2, 0]; yield* pause(.35); yield* rise(0, .22); P.mask = false; }
    yield* pause(.2); for (let a = 0, s = Math.abs(x1 - x0) / 92; a < s;) { const x = mix(x0, x1, a / s), goal = level(x), steep = Math.abs(goal - y); y += (goal - y) * .4; P.hold = () => [x, y]; P.look = [x1 > x0 ? 2 : -2, 0]; P.leg = Math.floor(a * 7) % 2; P.eyes = steep > 5 ? "wide" : ""; a += yield; } P.hold = stand(x1); P.leg = -1; P.look = [0, 0]; P.eyes = "";
    if (gag && Math.abs(x1 - x0) > 40) yield* nudge(f.g.line, f.g.cut, f.g.fs, "title", f.keep); else { if (f.kind === "edge") { P.look = [0, 2]; yield* pause(.5); P.look = [0, 0]; } const turned = f.kind === "crest" && COVER.turned < .05 && (Math.abs(COVER.V.az - COVER.HOME.az) > .35 || Math.abs(COVER.V.el - COVER.HOME.el) > .22); yield* tell(turned ? "dizzy" : f.kind === "crest" ? "ridge" : own && Math.random() < .5 ? own : f.kind, ["up", "right", "left"], f.keep); yield* pause(.25); }
    if (f.kind === "title") yield* zap(false); else { P.mask = level; yield* rise(tall + 6, .25); }
  };
  // No floor has room: it comes down the margin with its own cable, or looks over the lower edge of the window.
  const cable = function* (x) { const g = 980, drop = Math.min(innerHeight * .42, 360), T = L => 2 * Math.PI * Math.sqrt(Math.max(40, L) / g); let L = -64, phase = 0; const hang = (goal, s) => function* () { const from = L; for (let a = 0; a < s;) { L = mix(from, goal, ease(a / s)); const dt = yield; a += dt; phase += dt / T(L) * 2 * Math.PI; } L = goal; }; P.hold = () => [x, scrollY + L]; P.rope = () => [Math.sin(phase) * .05, L]; P.eyes = ""; P.look = [0, 1]; yield* hang(drop, 1.1)(); P.look = [x < innerWidth / 2 ? 2 : -2, 0]; yield* hang(drop, 1.6)(); P.eyes = "joy"; yield* tell("cable", ["right", "left", "up"], words().map(k => [k[0] + scrollX, k[1] + scrollY, k[2] + scrollX, k[3] + scrollY])); yield* hang(drop, 1.6)(); P.eyes = ""; P.look = [0, -1]; yield* hang(-64, .8)(); };
  const peep = function* () { const tall = H * out.cell; let sink = tall; P.mask = () => scrollY + sill(); P.hold = () => [document.documentElement.clientWidth * .5, scrollY + sill() + sink]; const rise = function* (to, s) { const from = sink; for (let k = 0; k < s;) { sink = mix(from, to, ease(k / s)); k += yield; } sink = to; }; yield* rise(tall * .45, .25); P.look = [-2, 0]; yield* pause(.6); P.look = [2, 0]; yield* pause(.6); P.look = [0, 0]; yield* pause(.5); yield* rise(tall + 6, .2); };
  let lately = ""; const roam = (want, must) => { // must: someone asked for it, so it always does something
    if (walk || !records.length) return false; const f = scout(want); if (f) { lately = f.kind; const wide = innerWidth; return begin(ramble(f), f.kind, f.page, () => { const y = (f.page ? f.el.getBoundingClientRect().top : innerHeight / 2); return innerWidth === wide && !$("dialog[open]") && y < innerHeight + 60 && y > -60 && (f.page || COVER.seeing !== false); }); } if (!must) return false;
    const no = words(), clean = x => !no.some(k => k[0] < x + 30 && k[2] > x - 30 && k[1] < innerHeight * .42 + 30 && !k[4].matches("nav")), x = [34, document.documentElement.clientWidth - 34].find(clean), alive = () => !$("dialog[open]"); return begin(x && !calm ? cable(x + scrollX) : peep(), x && !calm ? "cable" : "floor", true, alive);
  };
  const farewell = function* () { hush(); mend(); P.eyes = ""; P.kick = P.caught = false; P.leg = -1; if (!calm) yield* zap(false); yield* fall(); };
  const recall = () => { if (walk.back) return; const near = !walk.page && WALKS[walk.name]; walk = { ...walk, go: near ? comeBack() : farewell(), name: "", back: true }; };
  const visible = () => COVER.seeing !== false && !document.body.matches(".below") && who.getBoundingClientRect().bottom > 0;
  addEventListener("keydown", ev => { // T sends it out from any part of the page, and T again calls it back. The pause button of the cover switches the key off
    if (ev.key.toLowerCase() !== "t" || ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat || !window.COVER || !started && !calm || !calm && !COVER.run || !poke.isConnected || $("dialog[open]") || ev.target.closest?.("textarea, select, [contenteditable], input:not([type=range])")) return;
    if (walk) return recall(); hush(); if (calm && visible()) return answer("home"); if (quiet() && !calm) { if (!stretch()) stretch(); } else roam("", true);
  });
  const arrive = () => { if (!P.inside && !calm && seen() && home.cv.animate) home.cv.animate([{ transform: `translateY(-26px) scale(${(1 / full()).toFixed(2)})` }, { transform: "scale(1.1,.86)", offset: .5 }, { transform: "scale(.96,1.05)", offset: .75 }, { transform: "none" }], { duration: 460, easing: "ease-in" }); walk = gate = null; aside(0); mend(); if (talk && !talk.home) hush(); out.cv.hidden = rope.hidden = true; out.cv.style.filter = ""; settle(false); COVER.guest = null; home.redo(); wait = EVERY; until.blink = secs() + .2; if (started) draw(secs(), COVER.run); };
  // The clock of the walks. It waits while the page moves, while something is open and while the cover is paused.
  const rope = document.createElement("i"), field = document.createElement("div"); rope.className = "rope"; rope.hidden = true; field.id = "field"; field.append(rope); document.body.append(field); let moved = 0; addEventListener("scroll", () => { moved = secs(); }, { passive: true });
  setInterval(() => { if (!started || calm || walk || document.hidden || !COVER.run || $("dialog[open]")) return; if ((wait -= .25) > 0 || talk || secs() - moved < 1.2) return; if (!(quiet() ? stretch() : roam())) wait = 3; }, 250);

  // ---- the movement outside, at the pace of the screen -------------------------------------------------------------------------------------
  let turn = 0, then = 0; const wake = () => { if (!turn) { then = performance.now(); turn = requestAnimationFrame(frame); } };
  const frame = ms => {
    const dt = Math.min(.05, Math.max(0, (ms - then) / 1000)), now = ms / 1000, run = walk && walk.page || COVER.run && COVER.seeing !== false; then = ms; turn = 0; if (walk && COVER.seeing === false) clock += dt;
    if (walk && !walk.keeps()) arrive();                                                             // the page moved on: it drops into its place
    if (walk && run) { if (walk.go.next(dt).done) arrive(); }
    if (talk && (talk.home || run)) voice(dt);
    if (walk) {
      if (P.hold && !P.air) [P.x, P.y] = P.hold(); const scared = now < spooked, hop = scared ? Math.max(0, Math.round(4 * Math.sin(Math.PI * (1 - (spooked - now)) / .4) * (spooked - now > .6))) : 0, k = out.cell, l = Math.round(P.x - out.w / 2), t = Math.round(P.y - out.h), q = P.tv, sx = q < .5 ? .1 + .9 * ease(q * 2) : 1, sy = q < .5 ? .05 : .05 + .95 * ease(q * 2 - 1), wink = walk.page && !calm && now % 3.4 < .13;
      if (run || !out.was) out.paint({ halo, up: hop, b: P.b, feet: P.air ? [1, 1] : P.caught ? [0, 2] : P.kick ? [2, 0] : P.leg < 0 ? [2, 2] : P.leg ? [2, 1] : [1, 2], led: calm || now % 2 < 1, eyes: scared ? "wide" : P.eyes || (now < until.blink || wink ? "shut" : "open"), look: P.look, mouth: mouth(calm ? 1 : now, true, scared ? "wild" : typing() ? "talk" : ""), mask: P.mask ? Array.from({ length: W + 2 * GX }, (_, i) => Math.round((P.mask(l + i * k) + 1 - t) / k) * k * ratio()) : 0 });
      out.was = true; const [lean, length] = P.rope ? P.rope() : [0, 0]; out.cv.style.transformOrigin = P.rope ? `50% ${-length}px` : q < 1 ? "50% 60%" : "50% 100%"; out.cv.style.transform = P.rope ? `translate(${l}px,${Math.round(P.y)}px) rotate(${lean}rad)` : `translate(${l}px,${t}px)` + (q < 1 ? ` scale(${sx.toFixed(3)},${sy.toFixed(3)})` : P.s !== 1 || P.sx !== 1 || P.sy !== 1 ? ` scale(${(P.s * P.sx).toFixed(3)},${(P.s * P.sy).toFixed(3)})` : ""); if (gate) dock(); out.cv.style.filter = q < 1 ? "brightness(1.9)" : "";
      rope.hidden = !P.rope; if (P.rope) rope.style.cssText = `height:${Math.max(0, length + GY * k)}px;transform:translate(${Math.round(P.x) - 1}px,${Math.round(P.y - length)}px) rotate(${lean}rad)`; COVER.guest = P.z === null ? null : { z: P.z, boxes: [[l + (GX + 1) * k, t + GY * k, l + (GX + W - 1) * k, Math.min(t + out.h, P.mask ? P.mask(P.x) : 1e4)], ...(talk && talk.box ? [talk.box] : [])] };
    }
    if (walk || talk) { then = ms; turn = requestAnimationFrame(frame); }
  };
  out.cv.addEventListener("click", () => { if (talk) translate(); else spooked = secs() + 1; });

  return {
    LINES, WALKS, leave, roam, scout, sprite, mouth, script, size: [W + 2 * GX, H + GY], bless() { halo = true; home.redo(); }, get walking() { return walk ? walk.name || "back" : ""; }, get lock() { return !!(walk && walk.name === "title") || !!letter; },
    ready() { records = COVER.stations.map(s => write(s.v)); who.append(poke); who.removeAttribute("aria-hidden"); const s = $("#signal"); script("Tap Tremi five times", 99, s); s.hidden = false; },      // and the clue in the footer, for those who read Baudot
    start() { clock = COLS * STEP; who.prepend(home.cv); who.classList.add("live"); started = true; },
    shake(ms) { until.shake = secs() + ms / 1000; }, scare(now) { until.scare = now + 1.2; spooked = now + 1; },
    still(now) { if (living) { living = false; home.redo(); low = 0; foot = -1; glance = null; for (const k in until) until[k] = 0; } draw(now, false); },
    live(now) {
      const dt = Math.min(.2, now - before); living = true; clock += dt; before = now;
      if (now > next.blink) { until.blink = now + .13; next.blink = now + (Math.random() < .2 ? .3 : pick(2.4, 6)); }
      if (now > next.look) { glance = glance ? null : [Math.random() < .3 ? -2 : 2, Math.random() < .5 ? 1 : 0]; next.look = now + (glance ? pick(.7, 1.8) : pick(4, 9)); }   // now and then it looks at the block
      if (now > next.shift) { low = low ? 0 : 1; foot = low || Math.random() < .6 ? -1 : Math.random() * 2 | 0; next.shift = now + (foot >= 0 ? .28 : pick(.55, 1.1)); }
      draw(now, true);
    }
  };
})();
