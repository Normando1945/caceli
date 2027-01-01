/* The sets of Tremi's film (js/origin.js): the same old terminal, built with boxes and lit like a small theatre. It needs three.js.
   One unit is one cell of its drawing: 28 wide and 24 high. Each set is a function of the time, so any frame can be drawn alone. */
window.SETS = (() => {
  const INK = "#f6f1ea", DARK = "#160903", HOT = "#ff6a2a", OLD = "#8f3d18", FOOT = "#cdc4b9", GLOW = "#ffcf8a", PI = Math.PI;
  const mix = (a, b, q) => a + (b - a) * q, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = q => { q = clamp(q); return q * q * (3 - 2 * q); }, part = (a, from, to) => ease((a - from) / (to - from));
  let T = null, rn = null, cam, hero, all = {}, skins = {}, wide = 0, tall = 0;

  // ---- pieces --------------------------------------------------------------------------------------------------------------------
  const skin = (col, o = {}) => skins[col + JSON.stringify(o)] ||= o.lit ? new T.MeshBasicMaterial({ color: col, ...(o.map && { map: o.map }) }) : new T.MeshStandardMaterial({ color: col, roughness: o.rough ?? .82, metalness: 0 });
  const box = (g, [w, h, d], [x, y, z], col, o) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), typeof col === "string" ? skin(col, o) : col); m.position.set(x, y, z); m.castShadow = !(o && (o.lit || o.flat)); m.receiveShadow = true; g.add(m); return m; };
  const print = (w, h, draw) => { const cv = document.createElement("canvas"); cv.width = w * 4; cv.height = h * 4; const c = cv.getContext("2d"); c.scale(4, 4); const t = new T.CanvasTexture(cv), redo = (...a) => { c.clearRect(0, 0, w, h); draw(c, ...a); t.needsUpdate = true; }; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; redo(); return { t, redo }; };
  const sheet = (g, [w, h], [x, y, z], tex, lit = true) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), lit ? new T.MeshBasicMaterial({ map: tex.t, transparent: true }) : new T.MeshStandardMaterial({ map: tex.t, roughness: .9 })); m.position.set(x, y, z); m.receiveShadow = !lit; g.add(m); return m; };
  const sign = (c, text, x, y, col) => { c.font = '11px "Departure Mono"'; c.fillStyle = col; c.fillText(text, x, y); };
  const lamp = (g, col, power, [x, y, z], shadow, reach = 0) => { const l = new T.PointLight(col, power, reach, 1.6); l.position.set(x, y, z); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.004; l.shadow.normalBias = .6; l.shadow.camera.near = 2; l.shadow.camera.far = 400; l.shadow.radius = 2; } g.add(l); return l; };
  const sky = (g, top, low, power) => g.add(new T.HemisphereLight(top, low, power));

  // ---- Tremi ---------------------------------------------------------------------------------------------------------------------------
  const build = () => {
    const g = new T.Group(), body = new T.Group(), inner = new T.Group(); body.position.y = 12; inner.position.y = -12; g.add(body); body.add(inner);
    box(inner, [26, 19, 15], [0, 13.5, -.5], INK); box(inner, [24, 21, 15], [0, 13.5, -.5], INK); box(inner, [24, 19, 17], [0, 13.5, -1.6], INK); box(inner, [24, 1, 14], [0, 2.5, -.5], FOOT); box(inner, [18, 14, 8], [0, 13, -12], FOOT); box(inner, [12, 9, 3], [0, 12.5, -17], "#a89c90");
    box(inner, [26, 2, 1.4], [0, 23, 7.6], INK); box(inner, [26, 2, 1.4], [0, 4, 7.6], INK); box(inner, [2, 19, 1.4], [-12, 13.5, 7.6], INK); box(inner, [2, 19, 1.4], [12, 13.5, 7.6], INK);
    for (let i = 0; i < 5; i++) box(inner, [12, .3, 1], [0, 24.1, -6 + i * 2.4], "#8a7c70", { flat: 1 });
    const actor = TREMI.sprite(), cv = document.createElement("canvas"), c = cv.getContext("2d"), tex = new T.CanvasTexture(cv); cv.width = 22; cv.height = 17; tex.magFilter = tex.minFilter = T.NearestFilter; tex.generateMipmaps = false; tex.colorSpace = T.SRGBColorSpace;
    sheet(inner, [6.6, 1.5], [4.3, 4.1, 8.5], print(35, 9, c => sign(c, "POWER", 0, 8, "#8a7c70"))); const screen = new T.Mesh(new T.PlaneGeometry(22, 17), new T.MeshBasicMaterial({ map: tex })); screen.position.set(0, 13.5, 7.15); inner.add(screen);
    const led = box(inner, [2, 1, .6], [9, 4.1, 8.4], new T.MeshBasicMaterial({ color: HOT })), legs = [-7, 7].map(x => box(inner, [4, 2.4, 9], [x, 1.2, 0], FOOT)), halo = new T.Group(); led.castShadow = false;
    for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; box(halo, [2.6, 1.1, 2.6], [Math.cos(a) * 10, 0, Math.sin(a) * 5.5], GLOW, { lit: 1 }); } halo.position.y = 30; inner.add(halo);
    const shine = new T.PointLight(HOT, 0, 120, 1.6); shine.position.set(0, 13, 22); inner.add(shine);
    return { g, body, halo, led, legs, pose(o = {}) {
      const { x = 0, y = 0, z = 0, face = 0, roll = 0, lean = 0, walk = null, mood = {}, light = 1 } = o; g.position.set(x, y, z); g.rotation.y = face; body.rotation.z = roll; body.rotation.x = lean; halo.visible = !!mood.halo;
      legs.forEach((l, i) => { l.position.y = 1.2 + (walk === null ? 0 : Math.max(0, Math.sin(walk * 2 * PI + i * PI)) * 2.4); l.position.z = walk === null ? 0 : Math.cos(walk * 2 * PI + i * PI) * 2.6; });
      actor.size(1); actor.paint({ eyes: "open", look: [0, 0], mouth: [], led: true, ...mood, halo: false, up: 0, dx: 0 }); c.fillStyle = DARK; c.fillRect(0, 0, 22, 17); c.drawImage(actor.cv, -6, -8); tex.needsUpdate = true; led.material.color.set(mood.led === false ? "#3a2a22" : HOT); shine.intensity = mood.off ? 0 : 260 * light;
    } };
  };

  // ---- the sets ----------------------------------------------------------------------------------------------------------------------------
  // look: where the camera points, how it turns, how far it is and the half width that must stay in view.
  const shot = (at, az, el, far, half) => { const v = Math.tan(cam.fov * PI / 360), d = Math.max(far, half / (v * cam.aspect)); cam.position.set(at[0] + d * Math.sin(az) * Math.cos(el), at[1] + d * Math.sin(el), at[2] + d * Math.cos(az) * Math.cos(el)); cam.lookAt(at[0], at[1], at[2]); cam.updateMatrixWorld(); };
  const set = (back, mirror, make) => { const sc = new T.Scene(), root = new T.Group(); sc.background = new T.Color(back); sc.add(root); const floor = make.floor ? make.floor(sc) : null, play = make(root, sc); return { sc, root, floor, mirror, play }; };
  const ground = (sc, col, o = 1, size = 700) => { const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshStandardMaterial({ color: col, roughness: .55, transparent: o < 1, opacity: o })); m.rotation.x = -PI / 2; m.receiveShadow = true; sc.add(m); return m; };

  // 1974: the doors of the machine room open and it walks out, printing
  const doors = g => {
    const wall = "#4a2c1d", trim = "#2b170e"; box(g, [150, 110, 8], [-104, 55, -12], wall); box(g, [150, 110, 8], [104, 55, -12], wall); box(g, [58, 52, 8], [0, 84, -12], wall); [-1, 1].forEach(s => { box(g, [150, 26, 2], [s * 106, 13, -7], trim); box(g, [150, 2, 3], [s * 106, 27, -6.5], HOT); box(g, [5, 60, 4], [s * 31.5, 30, -7], INK); }); box(g, [68, 5, 4], [0, 60.5, -7], INK);
    for (let i = 0; i < 21; i++) box(g, [2, 2 + 6 * Math.abs(Math.sin(i * 1.3)) * Math.exp(-(((i - 10) / 6) ** 2)), 1], [-30 + i * 3, 66.5, -7], HOT, { flat: 1 });                     // the lintel carries an earthquake
    const plate = print(30, 13, c => { c.fillStyle = DARK; c.fillRect(0, 0, 30, 13); sign(c, "1974", 1, 10, GLOW); }); sheet(g, [30, 13], [0, 79, -7.5], plate);
    const leaf = [-1, 1].map(s => { const d = new T.Group(); box(d, [29, 58, 3], [0, 29, 0], OLD); box(d, [21, 22, 1], [0, 42, 1.8], "#a3491f"); box(d, [21, 22, 1], [0, 15, 1.8], "#a3491f"); box(d, [2, 8, 2], [-s * 11, 30, 2.4], GLOW); d.position.z = -13; g.add(d); return d; });
    box(g, [150, 90, 3], [0, 45, -92], "#5a3422"); const reels = []; [-36, 0, 36].forEach((x, k) => { box(g, [32, 62, 16], [x, 31, -80], "#d9cfc2"); box(g, [28, 30, 1], [x, 44, -71.6], DARK); [-7, 7].forEach(dx => { const r = new T.Group(); const disc = new T.Mesh(new T.CylinderGeometry(6, 6, 1, 14), skin(FOOT)); disc.rotation.x = PI / 2; r.add(disc); box(r, [1.6, 10, 1.6], [0, 0, .4], OLD); r.position.set(x + dx, 46, -70.4); g.add(r); reels.push(r); }); for (let i = 0; i < 6; i++) box(g, [2, 2, 1], [x - 10 + i * 4, 20, -71.6], (i + k) % 3 ? HOT : GLOW, { lit: 1 }); });
    sky(g, "#ffd9b0", "#2a1208", .7); lamp(g, "#ffc68a", 2600, [0, 66, -44]); const key = lamp(g, "#ffe3c2", 4200, [-46, 84, 84], true);
    const list = print(18, 48, c => { c.fillStyle = INK; c.fillRect(0, 0, 18, 48); c.fillStyle = "#b9ada0"; for (let y = 2; y < 48; y += 3) c.fillRect(2, y, [13, 9, 11, 14][y / 3 % 4 | 0] || 10, 1); }), paper = new T.Mesh(new T.BoxGeometry(18, 1, .5), new T.MeshStandardMaterial({ map: list.t, roughness: .9 })); paper.castShadow = true; g.add(paper);
    return a => {
      const open = part(a, .25, 1.35); leaf.forEach((d, i) => (d.position.x = (i ? 1 : -1) * (14.5 + 28 * open))); reels.forEach((r, i) => (r.rotation.z = a * (i % 2 ? 2.2 : -1.7)));
      const go = clamp((a - 1) / 1.9), z = mix(-40, 20, go), talk = a > 2.9 && a < 3.7 || a > 4.3 && a < 5.6, h = Math.max(.1, 26 * part(a, 4.1, 5.7)); hero.pose({ z, y: go < 1 ? Math.abs(Math.sin(go * 9 * PI)) * .9 : 0, face: a > 4.1 ? .16 * Math.sin(a * 1.4) : 0, walk: go > 0 && go < 1 ? go * 4.5 : null, mood: { eyes: a % 2.3 > 2.16 ? "shut" : a > 2.5 && a < 3.6 ? "joy" : "open", look: a > 4.1 ? [0, -1] : [0, 0], mouth: TREMI.mouth(a, true, talk ? "talk" : "") } });
      paper.visible = a > 4.1; paper.scale.y = h; paper.position.set(0, 24 + h / 2, z - 3); list.t.repeat.y = h / 48; list.t.offset.y = 1 - h / 48; key.intensity = 4200;
      shot([0, mix(30, 14, part(a, .8, 4.6)), 0], mix(-.2, .1, part(a, 0, 5.8)), mix(.07, .13, part(a, 0, 5)), mix(205, 112, part(a, .5, 4.8)), 31);
    };
  };
  doors.floor = sc => ground(sc, "#3a2013", .8);

  // 1989: the basement, one bulb, and the fax
  const basement = g => {
    const brick = print(64, 32, c => { c.fillStyle = "#2a170f"; c.fillRect(0, 0, 64, 32); for (let y = 0; y < 32; y += 4) for (let x = -8; x < 64; x += 8) { c.fillStyle = ["#5b3423", "#4f2c1d", "#653a27"][(x * 3 + y * 5 + 64) / 4 % 3 | 0]; c.fillRect(x + (y % 8 ? 4 : 0), y, 7, 3); } }); brick.t.wrapS = brick.t.wrapT = T.RepeatWrapping; brick.t.repeat.set(3, 3); sheet(g, [300, 150], [0, 74, -42], brick, false);
    [-74, -66].forEach((x, i) => box(g, [3, 150, 3], [x, 75, -36 + i], "#7c6a5c")); box(g, [300, 4, 4], [0, 88, -36], "#7c6a5c"); for (let i = 0; i < 7; i++) box(g, [34, 7 * (i + 1), 11], [-96, 3.5 * (i + 1), 24 - i * 11], "#3b241a");
    [[58, 9, -22, 30, 18, 20], [62, 25, -24, 22, 13, 16], [-44, 8, -24, 26, 16, 18], [80, 7, 4, 20, 14, 20]].forEach(([x, y, z, w, h, d], i) => { box(g, [w, h, d], [x, y, z], "#a5713f"); box(g, [w + .2, h + .2, 3], [x, y, z], "#d9a86c"); box(g, [8, 3, .4], [x - 3, y + 1, z + d / 2 + .2], i % 2 ? DARK : INK, { flat: 1 }); });
    const fax = new T.Group(), dead = print(20, 8, (c, k) => { c.fillStyle = "#1d1714"; c.fillRect(0, 0, 20, 8); c.fillStyle = k ? HOT : GLOW; [4, 13].forEach(x => { if (k) for (let i = 0; i < 4; i++) { c.fillRect(x - 1 + i, 2 + i, 1, 1); c.fillRect(x + 2 - i, 2 + i, 1, 1); } else c.fillRect(x, 2, 2, 3); }); });
    box(fax, [28, 11, 20], [0, 5.5, 0], "#8d8278"); box(fax, [24, 4, 14], [0, 12.5, -2], "#a3978b"); box(fax, [7, 3, 18], [-10, 15, 0], "#5d544d"); box(fax, [7, 5, 5], [-10, 15.5, 8], "#5d544d"); box(fax, [7, 5, 5], [-10, 15.5, -8], "#5d544d"); sheet(fax, [20, 8], [0, 5.6, 10.1], dead);
    const last = print(16, 24, c => { c.fillStyle = INK; c.fillRect(0, 0, 16, 24); c.fillStyle = HOT; c.fillRect(1, 12, 14, 1); }), note = sheet(fax, [16, 24], [4, 14, -4], last, false); note.material.side = T.DoubleSide; fax.position.set(37, 0, 2); fax.rotation.y = -.32; g.add(fax);
    const swing = new T.Group(); swing.position.set(-6, 104, 10); g.add(swing); box(swing, [.7, 44, .7], [0, -22, 0], "#1a0f0a"); const bulb = box(swing, [5, 6, 5], [0, -47, 0], new T.MeshBasicMaterial({ color: GLOW })); box(swing, [3.4, 3, 3.4], [0, -43, 0], "#7c6a5c"); bulb.castShadow = false; const light = lamp(swing, "#ffc98c", 2300, [0, -52, 0], true); sky(g, "#6b4630", "#140a06", .55); let was = null;
    return (a, q) => {
      const gone = a > 6, out = a > 5.65 && a < 5.82 || a > 5.9 && a < 6.06; swing.rotation.z = .24 * Math.sin(a * 2.1); swing.rotation.x = .07 * Math.sin(a * 1.6); light.intensity = out ? 60 : 2300; bulb.material.color.set(out ? "#4a3524" : GLOW); if (was !== gone) { was = gone; dead.redo(gone); } fax.position.y = gone ? 0 : Math.abs(Math.sin(a * 5)) * .5; fax.rotation.z = gone ? .06 : 0; note.visible = gone; note.position.y = mix(12, 24, part(a, 6.1, 6.8));
      const drop = clamp(a / .5), y = a < .5 ? 60 * (1 - drop * drop) : Math.abs(Math.sin((a - .5) * 9)) * 3 * Math.exp(-(a - .5) * 6); hero.pose({ x: -10, y, face: a > 3.2 ? mix(0, .55, part(a, 3.2, 3.7)) : 0, light: .8, mood: { eyes: a < .7 ? "wide" : a > 6.5 && a < 6.75 ? "shut" : "open", look: a < 3.2 ? [0, -1] : gone ? [2, 1] : [2, 0], led: a % 1 < .5, mouth: TREMI.mouth(a, true, a > .7 && a < 2 || a > 3.6 && a < 4.7 ? "talk" : "") } });
      shot([12, 15, 0], mix(-.3, .16, q), .12, mix(138, 112, ease(q)), 46);
    };
  };
  basement.floor = sc => ground(sc, "#3b2a22", .9);

  // 2009: it holds a door
  const door = g => {
    const wall = "#d8c9b6"; box(g, [120, 110, 6], [-85, 55, -6], wall); box(g, [120, 110, 6], [85, 55, -6], wall); box(g, [50, 44, 6], [0, 88, -6], wall); [-1, 1].forEach(s => box(g, [4, 68, 9], [s * 26.5, 34, -6], OLD)); box(g, [57, 4, 9], [0, 67, -6], OLD); [-1, 1].forEach(s => box(g, [118, 5, 2], [s * 86, 2.5, -2], OLD));
    const room = print(44, 13, c => { c.fillStyle = HOT; c.fillRect(0, 0, 44, 13); sign(c, "ROOM 2", 2, 10, DARK); }); sheet(g, [44, 13], [0, 81, -2.6], room); box(g, [240, 120, 2], [0, 60, -120], "#ffe2b8", { lit: 1 }); const people = [0, 1, 2, 3].map(i => { const p = new T.Group(); box(p, [9, 42, 9], [-6, 21, 0], "#38231a"); box(p, [9, 42, 9], [6, 21, 0], "#38231a"); box(p, [24, 50, 12], [0, 66, 0], ["#5a3422", "#7b3a1c", "#3d2a22", "#8f3d18"][i]); g.add(p); return p; });
    const leaf = new T.Group(); box(leaf, [48, 64, 3], [24, 32, 0], "#b5552a"); box(leaf, [36, 22, 1], [24, 47, 1.8], "#c9683a"); box(leaf, [36, 22, 1], [24, 17, 1.8], "#c9683a"); box(leaf, [5, 3, 5], [43, 32, 3], GLOW); leaf.position.set(-24, 0, -2); g.add(leaf); sky(g, "#fff2e0", "#6a4630", 1.15); lamp(g, "#ffe9cf", 3800, [-50, 90, 90], true); lamp(g, "#ffc68a", 1800, [0, 50, -50]);
    return (a, q) => {
      const hit = Math.max(0, Math.sin(a * 3.4)) ** 8; leaf.rotation.y = -(.98 - .07 * hit); people.forEach((p, i) => { const u = (a * .62 + i * .27) % 1.1 / 1.1; p.position.set(mix(-95, 95, i % 2 ? 1 - u : u), Math.abs(Math.sin(a * 9 + i)) * 2, -52 - i * 11); });
      hero.pose({ x: 20 + hit * 1.6, z: 30, face: .18 - .1 * hit, roll: -.06 * hit, light: .35, mood: { eyes: hit > .5 ? "shut" : "open", look: [Math.sin(a * 2) > 0 ? 2 : -2, 0], mouth: TREMI.mouth(a, true, "") } }); shot([8, 19, 4], mix(.4, .2, ease(q)), .1, mix(150, 132, q), 40);
    };
  };
  door.floor = sc => ground(sc, "#a98b6c", .92);

  // 2025: a desk at night, and the simulation that does not end
  const desk = g => {
    box(g, [190, 6, 74], [0, -3, 2], "#8a5230"); box(g, [300, 160, 3], [0, 60, -50], "#35211a"); const hole = new T.Group(); hole.position.set(-34, 46, -47); g.add(hole); box(hole, [92, 62, 1], [0, 0, 0], "#120b12", { lit: 1 }); [[0, 32, 98, 3], [0, -32, 102, 4], [-47.5, 0, 3, 64], [47.5, 0, 3, 64], [0, 0, 2, 62]].forEach(([x, y, w, h]) => box(hole, [w, h, 4], [x, y, 1], "#6a4630")); box(hole, [9, 9, .5], [26, 18, 1], GLOW, { lit: 1 }); box(hole, [6, 6, .5], [23, 20, 1.2], "#120b12", { lit: 1 });
    for (let i = 0; i < 16; i++) { const h = 8 + (i * 37 % 23), x = -43 + i * 5.7; box(hole, [5, h, .4], [x, -31 + h / 2, .9], "#2a1a1c", { lit: 1 }); for (let k = 0; k < h / 4 - 1; k++) if ((i * 7 + k * 5) % 3) box(hole, [1, 1, .2], [x - 1 + (i + k) % 2 * 2, -28 + k * 4, 1.3], (i + k) % 4 ? GLOW : HOT, { lit: 1 }); }
    [[0, "#b5552a"], [1, "#d8c9b6"], [2, "#5a3422"], [3, "#c9a06a"]].forEach(([i, col]) => box(g, [30 - i * 2, 5, 21], [50 + i, 2.5 + i * 5, -8], col)); box(g, [9, 11, 9], [-34, 5.5, 14], INK); box(g, [2, 6, 2], [-39.5, 6, 14], INK); box(g, [7, .6, 7], [-34, 11, 14], "#2a130a"); const steam = [0, 1, 2, 3].map(() => box(g, [1.4, 1.4, 1.4], [-34, 14, 14], "#8a7c70", { lit: 1 })); box(g, [34, 2, 11], [0, 1, 27], "#4a3a32"); for (let i = 0; i < 30; i++) box(g, [2, 1, 2], [-14 + i % 10 * 3.1, 2.3, 24 + (i / 10 | 0) * 3], FOOT, { flat: 1 });
    const face = print(58, 15, (c, s = 11) => { c.fillStyle = "#0c0605"; c.fillRect(0, 0, 58, 15); sign(c, "03:14:" + s, 1, 11, HOT); }); const dial = new T.Group(); box(dial, [38, 13, 8], [0, 6.5, 0], "#2a1c16"); sheet(dial, [35, 9], [0, 6.5, 4.2], face); dial.position.set(40, 0, 20); dial.rotation.y = -.2; g.add(dial); sky(g, "#4a3040", "#140a08", .7); const moon = lamp(g, "#ffd9a8", 1500, [-52, 92, 44], true), glow = lamp(g, HOT, 400, [45, 9, 40]); let tick = -1;
    return (a, q) => {
      const s = Math.min(14, 11 + Math.floor(a)); if (s !== tick) { tick = s; face.redo(s); } steam.forEach((m, i) => { const u = (a * .5 + i / 4) % 1; m.position.set(-34 + Math.sin(u * 7 + i) * 2, 13 + u * 15, 14); m.scale.setScalar(1.3 * (1 - u) + .05); }); glow.intensity = 260; moon.intensity = 1500;
      const hot = a > 2.2; hero.pose({ x: Math.floor(a * 16) % 2 * (hot ? .7 : .25), light: 1.7 + .5 * Math.sin(a * 23), mood: { eyes: hot ? "wide" : a % 1.6 > 1.45 ? "shut" : "open", look: [0, 1], led: Math.floor(a * 6) % 2 === 0, mouth: TREMI.mouth(a, true, "wild") } }); shot([9, 14, 4], mix(.42, -.1, ease(q)), mix(.2, .1, q), mix(134, 104, ease(q)), 44);
    };
  };

  // 03:14:15: the power goes, and it falls
  const dead = g => {
    sky(g, "#2a1a14", "#000000", .5); const spot = lamp(g, "#ffd0a0", 1900, [0, 96, 34], true), smoke = Array.from({ length: 9 }, (_, i) => box(g, [3, 3, 3], [0, 0, 0], i % 2 ? "#4a3f39" : "#5d514a"));
    return (a, q) => {
      const fall = clamp((a - .25) / .55), roll = PI * (fall < 1 ? fall * fall : 1 + .05 * Math.sin((a - .8) * 16) * Math.exp(-(a - .8) * 5)), up = fall < 1 ? 13 * Math.sin(PI * fall) : 0; hero.pose({ y: up, roll, light: 0, mood: { eyes: "dead", mouth: Array.from({ length: 22 }, () => [0, 0, 0]), led: a % 1.3 < .8 } });
      spot.intensity = mix(1900, 500, part(a, .9, 2.3)); smoke.forEach((m, i) => { const u = clamp((a - .8 - i * .11) / 1.7); m.visible = u > 0 && u < 1; m.position.set(Math.sin(i * 2.4 + u * 4) * (3 + 7 * u), 22 + u * 34, -3 + Math.cos(i * 3) * 4); m.scale.setScalar(.4 + u * 1.5); m.rotation.set(u * 3, i, u * 2); }); shot([0, 10, 0], mix(.3, .02, q), mix(.2, .09, q), mix(120, 86, ease(q)), 24);
    };
  };
  dead.floor = sc => ground(sc, "#120a07", .72);

  // the light: its own LED, from very near
  const led = g => { sky(g, "#402a20", "#000000", .9); lamp(g, "#ffb27a", 500, [-30, 40, 60]); return (a, q) => { hero.pose({ light: 0, mood: { eyes: "dead", mouth: Array.from({ length: 22 }, () => [0, 0, 0]), led: a % 1.1 < .8 } }); shot([6.6, 4.6 + 2.5 * q, 8], mix(.35, .05, q), mix(.16, .08, q), mix(21, 31, q), 7); }; };

  // the waves reach it: a floor of columns moved by the record of the page
  const waves = g => {
    const N = 62, M = 30, S = 5, rec = COVER.stations[0].v, n = rec.length, m = new T.InstancedMesh(new T.BoxGeometry(S * .94, 40, S * .94), new T.MeshStandardMaterial({ color: "#ffffff", roughness: .7 }), N * M), at = new T.Matrix4(), tint = new T.Color(), up = new T.Color(HOT), dn = new T.Color(INK), flat = new T.Color("#3a2118"); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m);
    sky(g, "#ffd9b8", "#1a0c06", .8); lamp(g, "#ffe6cc", 5200, [-70, 120, 70], true); lamp(g, HOT, 1500, [90, 40, 30]);
    const wave = (x, z, a) => { const s = a * 62 - (x + 155) * .5 - Math.abs(z) * .12; if (s < 0) return 0; const u = s / 150 * n; return u < n - 1 ? rec[u | 0] * Math.min(1, s / 12) : 0; };
    return (a, q) => {
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const x = (i - (N - 1) / 2) * S, z = (j - M + 9) * S, w = wave(x, z, a), h = w * 17; at.makeTranslation(x, -20 + h, z); m.setMatrixAt(i * M + j, at); tint.copy(flat).lerp(w > 0 ? up : dn, Math.min(1, Math.abs(w) * 1.9)); tint.multiplyScalar(.86 + .14 * ((i * 7 + j * 3) % 5) / 4); m.setColorAt(i * M + j, tint); } m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
      const t0 = 1.55, fly = clamp((a - t0) / 1.15), base = wave(0, 0, a) * 17, y = fly > 0 && fly < 1 ? 62 * 4 * fly * (1 - fly) * .62 : 0, alive = a > t0 + .25; hero.pose({ y: Math.max(base, -4) * (fly > 0 && fly < 1 ? .2 : 1) + y + 1, roll: PI + PI * 3 * ease(fly), face: .1 * Math.sin(a * 2), light: alive ? 1.5 : 0, mood: { eyes: !alive ? "dead" : fly < 1 ? "wide" : a > t0 + 1.8 ? "joy" : "wide", led: alive || a % 1 < .5, mouth: alive ? TREMI.mouth(a, true, "wild") : Array.from({ length: 22 }, () => [0, 0, 0]) } });
      const quake = Math.exp(-Math.abs(a - t0 - .3) * 1.3) * 1.6; shot([Math.sin(a * 41) * quake, 20 + y * .42 + Math.sin(a * 53) * quake, 0], mix(.5, -.12, ease(q)), mix(.34, .16, ease(q)), mix(165, 118, ease(q)), 36);
    };
  };

  // the end: it stands on the water, with its halo
  const end = g => { sky(g, "#ffd9b8", "#120804", .5); const key = lamp(g, "#ffe3c2", 3600, [-44, 76, 84], true); lamp(g, HOT, 1600, [60, 30, -50]); return a => { const hop = a < .5 ? 8 * Math.sin(PI * a / .5) : 0; key.intensity = 3600; hero.pose({ y: hop, face: .2 * Math.sin(a * .8), mood: { halo: true, eyes: a % 3.6 > 3.45 ? "shut" : "joy", mouth: TREMI.mouth(a, true, a % 5 < 1.4 ? "talk" : "") } }); hero.halo.position.y = 30 + Math.sin(a * 2.2) * .9; hero.halo.rotation.y = a * .6; shot([cam.aspect > 1 ? -30 : 0, cam.aspect > 1 ? 10 : 16, 0], .0, .05, 170, 34); }; };
  end.floor = sc => { const f = ground(sc, "#0c0504", .7); f.material.roughness = 1; return f; };

  // ---- the theatre ---------------------------------------------------------------------------------------------------------------------------
  const LIST = { doors: [doors, "#1c0e08", 1], basement: [basement, "#0e0705", 1], door: [door, "#c9b8a2", 0], desk: [desk, "#1a100d", 0], dead: [dead, "#020101", 1], led: [led, "#040202", 0], waves: [waves, "#120805", 0], end: [end, "#060303", 1] };
  const open = () => { // false without WebGL
    T = window.THREE; if (!T || !window.COVER) return false; try { rn = new T.WebGLRenderer({ antialias: false, powerPreference: "high-performance" }); } catch { rn = null; return false; }
    rn.shadowMap.enabled = true; rn.shadowMap.type = T.PCFSoftShadowMap; rn.autoClear = false; rn.setPixelRatio(1); cam = new T.PerspectiveCamera(30, 1, 1, 900); skins = {}; hero = build(); all = {}; wide = tall = 0;
    for (const k in LIST) { const [make, back, mirror] = LIST[k]; all[k] = set(back, mirror, make); } return true;
  };
  const size = (w, h) => { if (w === wide && h === tall) return; wide = w; tall = h; rn.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const draw = (name, a, q, w, h) => { // the canvas with one frame. Under the polished floors the set is drawn upside down first
    size(w, h); const s = all[name]; s.root.add(hero.g); s.play(a, q); rn.clear(); if (s.mirror) { s.floor.visible = false; s.root.scale.y = -1; rn.render(s.sc, cam); s.root.scale.y = 1; s.floor.visible = true; rn.clearDepth(); const b = s.sc.background; s.sc.background = null; rn.render(s.sc, cam); s.sc.background = b; } else rn.render(s.sc, cam); return rn.domElement;
  };
  const warm = name => draw(name, .1, 0, wide || 64, tall || 36);                                                                       // the shaders are ready before the shot comes
  const close = () => { if (!rn) return; for (const k in all) all[k].sc.traverse(o => { o.geometry?.dispose(); const m = o.material; if (m) { m.map?.dispose(); m.dispose(); } o.shadow?.map?.dispose(); }); rn.dispose(); rn.forceContextLoss(); rn = null; all = {}; };
  return { open, draw, warm, close, names: Object.keys(LIST) };
})();
