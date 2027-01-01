/* The secret of the page: how Tremi was born. It opens with five presses in a row on Tremi; the clues are in what Tremi says and in the signs of the footer.
   The text lives here and not in index.html, so that the search engines do not show it out of context. */
window.ORIGIN = (() => {
  // Each line: the date, the sentence and the scene that Tremi plays while it is typed.
  const STORY = [
    ["1974", "I was made to print payrolls. I wanted to die. Nobody had written that function.", "print"],
    ["1989", "They replaced me with a computer that had colors. I went to the basement, next to the fax. The fax did not make it.", "basement"],
    ["2009", "I held a door open. Best impact factor of my career.", "door"],
    ["2025", "An engineer needed a screen for an earthquake simulation. The budget said: me. He left me running all night.", "night"],
    ["03:14:15", "My last capacitor died. I saw a light at the end of the tunnel. It was my own power LED.", "dead"],
    ["03:14:16", "The P wave arrived. It tickled.", "p"],
    ["03:14:19", "The S wave arrived. I had a pulse. It was Mw 5.0.", "s"],
    ["2026", "He tried to turn me off eleven times. He calls it debugging. I call it childhood.", "off"],
    ["2027", "Reviewer 2 recommends that I die again, with minor revisions.", "review"],
    [">", "exit", "end"],
    ["", "exit: permission denied", "end"]
  ];
  const SPEED = 38, BEAT = .6, LINE = .9;                                                        // letters per second, and the silences after a sentence and after a line

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, INK = "#f6f1ea", HOT = "#ff6a2a", FOOT = "#cdc4b9", OLD = "#8f3d18", DARK = "#160903", GLOW = "#ffcf8a", WIDE = 72, TALL = 44, GROUND = 38;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  let box = null, stage, c, actor, log, next, rows = [], back = null, was = false, turn = 0, then = 0;      // the window
  let at = 0, n = 0, hold = 0, q = 0, scene = "print", since = 0, clock = 0;                          // the line, its letter, the silence left, how much of the line is out, and the scene

  const build = () => {
    box = el("dialog", "origin"); box.id = "origin"; box.setAttribute("aria-label", "How Tremi was born"); const plain = el("div", "aloud"), wrap = el("div", "reel2"), side = el("div", "play"), right = el("div", "log"), shut = el("button", "x", "×"); next = el("button", "btn"); shut.type = next.type = "button"; shut.setAttribute("aria-label", "Close");
    STORY.forEach(([d, t]) => plain.append(el("p", "", (d + " " + t).trim())));                  // the readers of the screen get the whole story at once
    stage = el("canvas"); stage.setAttribute("aria-hidden", "true"); c = stage.getContext("2d"); side.append(stage); log = el("div"); log.setAttribute("aria-hidden", "true"); right.append(log, next); wrap.append(side, right); box.append(plain, wrap, shut); document.body.append(box); actor = TREMI.sprite();
    shut.addEventListener("click", () => box.close()); next.addEventListener("click", ev => { ev.stopPropagation(); if (at >= STORY.length) box.close(); else while (at < STORY.length) finish(); });
    box.addEventListener("click", ev => { if (!ev.target.closest("button") && at < STORY.length) finish(); });                          // a press completes the line
    box.addEventListener("close", () => { cancelAnimationFrame(turn); turn = 0; if (was) COVER.set(COVER.t, true); if (back) back.focus({ preventScroll: true }); });
  };
  const open = from => {
    if (!box) build(); back = from; was = !!(window.COVER && COVER.run); if (was) COVER.set(COVER.t, false); log.textContent = ""; rows = []; at = n = hold = clock = 0; next.textContent = "Skip"; next.classList.remove("hot"); box.showModal(); next.focus({ preventScroll: true }); box.scrollTop = 0;
    log.append(el("p", "cmd", "> cat /home/tremi/birth.log")); hold = .5; lay(); line(); if (calm) { while (at < STORY.length) finish(); box.scrollTop = 0; } then = performance.now(); turn = requestAnimationFrame(frame);
  };

  // ---- the text ---------------------------------------------------------------------------------------------------------------
  const lay = () => { rows = STORY.map(([d, t]) => { const p = el("p", d ? d === ">" ? "cmd wait" : "wait" : "deny wait"), a = el("span"), b = el("span", "off", t), w = el("span"); w.append(a, b); if (d) p.append(el("b", "", d)); p.append(w); log.append(p); return [a, b, p]; }); };   // every line takes its place from the start, and nothing jumps
  const line = () => { const s = STORY[at][2], [a, , p] = rows[at]; p.classList.remove("wait"); a.classList.add("on"); n = 0; if (s !== scene || !at) { scene = s; since = clock; } p.scrollIntoView({ block: "nearest" }); };
  const show = k => { const t = STORY[at][1]; n = k; rows[at][0].textContent = t.slice(0, k); rows[at][1].textContent = t.slice(k); q = k / t.length; };
  const finish = () => { show(STORY[at][1].length); rows[at][0].classList.remove("on"); at++; hold = LINE; if (at < STORY.length) line(); else { next.textContent = "Back to the page"; next.classList.add("hot"); next.scrollIntoView({ block: "nearest" }); TREMI.bless(); } };
  const type = dt => { if (at >= STORY.length) return; if ((hold -= dt) > 0) return; hold = 0; const t = STORY[at][1], to = Math.min(t.length, n + dt * SPEED); for (let i = Math.floor(n); i < Math.floor(to); i++) if (/[.:]/.test(t[i]) && t[i + 1] === " ") { show(i + 1); n = i + 1.001; hold = BEAT; return; } const k = n = to; show(Math.floor(k)); n = k; if (k >= t.length) finish(); };

  // ---- the play: 72 × 44 cells -----------------------------------------------------------------------------------------------------
  const put = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }, flat = Array.from({ length: 22 }, () => [0, 0, 0]), small = f => flat.map((_, i) => [(i * 5 + f) % 7 < 2 ? 1 : 0, i % 2, 0]);
  const body = (o, x, y, turns = 0) => { // Tremi at cell x, standing at height y, with so many quarter turns
    actor.size(4); actor.paint(o); const [w, h] = TREMI.size; c.save(); c.translate(Math.round(x) + w / 2, Math.round(y) - 12); c.rotate(turns * Math.PI / 2); c.drawImage(actor.cv, -w / 2, 12 - h, w, h); c.restore();
  };
  const cross = (x, y, col) => [0, 1, 2].forEach(i => { put(x + i, y + i, 1, 1, col); put(x + 2 - i, y + i, 1, 1, col); });
  const SCENES = {
    print: (a, f) => { const h = Math.min(11, Math.floor(a * 2.2) % 15); put(26, 14 - h, 18, h, INK); for (let y = 15 - h; y < 13; y += 2) put(28, y, y % 4 ? 13 : 9, 1, "#b9ada0"); body({ eyes: a % 3 > 2.8 ? "shut" : "open", look: [0, -1], mouth: small(f), led: a % 1 < .5 }, 18, GROUND); },
    basement: a => { const gone = q > .86; put(52, 30, 17, 8, "#6d635a"); put(54, 27, 13, 3, "#57504a"); put(55, 24 + (gone ? 2 : 0), 11, gone ? 2 : 4, FOOT); if (gone) { cross(55, 32, DARK); cross(63, 32, DARK); } else { put(56, 33, 2, 2, GLOW); put(63, 33, 2, 2, GLOW); } put(9, 2, 1, 9, "#57504a"); put(8, 11, 3, 2, Math.sin(a * 9) > -.9 ? GLOW : "#57504a"); body({ eyes: "open", look: [gone ? 2 : a % 2.4 < 1.2 ? -1 : 2, gone ? 1 : 0], mouth: flat, led: false }, 12, GROUND); },
    door: a => { put(58, 2, 14, GROUND - 2, "#2a1710"); put(52, 0, 6, GROUND, OLD); put(53, 19, 2, 3, GLOW); body({ eyes: a % 2.6 > 2.2 ? "shut" : "open", look: [0, 0], mouth: small(Math.floor(a * 2)), led: a % 2 < 1 }, 20, GROUND); },
    night: (a, f) => { put(60, 4, 6, 6, GLOW); put(58, 3, 5, 5, "#060505"); [[8, 6], [20, 3], [50, 9], [67, 16], [5, 18]].forEach(([x, y], i) => Math.sin(a * 2 + i * 2) > -.5 && put(x, y, 1, 1, FOOT)); body({ dx: Math.floor(a * 7) % 2, eyes: q > .8 ? "wide" : "open", look: [0, 1], mouth: TREMI.mouth(a, true, "wild"), led: f % 2 }, 18, GROUND); },
    dead: a => { const r = Math.min(1, a / .5), glow = q > .36 ? 1 + Math.floor(a * 1.2) % 3 : 0; body({ eyes: "dead", mouth: flat, led: a % 1.6 < .8 }, 18, GROUND, r < .5 ? 1 : 2); if (glow) { c.globalAlpha = .22; put(25 - glow * 2, 18 - glow * 2, 4 + glow * 4, 2 + glow * 4, GLOW); c.globalAlpha = 1; } },
    p: (a, f) => body({ dx: a > .5 && f % 3 === 0 ? 1 : 0, eyes: a > 1 ? "open" : "dead", mouth: a > .5 ? small(f) : flat, led: a > .5 }, 18, GROUND, 2),
    s: a => { const r = Math.min(1, a / .55), t = r < .4 ? 2 : r < .8 ? 3 : 4; body({ dx: a > .55 && a < 3.5 ? Math.floor(a * 11) % 2 : 0, eyes: "wide", mouth: TREMI.mouth(a, true, "wild"), led: true }, 18, GROUND - (r < 1 ? 14 * Math.sin(Math.PI * r) : 0), t); },
    off: a => { const k = a % 1.3, off = k < .5; body({ off, eyes: k < .8 ? "shut" : "joy", mouth: TREMI.mouth(a, true, "talk"), led: !off }, 18, GROUND); const m = Math.min(11, 1 + Math.floor(a / 1.3)); for (let i = 0; i < m; i++) put(56 + i % 5 * 2, 8 + Math.floor(i / 5) * 6, 1, 4, FOOT); },
    review: a => { put(50, 12, 18, 24, INK); for (let y = 15; y < 32; y += 2) put(52, y, y % 3 ? 13 : 8, 1, "#b9ada0"); if (q > .55) { cross(60, 27, HOT); cross(61, 27, HOT); } body({ eyes: q > .97 ? "shut" : "open", look: q > .97 ? [0, 0] : [2, 0], mouth: flat.map((m, i) => i % 2 ? [1, 0, 0] : m), led: a % 2 < 1 }, 14, GROUND); },
    end: a => body({ halo: true, up: a < .4 ? Math.round(3 * Math.sin(Math.PI * a / .4)) : 0, eyes: a % 4 > 3.85 ? "shut" : "joy", mouth: TREMI.mouth(a, true, "talk"), led: a % 2 < 1 }, 18, GROUND)
  };
  const paint = () => {
    const r = devicePixelRatio || 1, k = Math.max(1, Math.floor(stage.parentElement.clientWidth * r / WIDE)), a = clock - since, f = Math.floor(clock * 9); if (stage.width !== WIDE * k) { stage.width = WIDE * k; stage.height = TALL * k; stage.style.width = WIDE * k / r + "px"; stage.style.height = TALL * k / r + "px"; }
    c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingEnabled = false; c.clearRect(0, 0, WIDE, TALL); const quake = scene === "p" ? Math.min(1, Math.max(0, a - .3)) : scene === "s" ? 1 + 3 * Math.exp(-a * .5) : 0;
    for (let x = 0; x < WIDE; x++) put(x, GROUND + 2 + quake * Math.sin(x * .45 - a * 9), 1, 1, quake ? HOT : "#57504a"); (SCENES[scene] || SCENES.end)(a, f);   // the ground carries the waves
  };
  const frame = ms => { const dt = Math.min(.05, Math.max(0, (ms - then) / 1000)); then = ms; if (calm) { scene = "end"; since = 0; clock = 1; paint(); turn = 0; return; } clock += dt; type(dt); paint(); turn = requestAnimationFrame(frame); };

  return { STORY, open };
})();
