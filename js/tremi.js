/* Tremi, the old terminal of the logo: how it is drawn, how it speaks and where it walks.
   js/cover.js gives it the clock of the scene, so the pause button stops it too. It walks between the block and the labels: it never covers a text or a button. */
window.TREMI = (() => {
  // What it says, by place. Only the letters go into the signs; the translation shows the whole sentence.
  const LINES = {
    home: ["P first. S later. Always.", "I don't crash. I yield.", "I speak Baudot. Look it up.", "Have you tried more damping?", "CFL under one, or I bite.", "It converged. Don't touch it.", "Five taps, one secret.", "Press T. I need air."],
    roof: ["I sway, therefore I am.", "One mode is enough for me.", "Nice view. Nice period."],
    ridge: ["I'm a hidden layer.", "You saw nothing.", "Free surface! At last."],
    title: ["Residual displacement.", "It was like that.", "Kerning is a force."],
    dizzy: ["Turn the block back. I get dizzy."]
  };
  const NAGS = { 3: "Stop it. Two more and I talk.", 4: "One more. I dare you." };                  // the fifth press in a row opens its story, js/origin.js
  // Its alphabet is ITA2, the Baudot code of the teleprinters: five bits per letter. A spike is a 1 and a flat line is a 0.
  const BAUDOT = { A: "11000", B: "10011", C: "01110", D: "10010", E: "10000", F: "10110", G: "01011", H: "00101", I: "01100", J: "11010", K: "11110", L: "01001", M: "00111", N: "00110", O: "00011", P: "01101", Q: "11101", R: "01010", S: "10100", T: "00001", U: "11100", V: "01111", W: "11001", X: "10111", Y: "10101", Z: "10001" };
  const FIRST = 15, EVERY = [65, 95];                                                           // seconds of moving cover before the first walk, and between one and the next

  const $ = s => document.querySelector(s), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, mix = (a, b, q) => a + (b - a) * q, pick = (a, b) => a + Math.random() * (b - a), ease = q => q * q * (3 - 2 * q);
  const INK = "#f6f1ea", DARK = "#160903", HOT = "#ff6a2a", OLD = "#8f3d18", FOOT = "#cdc4b9", GLOW = "#ffcf8a", W = 28, H = 24, GX = 3, GY = 6, COLS = 22, TOP = 5, STEP = .17, REST = 7;
  const hero = $("#top"), who = $("#tremi"), ratio = () => devicePixelRatio || 1, secs = () => performance.now() / 1000;

  // ---- drawing: 28 × 24 cells, with room around for the jumps ------------------------------------------------------------------
  const sprite = () => {
    const cv = document.createElement("canvas"), c = cv.getContext("2d"); let cell = 0, drawn = "";
    return {
      cv, get w() { return cv.width / ratio(); }, get h() { return cv.height / ratio(); }, get cell() { return cell / ratio(); }, redo() { drawn = ""; },
      size(k) { if (k === cell) return false; cell = k; cv.width = (W + 2 * GX) * k; cv.height = (H + GY) * k; cv.style.width = this.w + "px"; cv.style.height = this.h + "px"; drawn = ""; return true; },
      paint(o) {
        const key = JSON.stringify(o); if (key === drawn) return; drawn = key;
        const { up = 0, dx = 0, b = 0, feet = [2, 2], eyes = "open", look = [0, 0], mouth = [], led, mask, off, halo } = o, box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect((GX + dx + x) * cell, (GY - up + y) * cell, w * cell, h * cell); }, two = f => [8, 18].forEach(f);
        c.clearRect(0, 0, cv.width, cv.height);
        if (o.away) { [0, 1, 2, 1, 0].forEach((x, i) => box(3 + x, 17 + i, 1, 1, FOOT)); if (led) box(8, 17, 3, 5, HOT); return; }               // nobody home: the prompt stays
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
  const keys = !matchMedia("(hover: none)").matches, roomy = () => !calm && hero.clientWidth >= 1100 && hero.clientHeight >= 620, lineFor = place => { const all = LINES[place].filter(l => keys && roomy() || !l.startsWith("Press T")), k = said[place] = said[place] === undefined ? Math.random() * all.length | 0 : (said[place] + 1) % all.length; return all[k]; };
  const speak = (place, where, side, text = lineFor(place)) => { const n = text.replace(/[^a-z]/gi, "").length; plain.textContent = text; bubble.classList.remove("plain"); bubble.hidden = false; bubble.style.opacity = place === "home" ? 1 : 0; talk = { text, n, shown: calm ? n : 0, age: place === "home" ? 0 : -.6, left: 3.6, where, side, tell: !taught }; script(text, talk.shown); seat(); return talk; };
  const translate = () => { if (!talk || bubble.classList.contains("plain")) return; bubble.classList.add("plain"); talk.left = Math.max(talk.left, 2.5); taught = true; };
  const hush = () => { talk = null; bubble.hidden = true; who.parentElement.classList.remove("says"); };
  // The bubble takes the side of Tremi where it disturbs least: outside the window or over a text costs the most.
  const seat = () => {
    const o = hero.getBoundingClientRect(), [x, top, bottom] = talk.where(), bw = bubble.offsetWidth, bh = bubble.offsetHeight, half = talk.half || 28, mid = (top + bottom) / 2, at = { up: [x - bw / 2, top - bh - 12], left: [x - half - 14 - bw, mid - bh / 2], right: [x + half + 14, mid - bh / 2], low: [x - half + 2, bottom + 10] };
    if (!talk.sided) { const keep = ["nav", ".saying", ".corner", ".time", ".hint", ".spec", ".cue", ...(talk.home ? [] : [".who"])].map(s => $(s)).filter(Boolean).map(e => e.getBoundingClientRect()); const cost = ([l, t]) => { const r = l + bw, b = t + bh; let c = Math.max(0, 8 - l, r - hero.clientWidth + 8) * 50 + Math.max(0, 8 - t) * 50; for (const k of keep) c += Math.max(0, Math.min(r + 6, k.right - o.left) - Math.max(l - 6, k.left - o.left)) * Math.max(0, Math.min(b + 4, k.bottom - o.top) - Math.max(t - 4, k.top - o.top)); return c; }; talk.sided = talk.side.reduce((a, b) => cost(at[b]) < cost(at[a]) ? b : a); bubble.dataset.side = talk.sided; }
    const [l, t] = at[talk.sided], L = Math.round(Math.min(Math.max(8, l), hero.clientWidth - bw - 8)), T = Math.round(Math.max(6, t)); bubble.style.transform = `translate(${L}px,${T}px)`; bubble.style.setProperty("--tail", Math.round(Math.min(bw - 14, Math.max(8, x - L - 3))) + "px"); talk.box = [L, T, L + bw, T + bh];
  };
  const voice = dt => { // the labels have a moment to move away; then it types one letter at a time, waits, and goes
    talk.age += dt; bubble.style.opacity = talk.age < 0 ? 0 : 1; const n = Math.max(0, Math.min(talk.n, Math.floor(talk.age / .055))); if (n !== talk.shown && talk.shown < talk.n) { talk.shown = n; script(talk.text, n); }
    if (talk.shown >= talk.n) { talk.left -= dt; if (talk.tell && talk.left < 2.5) translate(); } seat(); if (talk.left <= 0) hush();
  };
  const typing = () => talk && talk.age >= 0 && talk.shown < talk.n;
  bubble.addEventListener("click", translate); bubble.addEventListener("pointerenter", ev => { if (ev.pointerType === "mouse") translate(); });

  // ---- at home ------------------------------------------------------------------------------------------------------------------
  const home = sprite(), until = { blink: 0, scare: 0, shake: 0, joy: 0 }, next = { blink: 2, look: 4, shift: 1.5 }; let before = 0, glance = null, low = 0, foot = -1, started = false, living = false, halo = false, taps = 0, tapped = 0;
  const fit = () => { const k = Math.max(1, Math.round(who.clientWidth / W * ratio())); home.size(k); const l = (who.clientWidth - home.w) / 2 + "px", t = who.clientHeight - home.h + "px"; if (home.cv.style.left !== l) home.cv.style.left = l; if (home.cv.style.top !== t) home.cv.style.top = t; };
  const draw = (now, run) => {
    fit(); const led = run && now % 2 < 1; if (walk) return home.paint({ away: 1, led });
    const mine = talk && talk.home, scared = now < until.scare, shaking = scared || now < until.shake, joy = now < until.joy, age = scared ? 1.2 - (until.scare - now) : joy ? .45 - (until.joy - 1 - now) : 9, up = age < .4 ? Math.round(5 * Math.sin(Math.PI * age / .4)) : 0;
    home.paint({ halo, up, dx: shaking && !up ? (Math.floor(now * 14) % 2 ? 1 : -1) : 0, b: run && !up ? low : 0, feet: [0, 1].map(i => up || foot === i ? 1 : 2), led, eyes: scared ? "wide" : joy ? "joy" : !run && !mine || now < until.blink ? "shut" : "open", look: mine ? [0, 0] : glance || follow(needle(run)), mouth: mouth(now, run, shaking ? "wild" : mine && typing() ? "talk" : "") });
  };
  // It can be pressed: it says something. Another press translates it. While it is out, a press calls it back.
  const poke = document.createElement("button"); poke.type = "button"; poke.className = "poke"; poke.setAttribute("aria-label", "Tremi, the terminal of the logo. Press to hear it"); if (keys) poke.title = "Press T to send Tremi for a walk";
  const spot = () => { const a = who.getBoundingClientRect(), o = hero.getBoundingClientRect(); return [a.left - o.left + a.width / 2, a.top - o.top, a.bottom - o.top]; };
  const answer = (place, text) => { speak(place, spot, ["low"], text); talk.home = true; talk.half = who.clientWidth / 2; talk.sided = ""; talk.age = COVER.run && !calm ? 0 : 99; bubble.style.opacity = 1; who.parentElement.classList.add("says"); seat(); aloud.textContent = "Tremi says: " + talk.text; wake(); };
  poke.addEventListener("click", () => {
    const now = secs(); taps = now - tapped < 2.5 ? taps + 1 : 1; tapped = now;
    if (walk) { taps = 0; if (!walk.back) walk = { go: comeBack(), back: true }; } else if (taps === 5) { taps = 0; hush(); window.ORIGIN && ORIGIN.open(poke); } else if (NAGS[taps]) { hush(); answer("home", NAGS[taps]); translate(); } else if (talk) translate(); else answer("home");
  });
  poke.addEventListener("pointerenter", () => { if (started && COVER.run && !walk) until.joy = secs() + 1.45; });

  // ---- outside: the body that walks ---------------------------------------------------------------------------------------------------
  // P is the point where it stands, in pixels of the cover. A walk is a list of movements; each one takes the seconds that have passed and returns when it is done.
  const out = sprite(), P = { x: 0, y: 0 }; let walk = null, wait = FIRST, letter = null, bag = [], spooked = 0; out.cv.id = "roam"; out.cv.setAttribute("aria-hidden", "true"); out.cv.hidden = true; $("#gl").after(out.cv);
  let relief = [], seenAt = -9; const sky = x => { const now = secs(); if (now - seenAt > .12) { seenAt = now; relief = COVER.skyline(0, 2, Math.ceil(hero.clientWidth / 2)); } return relief[Math.round(x / 2)] ?? 1e4; };   // the top of the relief, every two pixels
  const pause = function* (s) { for (let a = 0; a < s;) a += yield; };
  const leap = function* (goal, s, tall, above) { P.b = 1; yield* pause(.1); const x = P.x, y = P.y; P.hold = null; P.b = 0; P.air = true; for (let a = 0; a < s;) { const q = Math.min(1, a / s), g = goal(); P.x = mix(x, g[0], q); P.y = mix(y, g[1], q) - 4 * tall * q * (1 - q); P.look = [g[0] > x ? 2 : -2, q < .5 ? -1 : 1]; if (above && q > .45) { above(); above = null; } a += yield; } P.air = false; P.hold = goal; P.b = 1; P.look = [0, 0]; yield* pause(.1); P.b = 0; };
  const stroll = function* (path, s) { for (let a = 0; a < s;) { const q = a / s; P.hold = () => path(q); P.look = [path(Math.min(1, q + .02))[0] > path(q)[0] ? 2 : -2, 0]; P.leg = Math.floor(a * 7) % 2; a += yield; } P.hold = () => path(1); P.leg = -1; P.look = [0, 0]; };
  const tell = function* (place, side) { speak(place, () => [P.x, P.y - H * out.cell, P.y], side); while (talk) yield; };
  const corner = () => COVER.foot(.45, .5), into = function* () { yield* leap(corner, .75, 46); }, comeBack = function* () { hush(); mend(); P.eyes = ""; P.kick = false; P.leg = -1; const far = P.x > corner()[0] + 40; if (far) { yield* leap(corner, .6, 34, () => (P.mask = false, P.z = null)); } yield* leap(() => { const s = spot(); return [s[0], s[2]]; }, far ? .75 : .6, 30); };   // one bounce on the corner of the block, so that the arc passes under the menu

  // To the roof of the example building. It sways with the answer that the page computes for it.
  const building = function* () {
    const { place, W, D, foot, depth } = COVER, e0 = Math.min(W - .4, Math.max(.3, place.e - 1.35)), n0 = Math.min(D - .1, Math.max(.16, place.n - .42)), e1 = place.e - .32;
    if (e0 > 1.5) yield* into(); yield* leap(() => foot(e0, n0), .8, 46); P.z = depth(e0, n0) + .01; yield* stroll(q => foot(mix(e0, e1, q), n0), Math.abs(e1 - e0) * 1.5); P.look = [1, -1]; yield* pause(.35);
    P.z = null; yield* leap(() => { const r = COVER.roof(); return [r[0], r[1] + 2]; }, .45, 26); P.z = depth(place.e, place.n) + .02; yield* pause(.3); yield* tell("roof", ["up", "right", "left"]); yield* comeBack();
  };
  // Behind the relief. The mask cuts what the mountain hides, column by column.
  const ridge = function* () {
    const { W, D, foot } = COVER, a = pick(.35, .8), b = pick(2, 2.5), tall = H * out.cell, xa = foot(a, D)[0], xb = foot(b, D)[0]; let sink = tall;
    const stand = x => { const y = sky(x); return () => [x, y + sink]; }, rise = function* (to, s) { const from = sink; for (let k = 0; k < s;) { sink = mix(from, to, ease(k / s)); k += yield; } sink = to; };
    yield* into(); yield* leap(stand(xa), .6, 44, () => (P.mask = true)); P.z = -99; yield* pause(.35); yield* rise(tall * .62, .2); P.look = [-2, 0]; yield* pause(.45); P.look = [2, 0]; yield* pause(.45); yield* rise(tall + 6, .16); yield* pause(.25);
    P.hold = stand(xb); yield* pause(.1); yield* rise(tall * .62, .2); P.look = [-1, 1]; yield* pause(.5); yield* rise(tall * .12, .3); P.look = [0, 0]; yield* tell("ridge", ["left", "right", "up"]); yield* comeBack();
  };
  // Along the first line of the title. It loosens the last letter, pretends that nothing happened, and puts it back.
  const ground = () => { const b = $(".saying b"), line = b && b.firstChild; if (!line || line.nodeType !== 3) return null; const o = hero.getBoundingClientRect(), fs = parseFloat(getComputedStyle(b).fontSize), r = document.createRange(), cut = line.data.search(/[a-z?][^a-z]*$/i); return { b, line, fs, cut, chars: [...line.data].slice(0, cut + 1).map((c, i) => { r.setStart(line, i); r.setEnd(line, i + 1); const q = r.getBoundingClientRect(); return { l: q.left - o.left, r: q.right - o.left, t: q.top - o.top + fs * (/[A-Zbdfhiklt?]/.test(c) ? .275 : c === " " ? 9 : .455) }; }) }; };
  const clear = () => { const g = ground(), b = $(".who > div")?.getBoundingClientRect(), o = hero.getBoundingClientRect(); return g && g.cut > 3 && g.chars[0].t - H * out.cell - 4 > Math.max(b.bottom - o.top - 2, 0); };
  const title = function* () {
    while ($(".strip")) yield; const { line, fs, cut, chars } = ground(), end = chars[cut].l - 5 * out.cell, x0 = Math.min(end - 30, chars[0].l + 16), level = x => { const t = Math.min(...chars.slice(0, cut).filter(c => c.l < x + 9 * out.cell && c.r > x - 9 * out.cell).map(c => c.t)); return t > 1e3 ? chars[0].t : t; }; let y = level(x0);
    yield* leap(() => [x0, level(x0)], .55, 16); P.z = -99; yield* stroll(q => { const x = mix(x0, end, q); y += (level(x) - y) * .25; return [x, y]; }, cut * .12); P.hold = () => [end, level(end)]; P.look = [2, 1]; yield* pause(.45);
    const tail = line.splitText(cut), loose = document.createElement("i"); loose.className = "loose"; tail.replaceWith(loose); loose.append(tail); letter = { loose, tail };
    const push = a => (loose.style.transform = `translateX(${(.42 * a * fs).toFixed(1)}px) rotate(${(13 * a).toFixed(1)}deg)`);
    P.kick = true; yield* pause(.16); P.kick = false; for (let a = 0; a < .9;) { push(1 - Math.exp(-5 * a) * Math.cos(15 * a)); P.eyes = a < .6 ? "wide" : ""; a += yield; } push(1); P.eyes = ""; P.look = [0, 0]; yield* tell("title", ["right", "up"]);
    P.look = [2, 1]; for (let k = 3; k--;) { P.b = 1; for (let a = 0; a < .16;) { push((k + 1 - a / .16) / 3); a += yield; } push(k / 3); P.b = 0; yield* pause(.16); } mend(); P.eyes = "joy"; yield* pause(.4); P.eyes = ""; yield* comeBack();
  };
  const mend = () => { if (!letter) return; const b = letter.loose.parentNode; letter.loose.replaceWith(letter.tail); if (b) b.normalize(); letter = null; };

  const WALKS = { building: [building, () => COVER.seen(COVER.place.e, COVER.place.n)], ridge: [ridge, () => true], title: [title, clear] };
  const quiet = () => hero.clientWidth >= 1100 && hero.clientHeight >= 620 && COVER.turned < .05 && !document.body.matches(".open, .near, .below") && Math.abs(COVER.V.az - COVER.HOME.az) < .35 && Math.abs(COVER.V.el - COVER.HOME.el) < .22 && Math.abs(COVER.V.r - 1) < .15;
  const leave = name => { if (walk || calm || !started || !quiet()) return false; hush(); out.size(Math.max(1, Math.round(2 * ratio()))); const s = spot(); Object.assign(P, { x: s[0], y: s[2], b: 0, leg: -1, look: [0, 0], eyes: "", air: false, mask: false, kick: false, hold: null, z: null }); walk = { go: WALKS[name][0](), name }; out.cv.hidden = false; wake(); return true; };
  let last = ""; const stretch = () => { if (!bag.length) { bag = Object.keys(WALKS).sort(() => Math.random() - .5); if (bag[0] === last) bag.push(bag.shift()); } const k = bag.findIndex(n => WALKS[n][1]()); if (k < 0) { bag = []; return false; } return leave(last = bag.splice(k, 1)[0]); };
  addEventListener("keydown", ev => { // T sends it out, and T again calls it back
    if (ev.key.toLowerCase() !== "t" || ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat || !window.COVER || !COVER.seeing || !poke.isConnected || $("dialog[open]") || document.body.matches(".open, .below") || COVER.turned > .05) return;
    if (walk) { if (!walk.back) walk = { go: comeBack(), back: true }; return; } if (!roomy()) { hush(); return answer("home"); } if (!quiet()) { hush(); answer("dizzy"); return translate(); } if (!COVER.run) COVER.set(COVER.t, true); if (!stretch()) stretch();
  });
  const arrive = () => { walk = null; mend(); if (talk && !talk.home) hush(); out.cv.hidden = true; COVER.guest = null; home.redo(); wait = pick(...EVERY); until.blink = secs() + .2; };

  // ---- the movement outside, at the pace of the screen -------------------------------------------------------------------------------------
  let turn = 0, then = 0; const wake = () => { if (!turn) { then = performance.now(); turn = requestAnimationFrame(frame); } };
  const frame = ms => {
    const dt = Math.min(.05, Math.max(0, (ms - then) / 1000)), now = ms / 1000, run = COVER.run && COVER.seeing !== false; then = ms; turn = 0;
    if (walk && !quiet()) arrive();                                                             // the page moved on: it is home already
    if (walk && run) { if (walk.go.next(dt).done) arrive(); }
    if (talk && (talk.home || run)) voice(dt);
    if (walk) {
      if (P.hold && !P.air) [P.x, P.y] = P.hold(); const scared = now < spooked, hop = scared ? Math.max(0, Math.round(4 * Math.sin(Math.PI * (1 - (spooked - now)) / .4) * (spooked - now > .6))) : 0, k = out.cell, l = Math.round(P.x - out.w / 2), t = Math.round(P.y - out.h);
      if (run || !out.was) out.paint({ halo, up: hop, b: P.b, feet: P.air ? [1, 1] : P.kick ? [2, 0] : P.leg < 0 ? [2, 2] : P.leg ? [2, 1] : [1, 2], led: now % 2 < 1, eyes: scared ? "wide" : P.eyes || (now < until.blink ? "shut" : "open"), look: P.look, mouth: mouth(now, true, scared ? "wild" : typing() ? "talk" : ""), mask: P.mask ? Array.from({ length: W + 2 * GX }, (_, i) => Math.round((sky(l + i * k) + 1 - t) / k) * k * ratio()) : 0 });
      out.was = true; out.cv.style.transform = `translate(${l}px,${t}px)`; COVER.guest = P.z === null ? null : { z: P.z, boxes: [[l + (GX + 1) * k, t + GY * k, l + (GX + W - 1) * k, Math.min(t + out.h, P.mask ? sky(P.x) : 1e4)], ...(talk && talk.box ? [talk.box] : [])] };
    }
    if (walk || talk) { then = ms; turn = requestAnimationFrame(frame); }
  };
  out.cv.addEventListener("click", () => { if (talk) translate(); else spooked = secs() + 1; });

  return {
    LINES, WALKS, leave, sprite, mouth, script, size: [W + 2 * GX, H + GY], bless() { halo = true; home.redo(); }, get walking() { return walk ? walk.name || "back" : ""; }, get lock() { return !!(walk && walk.name === "title") || !!letter; },
    ready() { who.append(poke); who.removeAttribute("aria-hidden"); const s = $("#signal"); script("Tap Tremi five times", 99, s); s.hidden = false; },      // and the clue in the footer, for those who read Baudot
    start() { records = COVER.stations.map(s => write(s.v)); clock = COLS * STEP; who.prepend(home.cv); who.classList.add("live"); started = true; },
    shake(ms) { until.shake = secs() + ms / 1000; }, scare(now) { until.scare = now + 1.2; spooked = now + 1; },
    still(now) { if (living) { living = false; home.redo(); low = 0; foot = -1; glance = null; for (const k in until) until[k] = 0; } draw(now, false); },
    live(now) {
      const dt = Math.min(.2, now - before); living = true; clock += dt; before = now;
      if (now > next.blink) { until.blink = now + .13; next.blink = now + (Math.random() < .2 ? .3 : pick(2.4, 6)); }
      if (now > next.look) { glance = glance ? null : [Math.random() < .3 ? -2 : 2, Math.random() < .5 ? 1 : 0]; next.look = now + (glance ? pick(.7, 1.8) : pick(4, 9)); }   // now and then it looks at the block
      if (now > next.shift) { low = low ? 0 : 1; foot = low || Math.random() < .6 ? -1 : Math.random() * 2 | 0; next.shift = now + (foot >= 0 ? .28 : pick(.55, 1.1)); }
      if (!walk && !talk && quiet() && (wait -= dt) <= 0 && !stretch()) wait = 10;
      draw(now, true);
    }
  };
})();
