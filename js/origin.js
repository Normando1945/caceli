/* The secret of the page: a short film about how Tremi was born. It opens with five presses in a row on Tremi; the clues are in what Tremi says and in the
   signs of the footer. The sets are in js/set.js. Every frame is a function of the time, so ORIGIN.seek(t) shows any moment of the film.
   The text lives here and not in index.html, so that the search engines do not show it out of context. */
window.ORIGIN = (() => {
  // The whole story, for the readers of the screen and for those who prefer no motion.
  const STORY = [
    ["1974", "Hi. I'm Tremi. I was made to print payrolls. I wanted to die. Nobody had written that function."],
    ["1989", "They replaced me with a computer that had colors. I went to the basement, next to the fax. The fax did not make it."],
    ["2009", "I held a door open. Best impact factor of my career."],
    ["2025", "An engineer needed a screen for an earthquake simulation. The budget said: me. He left me running all night."],
    ["03:14:15", "My last capacitor died. I saw a light at the end of the tunnel. It was my own power LED."],
    ["03:14:16", "The P wave arrived. It tickled."],
    ["03:14:19", "The S wave arrived. I had a pulse. It was Mw 5.0."],
    ["2026", "He tried to turn me off eleven times. He calls it debugging. I call it childhood."],
    ["2027", "Reviewer 2 recommends that I die again, with minor revisions."],
    [">", "exit"], ["", "exit: permission denied"]
  ];
  const INK = "#f6f1ea", DARK = "#160903", NIGHT = "#060505", HOT = "#ff6a2a", DEEP = "#7a2c0c", SOFT = "#b9ada0";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, mix = (a, b, q) => a + (b - a) * q, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = q => { q = clamp(q); return q * q * (3 - 2 * q); }, part = (a, x, y) => ease((a - x) / (y - x));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  let box = null, view, c, skip, again, back = null, was = false, turn = 0, then = 0, t = 0, run = true, blessed = false, real = false, W = 0, H = 0, R = 1, rec = [0], actor;

  // ---- type: the letters of Departure Mono, one pixel each, stretched to fill a box ---------------------------------------------------------------
  // Each pixel is drawn wider than it is, so the big letters are heavy. G columns make one pixel.
  const FONT = '"Departure Mono"', G = 5, FAT = 7, kept = {}, glyph = (text, col) => kept[col + text] ||= (() => {
    const a = el("canvas"), g = a.getContext("2d", { willReadFrequently: true }); const Z = 8; g.font = 11 * Z + "px " + FONT; const n = Math.ceil(g.measureText(text).width / Z) + 4; a.width = n * Z; a.height = 20 * Z; g.font = 11 * Z + "px " + FONT; g.fillText(text, 2 * Z, 14 * Z);
    const d = g.getImageData(0, 0, a.width, a.height).data, on = (x, y) => d[((y * Z + Z / 2) * a.width + x * Z + Z / 2) * 4 + 3] > 127; let x0 = n, x1 = 0, y0 = 20, y1 = 0; for (let y = 0; y < 20; y++) for (let x = 0; x < n; x++) if (on(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const o = el("canvas"), k = o.getContext("2d"); o.width = Math.max(1, x1 - x0) * G + FAT; o.height = Math.max(1, y1 - y0 + 1); k.fillStyle = col; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (on(x, y)) k.fillRect((x - x0) * G, y - y0, FAT, 1); return o;
  })();
  const shake = k => rec[Math.abs(Math.floor(k)) % rec.length];                               // the record of the page moves everything that trembles
  // fx: "P" packs and spreads the columns, as a pressure wave does; "S" moves them up and down. tear shifts the rows, as a broken channel does.
  const put = (text, col, [x, y, w, h], { fx = "", a = 0, size = 1, tear = 0 } = {}) => {
    const g = glyph(text, col), cw = w / g.width, rh = h / g.height;
    if (fx === "P") { const X = i => x + i * cw + Math.sin(i / G * .2 - a * 7) * cw * G * 1.6 * size; for (let i = 0; i < g.width; i++) { const l = X(i), r = X(i + 1); c.drawImage(g, i, 0, 1, g.height, l, y, Math.max(.5, r - l + .6), h); } }
    else if (fx === "S") for (let i = 0; i < g.width; i++) c.drawImage(g, i, 0, 1, g.height, x + i * cw, y + Math.sin(i / G * .17 - a * 6) * rh * .9 * size, cw + .6, h);
    else if (tear > .01) for (let j = 0; j < g.height; j++) c.drawImage(g, 0, j, g.width, 1, x + shake(j * 9 + a * 260) * tear * w * .22, y + j * rh, w, rh + .6);
    else c.drawImage(g, x, y, w, h);
  };
  // Lines that fill a box: [text, color, weight, second at which it comes in, effect].
  const stack = (lines, [x, y, w, h], a, mid) => {
    const sum = lines.reduce((s, l) => s + l[2], 0), gap = Math.min(h * .05, 26), space = gap * (lines.length - 1), rows = lines.map(l => { const g = glyph(l[0], l[1]), form = g.width / G / g.height, high = Math.min((h - space) * l[2] / sum, w / form * 3.1), wide = Math.min(w, high * 1.25 * form); return [l, wide, high]; }); let Y = y + (h - rows.reduce((s, r) => s + r[2], 0) - space) / 2;
    for (const [[text, col, , at = 0, fx], wide, high] of rows) {
      if (a >= at) { const u = clamp((a - at) / .17), s = 1 + .3 * (1 - ease(u)), X = mid ? x + (w - wide) / 2 : x; put(text, col, [X - wide * (s - 1) * (mid ? .5 : .1), Y - high * (s - 1) / 2, wide * s, high * s], { a: fx ? a - at : a, fx, tear: fx ? 0 : 1 - u, size: fx ? clamp((a - at) * 1.4) : 1 }); }
      Y += high + gap;
    }
  };
  const say = (text, size, x, y, col, side = "left") => { c.font = `${size}px ${FONT}`; c.textAlign = side; c.fillStyle = col; c.fillText(text, Math.round(x), Math.round(y)); };
  const fill = col => { c.fillStyle = col; c.fillRect(0, 0, W, H); }, tall = () => H > W * 1.05, edge = () => Math.max(20, Math.min(W, H) * .07), fine = () => W < 760 ? 13 : W > 1500 ? 22 : 16.5, room = (low = 0) => { const e = edge(), v = tall(); return [e, e * (v ? 2.6 : 1.1), W - 2 * e, H - e * (v ? 5.2 : 2.2) - 64 - low]; };
  const stamp = (text, col = HOT) => say(text, fine() * 1.15, edge(), edge() * (tall() ? 2.2 : 1) + 6, col);
  const small = [el("canvas"), el("canvas"), el("canvas")], bloom = (k = .5) => { // what is bright spreads
    [[small[0], view, 9], [small[1], small[0], 30]].forEach(([cv, from, n]) => { const w = Math.ceil(W / n), h = Math.ceil(H / n); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const g = cv.getContext("2d"); g.globalCompositeOperation = "copy"; g.drawImage(from, 0, 0, w, h); });
    c.save(); c.globalCompositeOperation = "lighten"; c.imageSmoothingEnabled = true; c.globalAlpha = Math.min(1, k * .9); c.drawImage(small[0], 0, 0, W, H); c.globalAlpha = Math.min(1, k * .8); c.drawImage(small[1], 0, 0, W, H); c.restore();
  };
  const tremi = (x, y, w, o) => { const [gw, gh] = TREMI.size, k = w / 28; actor.size(8); actor.paint(o); c.drawImage(actor.cv, x - gw * k / 2, y - gh * k, gw * k, gh * k); };
  const trace = (x0, x1, y, high, q, col, width = 3) => { c.strokeStyle = col; c.lineWidth = width; c.lineJoin = "round"; c.beginPath(); const n = Math.max(2, Math.floor((rec.length - 1) * clamp(q))); for (let i = 0; i < n; i++) c[i ? "lineTo" : "moveTo"](mix(x0, x1, i / (rec.length - 1)), y - rec[i] * high); c.stroke(); };
  // One frame of a set, in big pixels. Without WebGL, Tremi alone.
  const play = (name, a, q, glow = .3) => {
    if (real) { const P = W > 1500 ? 2.5 : 2; c.drawImage(SETS.draw(name, a, q, Math.ceil(W / P), Math.ceil(H / P)), 0, 0, W, H); return bloom(glow); }
    fill(DARK); tremi(W / 2, H * .68, Math.min(W, H) * .5, { halo: name === "end", eyes: name === "dead" || name === "led" ? "dead" : "open", mouth: TREMI.mouth(a, true, "talk"), led: true });
  };

  // ---- the shots that are more than type ----------------------------------------------------------------------------------------------------------
  const chart = a => {
    fill(INK); const e = edge(), s = fine(), v = tall(), x = v ? e : W * .56, w = W - e - x, y = H - e - 104, h = v ? H * .3 : H * .55, bar = w / 3; stack([["BEST", DEEP, 1], ["IMPACT", HOT, 1, .15], ["FACTOR", HOT, 1, .3], ["OF MY CAREER", DEEP, .7, .5]], v ? [e, e * 2.6, W - 2 * e, H * .3] : [e, e * 1.1, W * .44, H - 2.4 * e - 90], a);
    [["Payrolls", 0], ["Basement", 0], ["Door", 1]].forEach(([name, k], i) => { const u = k * part(a, .75, 1.8), b = Math.max(4, h * u); c.fillStyle = k ? HOT : SOFT; c.fillRect(x + i * bar, y - b, bar * .82, b); say(name, s * .9, x + i * bar, y + s * 1.5, DEEP); say(u.toFixed(1), s * (k ? 1.8 : 1.1), x + i * bar, y - b - s * .6, k ? HOT : DEEP); }); say("Source: me. Not peer reviewed.", s * .8, x, y + s * 3, DEEP);
  };
  const budget = a => {
    fill(NIGHT); const n = Math.round(4999 * (1 - part(a, .25, 1.5))), e = room(), h = e[3], v = tall(); say("Budget", fine() * 1.2, e[0], e[1] + fine(), SOFT); stack([["$" + n, n ? INK : HOT, 1]], [e[0], e[1] + h * .1, e[2], h * (v ? .3 : .46)], 9);
    stack(v ? [["THE BUDGET", INK, .7, 1.8], ["SAID: ME", HOT, 1, 2.1]] : [["THE BUDGET SAID: ME", INK, 1, 1.8]], [e[0], e[1] + h * (v ? .48 : .64), e[2], h * (v ? .5 : .36)], a); bloom(.8);
  };
  const tunnel = a => {
    fill(NIGHT); const x = W / 2, y = H * .46, far = Math.hypot(W, H) * .62, go = a * .55 + a * a * .12;
    for (let i = 15; i >= 0; i--) { const u = (i - go * 4 % 1) / 15; if (u <= 0) continue; const r = far * .05 / Math.max(.045, u), k = clamp(1 - u * .95), tone = (p, q) => Math.round(mix(p, q, k * .8)); c.save(); c.translate(x, y); c.rotate(.05 * Math.sin(u * 7 + a * 1.4)); c.lineWidth = Math.max(2, r * .09); c.strokeStyle = `rgba(${tone(40, 255)},${tone(18, 106)},${tone(8, 42)},${.25 + .75 * k})`; c.strokeRect(-r * 1.25, -r * .86, r * 2.5, r * 1.72); c.restore(); }
    const r = 5 + 100 * part(a, 0, 3.5) ** 2; c.fillStyle = HOT; c.fillRect(x - r, y - r * .5, 2 * r, r); bloom(1.1); stamp("03:14:15");
  };
  const eleven = a => { // the screen goes off and on slowly: no flashes
    const n = Math.max(1, REEL.ELEVEN.filter(s => s * REEL.STEP <= a + .01).length), v = tall(), e = room(70), off = a < 3 && a % 1 < .5; fill(NIGHT); stack([["x" + n, HOT, 1]], v ? [e[0], e[1], e[2], e[3] * .45] : [e[0], e[1], e[2] * .56, e[3]], 9);
    tremi(v ? W / 2 : W * .78, v ? e[1] + e[3] * .97 : H * .62, Math.min(W * (v ? .5 : .26), H * .4), { off, eyes: a > 3 ? "joy" : "shut", mouth: TREMI.mouth(a, true, a > 3 ? "talk" : ""), led: !off }); bloom(.7);
  };
  const halves = a => {
    const v = tall(), e = edge(), cut = part(a, 1.2, 1.5); fill(INK); stack([["HE CALLS IT", DEEP, .5], ["DEBUGGING", HOT, 1, .25]], v ? [e, e * 2.4, W - 2 * e, H * .36 - e] : [e, e, W / 2 - 1.7 * e, H - 2 * e - 64], a); if (cut <= 0) return;
    c.save(); c.beginPath(); if (v) c.rect(0, H - H * .5 * cut, W, H); else c.rect(W - W / 2 * cut, 0, W, H); c.clip(); fill(HOT); stack([["I CALL IT", INK, .5, 1.3], ["CHILDHOOD", DARK, 1, 1.5]], v ? [e, H * .5 + e * .6, W - 2 * e, H * .42 - e - 40] : [W / 2 + .7 * e, e, W / 2 - 1.7 * e, H - 2 * e - 64], a); c.restore();
  };
  const review = a => {
    fill(INK); stack(tall() ? [["REVIEWER 2", HOT, 1], ["RECOMMENDS", DEEP, .8, .25], ["THAT I DIE", DEEP, .8, .8], ["AGAIN", DEEP, 1.3, 1.1]] : [["REVIEWER 2", HOT, 1.3], ["RECOMMENDS THAT", DEEP, .8, .3], ["I DIE AGAIN", DEEP, 1.3, .8]], room(), a); if (a < 1.8) return;
    const s = ease((a - 1.8) / .16), w = Math.min(W * .8, H * 1.1) * (1.7 - .7 * s), h = w * .2; c.save(); c.translate(W * .5, H * .5); c.rotate(-.13); c.globalAlpha = s; c.fillStyle = DARK; c.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20); c.strokeStyle = HOT; c.lineWidth = 6; c.strokeRect(-w / 2, -h / 2, w, h); c.drawImage(glyph("MINOR REVISIONS", INK), -w * .45, -h * .28, w * .9, h * .56); c.restore();
  };
  const title = a => { // over the water
    fill(NIGHT); const v = tall(), line = H * (v ? .58 : .66), w = Math.min(W - 2 * edge(), H * 1.6), h = Math.min(line * (v ? .26 : .48), w * .5), x = (W - w) / 2, top = line - h - 14, u = ease(a / .5), s = 1 + .12 * (1 - u), deep = H - line;
    c.save(); c.globalAlpha = u; c.fillStyle = "#170a05"; c.fillRect(0, line, W, deep); put("TREMI", HOT, [x - w * (s - 1) / 2, top - h * (s - 1), w * s, h * s], { tear: 1 - clamp(a / .3), a }); tremi(W / 2, top - 14, Math.min(W * .3, H * .2), { halo: true, eyes: a % 4 > 3.85 ? "shut" : "joy", mouth: TREMI.mouth(a, true, a % 6 < 1.5 ? "talk" : ""), led: a % 2 < 1 }); c.restore();
    const pool = small[2], g = pool.getContext("2d"), pw = Math.ceil(W / 2), ph = Math.ceil(line / 2); if (pool.width !== pw || pool.height !== ph) { pool.width = pw; pool.height = ph; } g.globalCompositeOperation = "copy"; g.drawImage(view, 0, 0, view.width, line * R, 0, 0, pw, ph);              // what the water reflects
    c.save(); for (let y = 0; y < deep; y += 4) { const z = y / deep, src = line - 6 - y * 1.25; if (src < 0) break; const dx = (Math.sin(y * .09 - a * 2.6) + .6 * Math.sin(y * .031 + a * 1.7) + 2.5 * Math.exp(-(((z - a * .35 % 1.6) / .05) ** 2))) * (2 + 20 * z); c.globalAlpha = .62 * (1 - z) ** 1.3; c.drawImage(pool, 0, src / 2, pw, 2, dx, line + y, W, 4); } c.restore();
    c.fillStyle = "#ff6a2a55"; c.fillRect(0, line - 1, W, 2); bloom(.85); if (a > .9) say("still running", fine() * 1.1, W / 2, line + Math.min(64, deep * .25), INK, "center");
  };

  // ---- the film: seconds, light or dark, what is drawn, and the words of Tremi under the image --------------------------------------------------------
  const card = (col, wide, high, low = 0, mid = 0, more) => a => { fill(col); stack(tall() ? high : wide, room(low), a, mid); if (more) more(a); };
  const FILM = [
    [1.8, 0, a => { fill(NIGHT); say("> play birth.log".slice(0, Math.floor(a * 17)) + (a % .5 < .3 ? "_" : ""), fine() * 1.5, edge(), H / 2, INK); }],
    [6, 0, (a, q) => play("doors", a, q), [[2.3, 3.8, "Hi. I'm Tremi."], [4, 6, "I was made to print payrolls."]]],
    [1.8, 1, card(HOT, [["I WANTED", INK, 1], ["TO DIE", DARK, 1.7, .6]], [["I WANTED", INK, 1], ["TO DIE", DARK, 1.7, .6]])],
    [3, 1, card(INK, [["NOBODY HAD WRITTEN", DEEP, 1], ["THAT FUNCTION", HOT, 1.5, .6]], [["NOBODY", DEEP, 1], ["HAD WRITTEN", DEEP, .8, .2], ["THAT", HOT, 1, .6], ["FUNCTION", HOT, 1, .7]], 90, 0, a => { const s = fine() * 1.1, e = edge(), y = H - e - 80; if (a > 1.2) say(">>> tremi.die()", s, e, y, DEEP); if (a > 1.8) say("NotImplementedError", s, e, y + s * 1.5, HOT); })],
    [1.2, 0, a => { fill(NIGHT); stack([["1989", HOT, 1]], room(), a, 1); bloom(.9); }],
    [7.8, 0, (a, q) => play("basement", a, q), [[.6, 3.3, "They replaced me with a computer that had colors."], [3.5, 6, "I went to the basement, next to the fax."], [6.6, 7.8, "Fax?"]]],
    [2.4, 1, card(HOT, [["THE FAX", INK, 1], ["DID NOT MAKE IT", DARK, 1.15, .6]], [["THE FAX", INK, 1], ["DID NOT", DARK, 1, .6], ["MAKE IT", DARK, 1, .7]], 60, 0, a => { const y = H - edge() - 62, x = W * clamp(a / 2.2); c.fillStyle = DARK; c.fillRect(0, y, x, 4); c.fillRect(x - 5, y - 4, 12, 12); })],
    [1.2, 1, card(INK, [["2009", HOT, 1]], [["2009", HOT, 1]], 0, 1)],
    [3.6, 0, (a, q) => play("door", a, q, .12), [[.5, 3.6, "I held a door open."]]],
    [3.6, 1, chart],
    [2.4, 1, card(HOT, [["AN ENGINEER NEEDED", INK, 1], ["A SCREEN", DARK, 1.8, .6]], [["AN ENGINEER", INK, 1], ["NEEDED", INK, .8, .2], ["A SCREEN", DARK, 1.5, .7]], 50, 0, a => a > 1 && say("for an earthquake simulation", fine(), edge(), H - edge() - 60, DARK))],
    [3, 0, budget],
    [4.2, 0, (a, q) => play("desk", a, q), [[.5, 4.2, "He left me running all night."]]],
    [3, 0, (a, q) => { play("dead", a, q); if (a < .1) fill(NIGHT); stamp("03:14:15"); }, [[.9, 3, "My last capacitor died."]]],
    [3, 0, tunnel, [[.4, 3, "I saw a light at the end of the tunnel."]]],
    [2.4, 0, (a, q) => play("led", a, q, .6), [[.3, 2.4, "It was my own power LED."]]],
    [2.4, 1, a => { fill(HOT); { const r = room(20), d = fine() * 1.6; stack([["P WAVE", DARK, 1, .15, "P"]], [r[0] + W * .025, r[1] + d, r[2] - W * .05, r[3] - d], a, 1); } stamp("03:14:16", DARK); }, [[1.1, 2.4, "It tickled."]]],
    [4.8, 0, (a, q) => { play("waves", a, q); stamp("03:14:19"); }, [[.3, 2, "The S wave arrived."]]],
    [2.4, 0, a => { fill(NIGHT); trace(0, W, H * .5, H * .3, a / 1.5, DEEP, 5); stack(tall() ? [["I HAD", INK, 1, .2], ["A PULSE", HOT, 1, .7]] : [["I HAD A PULSE", HOT, 1, .3]], room(), a, 1); bloom(.9); }],
    [2.4, 1, card(INK, [["IT WAS", DEEP, .7], ["Mw 5.0", HOT, 1.7, .6, "S"]], [["IT WAS", DEEP, .7], ["Mw 5.0", HOT, 1.7, .6, "S"]], 0, 1)],
    [3.6, 0, eleven, [[.3, 3.6, "He tried to turn me off eleven times."]]],
    [3, 1, halves],
    [3.6, 1, review],
    [4.2, 0, (a, q) => { play("end", a, q); const s = fine() * (tall() ? 1.5 : 2.2), x = edge(), y = edge() * (tall() ? 3 : 1.6); say("> exit".slice(0, Math.floor(a * 9)) + (a < 1.3 && a % .5 < .3 ? "_" : ""), s, x, y, INK); if (a > 1.8) say("exit: permission denied", s, x, y + s * 1.6, HOT); }],
    [1e9, 0, title]
  ];
  const START = []; let long = 0; FILM.forEach(s => { START.push(long); if (s[0] < 1e8) long += s[0]; });
  const where = () => { let i = FILM.length - 1; while (i && t < START[i]) i--; return i; };

  // ---- the projector -------------------------------------------------------------------------------------------------------------------------
  const words = (list, a) => { // the words of Tremi, typed fast, in as many rows as they need
    const now = list && list.find(s => a >= s[0] && a < s[1]); if (!now) return; const s = fine() * 1.18, rows = [[]], limit = Math.min(W - 2 * edge(), 900); let left = Math.floor((a - now[0]) * 46); c.font = `${s}px ${FONT}`; c.textAlign = "left";
    for (const w of now[2].split(" ")) { if (c.measureText([...rows[rows.length - 1], w].join(" ")).width > limit) rows.push([]); rows[rows.length - 1].push(w); }
    rows.forEach((r, i) => { const full = r.join(" "), text = full.slice(0, Math.max(0, left)); left -= full.length; if (!text) return; const x = Math.round((W - c.measureText(full).width) / 2), y = Math.round(H - 88 - (rows.length - 1 - i) * s * 1.45), pad = s * .35; c.fillStyle = NIGHT; c.fillRect(x - pad, y - s * .92, c.measureText(text).width + 2 * pad, s * 1.36); c.fillStyle = INK; c.fillText(text, x, y); });
  };
  const paint = () => {
    const w = box.clientWidth, h = box.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (w !== W || h !== H || r !== R) { W = w; H = h; R = r; view.width = Math.round(W * R); view.height = Math.round(H * R); } c.setTransform(R, 0, 0, R, 0, 0); c.imageSmoothingEnabled = false; c.textAlign = "left"; c.globalAlpha = 1;
    const i = where(), [len, light, draw, subs] = FILM[i], a = t - START[i], last = i === FILM.length - 1; draw(a, clamp(a / len));
    if (a < .13 && i) for (let k = 0; k < 16; k++) { const y = Math.floor(k * view.height / 16), d = Math.ceil(view.height / 16); c.drawImage(view, 0, y, view.width, d, shake(k * 23 + i * 7) * W * .09 * (1 - a / .13), y / R, W, d / R); }   // every cut is a broken channel
    words(subs, a); const e = edge(), x1 = W - e - skip.parentElement.offsetWidth - 21, y = H - 34; if (!last && x1 - e > 90) { trace(e, x1, y, 9, 1, light ? "#16090333" : "#f6f1ea3a", 1.5); trace(e, x1, y, 9, t / long, light ? DARK : HOT, 2); } if (!run && !last) say("PAUSED", fine(), e, y - 24, light ? DARK : INK);
    box.classList.toggle("bright", !!light); if (last === box.classList.contains("over")) return; box.classList.toggle("over", last); skip.textContent = last ? "Back to the page" : "Skip"; skip.classList.toggle("hot", last); again.hidden = !last; if (last && !blessed) { blessed = true; TREMI.bless(); }
  };
  const frame = ms => { if (!box.open) { turn = 0; return; } const dt = Math.min(.05, Math.max(0, (ms - then) / 1000)); then = ms; if (run && !document.hidden) t = REEL.tick(t, dt); else REEL.hold(); paint(); turn = requestAnimationFrame(frame); };
  const jump = d => { t = START[clamp(where() + d, 0, FILM.length - 1)] + 1e-4; run = true; };

  const build = () => {
    box = el("dialog", "origin"); box.id = "origin"; box.setAttribute("aria-label", "How Tremi was born, a short film"); const plain = el("div", calm ? "log" : "aloud"), shut = el("button", "x", "×"), bar = el("div", "bar"); skip = el("button", "btn", "Skip"); again = el("button", "btn", "Watch again"); skip.type = again.type = shut.type = "button"; shut.setAttribute("aria-label", "Close"); again.hidden = true; bar.append(again, skip); if (!calm) bar.prepend(REEL.button()); actor = TREMI.sprite();
    STORY.forEach(([d, text]) => { const p = el("p", d === ">" ? "cmd" : d ? "" : "deny"); if (d) p.append(el("b", "", d), " "); p.append(el("span", "", text)); plain.append(p); });
    shut.addEventListener("click", () => box.close()); skip.addEventListener("click", () => { if (calm || where() === FILM.length - 1) box.close(); else jump(FILM.length); }); again.addEventListener("click", () => { t = 0; run = true; skip.focus({ preventScroll: true }); });
    if (calm) { const side = el("div", "play"), wrap = el("div", "reel2"); plain.prepend(el("p", "cmd", "> cat birth.log")); skip.textContent = "Back to the page"; skip.classList.add("hot"); plain.append(skip); actor.size(8); actor.paint({ halo: true, eyes: "joy", mouth: TREMI.mouth(1, true, "talk"), led: true }); actor.cv.setAttribute("aria-hidden", "true"); side.append(actor.cv); wrap.append(side, plain); box.append(wrap, shut); }
    else {
      view = el("canvas", "film"); view.setAttribute("aria-hidden", "true"); c = view.getContext("2d"); box.append(plain, view, bar, shut); view.addEventListener("click", () => { if (where() < FILM.length - 1) jump(1); });      // a press goes to the next shot
      box.addEventListener("keydown", ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey) return; if (ev.key === "ArrowRight") jump(1); else if (ev.key === "ArrowLeft") jump(-1); else if (ev.key === " " && !ev.target.closest("button")) run = !run; else return; ev.preventDefault(); });
    }
    box.addEventListener("close", () => { cancelAnimationFrame(turn); turn = 0; if (real) { real = false; SETS.close(); } COVER.sleep(false); if (was) COVER.set(COVER.t, true); if (!calm) { REEL.stop(); MUSIC.film(false); } if (back) back.focus({ preventScroll: true }); }); document.body.append(box);
  };
  const open = async from => {
    if (!box) build(); back = from; was = COVER.run; if (was) COVER.set(COVER.t, false); rec = COVER.stations[0].v; t = 0; run = true; W = 0; blessed = false; box.showModal(); box.scrollTop = 0; if (calm) { TREMI.bless(); return skip.focus({ preventScroll: true }); }
    box.tabIndex = -1; box.focus({ preventScroll: true }); COVER.sleep(true); MUSIC.film(true); REEL.open(); real = !!window.SETS && SETS.open(); then = performance.now(); turn = requestAnimationFrame(frame);
    if (real) for (const n of SETS.names) { await new Promise(r => setTimeout(r, 30)); if (!real) return; SETS.warm(n); }                                       // the sets get ready behind the first words
  };
  return { STORY, open, seek(s, go = false) { t = s; run = go; }, get t() { return t; }, get run() { return run; }, get cuts() { return [...START, long]; } };
})();
