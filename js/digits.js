/* The patches of numbers on the black of the page. They are not random: each one is a piece of the ground of Quito, each number is the upward velocity
   of one point, in cm/s, and the earthquake of the cover passes through them. Orange is ground that moves up and white is ground that moves down.
   A patch only takes an empty place, behind everything else, and it leaves when its wave has passed. On the cover they share the clock of the block. */
(() => {
  const $ = s => document.querySelector(s), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, hero = $("#top"), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const CW = 42, RH = 22, KM = .24, RATE = .42, LONG = 4.6, STILL = 3.1;                        // size of a number [px], distance between points [km], speed of the quake, seconds of it that a patch shows, and the instant of a still one
  const layer = document.createElement("div"), sky = document.createElement("div"); layer.id = "digits"; sky.id = "digits-sky"; for (const d of [layer, sky]) d.setAttribute("aria-hidden", "true");
  let live = [], wait = calm ? .2 : 3, moved = 0, lastPlace = [-999, -999];

  // what is already taken in the window: each line of text, also the one that has not come in yet, each image and each control
  const taken = cover => {
    const cut = hero.matches(".cut"), list = [], add = (q, m) => q.width > 1 && q.height > 1 && q.bottom > 0 && q.top < innerHeight && list.push([q.left - m, q.top - m, q.right + m, q.bottom + m]), r = document.createRange();
    for (const part of cover ? [hero] : document.querySelectorAll("main > section, footer")) {
      const q = part.getBoundingClientRect(); if (q.bottom < 0 || q.top > innerHeight) continue; const t = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
      for (let n; n = t.nextNode();) { const e = n.parentElement; if (!n.data.trim() || e.closest(cut ? "script, .talk, .aloud, #head, #load" : "script, .talk, .aloud, #acts, #load") || e.checkVisibility && !e.checkVisibility()) continue; r.selectNodeContents(n); for (const b of r.getClientRects()) add(b, innerWidth < 760 ? 12 : 24); }
      for (const e of part.querySelectorAll("img:not(.poster), svg, canvas:not(#gl, #ov, #roam, #digits-sky canvas), iframe, button, .card, .profiles a, .time")) if ((cut || !e.closest("#acts")) && (!e.checkVisibility || e.checkVisibility())) add(e.getBoundingClientRect(), innerWidth < 760 ? 12 : 18);
    }
    for (const e of document.querySelectorAll("nav, #up, #tune, #side.open")) add(e.getBoundingClientRect(), 14); return list;
  };
  // the empty rectangles of the window, in squares of 20 px: from each free square, the widest one for each height
  const S = 20, room = (cover, minC, minR) => {
    const top = Math.max(0, cover ? hero.getBoundingClientRect().top : hero.getBoundingClientRect().bottom), nx = Math.floor(document.documentElement.clientWidth / S), ny = Math.floor(innerHeight / S), busy = new Uint8Array(nx * ny), found = [];
    const fill = (x0, y0, x1, y1) => { for (let j = Math.max(0, Math.floor(y0 / S)); j < Math.min(ny, Math.ceil(y1 / S)); j++) for (let i = Math.max(0, Math.floor(x0 / S)); i < Math.min(nx, Math.ceil(x1 / S)); i++) busy[j * nx + i] = 1; };
    fill(0, 0, innerWidth, cover ? top : Math.max(top, $("nav").getBoundingClientRect().top < 60 ? 104 : 0)); for (const k of taken(cover)) fill(...k); if (cover) COVER.skyline(0, S, nx).forEach((y, i) => { if (y < 9e3) fill(i * S, y + hero.getBoundingClientRect().top - 12, i * S + 1, innerHeight); });
    for (const p of live) if (p.cover === cover) { const q = p.cv.getBoundingClientRect(); fill(q.left - 60, q.top - 60, q.right + 60, q.bottom + 60); }
    const wide = new Uint16Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = nx - 1; i >= 0; i--) wide[j * nx + i] = busy[j * nx + i] ? 0 : 1 + (i < nx - 1 ? wide[j * nx + i + 1] : 0);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (i && wide[j * nx + i - 1]) continue; let w = 1e4; for (let k = j; k < ny; k++) { w = Math.min(w, wide[k * nx + i]); if (w * S < minC * CW) break; if ((k - j + 1) * S >= minR * RH) found.push([i * S, j * S, w * S, (k - j + 1) * S]); } }
    return found;
  };

  const spawn = cover => {
    const small = innerWidth < 760; if (small && cover) return false; const found = room(cover, small ? 4 : 5, small ? 2.7 : innerHeight < 800 ? 3 : 4); if (!found.length) return false;
    const far = q => Math.min(600, Math.hypot(q[0] + q[2] / 2 - lastPlace[0], q[1] + q[3] / 2 - lastPlace[1])), worth = q => Math.min(q[2], 11 * CW) * Math.min(q[3], 9 * RH) * (1 + far(q) / 300) * (.5 + Math.random()); let best = found[0], top = 0; for (const q of found) { const k = worth(q); if (k > top) { top = k; best = q; } }
    const nc = Math.min(Math.floor(best[2] / CW), 7 + Math.random() * 5 | 0), nr = Math.min(Math.round(best[3] / RH), 5 + Math.random() * 4 | 0), x = best[0] + Math.random() * (best[2] - nc * CW), y = best[1] + Math.random() * (best[3] - nr * RH); lastPlace = [x + nc * CW / 2, y + nr * RH / 2];
    // the ground under it: around the station of its section
    const part = cover ? null : [...document.querySelectorAll("main > section, footer")].find(e => e.getBoundingClientRect().bottom > y), home = part && COVER.stations.find(s => s.name.toLowerCase() === part.id), e0 = clamp((home ? home.e : Math.random() * COVER.W) - nc * KM / 2, 0, Math.max(0, COVER.W - nc * KM)), n0 = clamp((home ? home.n : Math.random() * COVER.D) + nr * KM / 2, Math.min(COVER.D, nr * KM), COVER.D);
    const cells = []; for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) { const d = Math.hypot((i + .5) / nc - .5, (j + .5) / nr - .5) * 2; if (Math.random() < (d - .62) * 1.25) continue; cells.push({ x: i * CW, y: j * RH, v: COVER.trace(e0 + (i + .5) * KM, n0 - (j + .5) * KM), r: Math.random() }); }      // the corners come out ragged
    const cv = document.createElement("canvas"), k = Math.min(3, devicePixelRatio || 1); cv.width = Math.ceil(nc * CW * k); cv.height = Math.ceil(nr * RH * k); cv.style.width = nc * CW + "px"; cv.style.height = nr * RH + "px"; const host = cover ? hero.getBoundingClientRect() : { left: -scrollX, top: -scrollY };
    cv.style.left = Math.round(x - host.left) + "px"; cv.style.top = Math.round(y - host.top) + "px"; (cover ? sky : layer).append(cv); const c = cv.getContext("2d"); c.scale(k, k); c.font = '11px "Departure Mono"'; c.textAlign = "right"; c.textBaseline = "middle";
    const p = { cv, c, cells, cover, w: nc * CW, h: nr * RH, age: 0, end: 0, t: STILL, to: 0 }; if (!calm) { let first = 1e4; for (const q of cells) { const i = q.v.findIndex(v => Math.abs(v) > 5e-4); if (i >= 0) first = Math.min(first, i); } p.t = Math.max(0, Math.min(3, first * COVER.STEP) - .25); p.to = p.t + LONG; }      // it starts just before the first wave arrives
    live.push(p); paint(p); return true;
  };
  const paint = p => {
    const { c } = p, on = calm ? 1 : clamp(p.age / 1.3, 0, 1), dim = innerWidth < 760 ? .78 : 1, off = p.end ? clamp((p.age - p.end) / .9, 0, 1) : 0, q = p.t / COVER.STEP, i = Math.floor(q), f = q - i; c.clearRect(0, 0, p.w, p.h);
    for (const s of p.cells) {
      if (s.r > on || s.r < off) continue; const v = (s.v[i] * (1 - f) + s.v[i + 1] * f) * 100, a = Math.abs(v), quiet = a < .05;
      c.globalAlpha = dim * (quiet ? .34 : .3 + .5 * Math.min(1, a / 10)); c.fillStyle = quiet ? "#a0958a" : v > 0 ? "#ff6a2a" : "#f6f1ea"; c.fillText(quiet ? "·" : (v < 0 ? "−" : "") + a.toFixed(1), s.x + CW - 9, s.y + RH / 2);
    }
  };

  let last = 0, check = 0;
  const tick = now => {
    const dt = Math.min(.3, (now - last) / 1000); last = now; if (document.hidden || $("dialog[open]")) return; const frozen = !calm && !COVER.run, cover = !document.body.matches(".below"), still = now - moved > 220;
    for (const p of live) { if (frozen) break; p.age += dt; if (calm) continue; const q = p.cv.getBoundingClientRect(), seen = q.bottom > 0 && q.top < innerHeight; if (p.cover) p.t = Math.min(COVER.t, 200 * COVER.STEP); else if (p.age > 1) p.t = Math.min(p.to, p.t + dt * RATE); if (!p.end && (p.cover ? p.age > 13 : p.t >= p.to)) p.end = p.age; if (!seen && p.age > 2) p.gone = true; if (seen) paint(p); if (p.end && p.age - p.end > 1) p.gone = true; }
    if (still && (check -= dt) < 0) { check = 1; for (const side of [true, false]) { const mine = live.filter(p => p.cover === side); if (!mine.length) continue; const no = taken(side); for (const p of mine) { const q = p.cv.getBoundingClientRect(); if (no.some(k => q.left < k[2] - 16 && q.right > k[0] + 16 && q.top < k[3] - 16 && q.bottom > k[1] + 16)) { if (calm) p.gone = true; else p.end = p.end || p.age; } } } }      // something opened or moved over it: it leaves
    live = live.filter(p => { if (p.gone) p.cv.remove(); return !p.gone; });
    if (!still) wait = Math.min(wait, .15); if (frozen || !still || (wait -= dt) > 0) return; const inView = live.filter(p => { const q = p.cv.getBoundingClientRect(); return q.bottom > 0 && q.top < innerHeight; }).length, goal = clamp(Math.round(innerWidth * innerHeight / 45e4), 1, 4);
    wait = inView < goal && spawn(cover) ? .5 + Math.random() * 1.2 : 1;
  };
  const begin = () => { if (!window.COVER || hero.matches(".pre")) return setTimeout(begin, 400); document.body.prepend(layer); $("#gl").before(sky); addEventListener("scroll", () => { moved = performance.now(); }, { passive: true }); addEventListener("resize", () => { for (const p of live) p.cv.remove(); live = []; wait = .4; }); last = performance.now(); setInterval(() => tick(performance.now()), 85); };      // without the scene there is no ground to read, so there are no patches
  begin(); window.DIGITS = { get live() { return live; }, taken, spawn, room };
})();
