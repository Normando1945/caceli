/* The music of the page: two tunes that take turns, written note by note and played by the browser with the waves of an old console.
   Six phrases each. One phrase lasts 17.45 s, the same as one turn of the earthquake of the cover, and the drum falls on its largest motion.
   It is silent until someone asks for it. It also stops with the pause button, with the page out of view and with the explorer open. */
window.MUSIC = (() => {
  "use strict";
  const $ = s => document.querySelector(s), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, LOW = .058, FILM = .085;      // how loud: under the reading, and in the film of Tremi
  const TURN = 192 / 11, DT = .0440891, SLOW = .55;                                                                                      // one turn of the cover, the step of its records and its slow motion

  // ---- the scores. "step:note/length", and "dyn" is the strength of each voice at the start of every phrase, which moves in a straight line to the next ----
  const KEYS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return KEYS[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (+m[3] + 1); }, hz = m => 440 * 2 ** ((m - 69) / 12);
  const line = s => s.trim().split(/\s+/).map(x => { const [a, b] = x.split(":"), [n, l] = b.split("/"); return [+a, midi(n), +l]; });
  const score = ({ name, bar, chords, plan, harp, songs, drums, ...rest }) => {
    const phrase = bar * 8, steps = plan.length * phrase, at = Array.from({ length: steps }, () => []);
    plan.forEach((row, p) => {
      row.split(" ").forEach((c, k) => { const o = p * phrase + k * bar, [root, voices, strings] = chords[c], h = strings.split(" ").map(midi), low = midi(root); at[o].push(["choir", voices.split(" ").map(midi), bar, 1], ["bass", [low], bar - .6, 1], ["deep", [low + 12], bar - .6, 1]); harp.forEach((i, j) => at[o + j * 2].push(["harp", [h[i]], 2, j ? .78 : 1])); });
      for (const [v, text] of Object.entries(songs[p])) for (const [a, n, l] of line(text)) at[p * phrase + a].push([v, [n], l, 1]); for (const [a, v] of drums[p]) at[p * phrase + a].push(["drum", [0], 0, v]);
    });
    return { name, phrase, steps, step: TURN / phrase, at, ...rest };
  };

  // D major with the C of the old modes, in three beats: a whistle over the harp, and then a horn with the choir
  const grid = score({
    name: "The Fellowship of the Grid", bar: 12, top: 3900,
    chords: { D: ["D2", "A3 D4 F#4 A4", "D3 A3 D4 F#4 A4 D5"], G: ["G2", "G3 D4 G4 B4", "G3 B3 D4 G4 B4 D5"], Bm: ["B1", "B3 D4 F#4 B4", "F#3 B3 D4 F#4 B4 D5"], C: ["C2", "G3 C4 E4 G4", "G3 C4 E4 G4 C5 E5"], A: ["A1", "A3 C#4 E4 A4", "A3 C#4 E4 A4 C#5 E5"], Fm: ["F#2", "A3 C#4 F#4 A4", "F#3 A3 C#4 F#4 A4 C#5"], Em: ["E2", "G3 B3 E4 G4", "E3 G3 B3 E4 G4 B4"], o: ["D2", "D4 A4", "D3 A3 D4 A4 D5 A4"] },
    plan: ["o o G o Bm G C A", "D D G D Bm G C A", "D A Bm D Bm G C A", "Bm Fm G D Em Bm C A", "D A Bm D Bm G C D", "G D Em Bm G D C A"], harp: [0, 1, 2, 4, 3, 2],
    songs: [
      { whistle: "24:D5/4 28:B4/8  72:G5/4 76:E5/8 88:A4/6" },
      { whistle: "0:A4/4 4:D5/7 12:E5/2 14:F#5/2 16:E5/4 20:A4/3 24:B4/4 28:D5/7 36:F#5/6 42:E5/2 44:D5/3 48:F#5/4 52:B5/7 60:A5/2 62:G5/6 68:D5/3 72:E5/4 76:G5/6 82:E5/2 84:C#5/4 88:E5/7" },
      { horn: "0:A3/4 4:D4/7 12:E4/2 14:F#4/2 16:E4/4 20:A3/3 24:B3/4 28:D4/7 36:F#4/6 42:E4/2 44:D4/3 48:F#4/4 52:B4/7 60:A4/2 62:G4/6 68:D4/3 72:E4/4 76:G4/6 82:E4/2 84:C#4/4 88:E4/7" },
      { horn: "0:F#4/6 6:E4/2 8:D4/4 12:C#4/8 20:A3/4 24:B3/4 28:D4/4 32:G4/4 36:F#4/11 48:G4/6 54:F#4/2 56:E4/4 60:D4/4 64:F#4/7 72:G4/4 76:E4/4 80:G4/4 84:A4/11", whistle: "40:D5/2 42:E5/2 44:F#5/4 48:B5/10 64:D5/2 66:F#5/2 68:B5/4 72:C6/8 80:G5/4 84:A5/11" },
      { horn: "0:A3/4 4:D4/7 12:E4/2 14:F#4/2 16:E4/4 20:A3/3 24:B3/4 28:D4/7 36:F#4/6 42:E4/2 44:D4/3 48:F#4/4 52:B4/7 60:A4/2 62:G4/6 68:D4/3 72:E4/4 76:G4/6 82:E4/2 84:D4/11", whistle: "0:F#5/11 12:E5/8 20:C#5/3 24:D5/4 28:F#5/7 36:A5/11 48:B5/4 52:D6/7 60:B5/6 66:A5/2 68:G5/3 72:G5/4 76:C6/6 82:B5/2 84:A5/11" },
      { whistle: "0:B4/4 4:D5/7 12:F#5/11 24:G5/6 30:F#5/2 32:E5/4 36:D5/11 48:B4/4 52:D5/7 60:A4/11 72:E5/4 76:G5/7 84:E5/4 88:C#5/6" },
    ],
    drums: [[[24, .35]], [[24, .45]], [[0, .4], [24, .75], [72, .4]], [[0, .5], [24, .8], [48, .5], [72, .6], [84, .4], [88, .5], [92, .65]], [[0, .9], [12, .4], [24, 1], [36, .4], [48, .7], [60, .4], [72, .8], [84, .6]], [[24, .45]]],
    dyn: { choir: [.3, .45, .7, .85, 1, .55], horn: [0, .7, .8, .95, 1, .8], whistle: [.75, .9, .9, .7, .85, .8], harp: [.8, .9, .8, .85, 1, .9], bass: [.5, .6, .8, .9, 1, .65], deep: [.4, .5, .7, .9, 1, .6] },
    mix: { choir: .058, horn: .074, whistle: .072, harp: .06, bass: .14, deep: .05, drum: .27 },
  });

  // D minor, very slow: a horn in the distance over a choir and low strings, and a last chord in major
  const rule = score({
    name: "One Solver to Rule Them All", bar: 16, top: 3300,
    chords: { Dm: ["D2", "A3 D4 F4 A4", "D3 A3 D4 F4 A4 D5"], Bb: ["Bb1", "Bb3 D4 F4 Bb4", "Bb2 F3 Bb3 D4 F4 Bb4"], F: ["F2", "A3 C4 F4 A4", "F3 A3 C4 F4 A4 C5"], C: ["C2", "G3 C4 E4 G4", "C3 G3 C4 E4 G4 C5"], Gm: ["G1", "Bb3 D4 G4 Bb4", "G3 Bb3 D4 G4 Bb4 D5"], A: ["A1", "A3 C#4 E4 A4", "A2 E3 A3 C#4 E4 A4"], D: ["D2", "A3 D4 F#4 A4", "D3 A3 D4 F#4 A4 D5"], o: ["D2", "D3 A3 D4 A4", "D3 A3 D4 A3 D4 A4"] },
    plan: ["o o o o Bb C o o", "Dm Bb F C Dm Gm F A", "Dm Bb F C Dm Gm F A", "F C Dm Bb F C Gm A", "Dm Bb F C Dm Gm Bb C", "Bb C Dm Dm Bb C D D"], harp: [0, 1, 2, 1, 3, 1, 2, 1],
    songs: [
      { horn: "36:D4/4 40:A4/18  64:F4/12 80:G4/12  96:A4/4 100:G4/4 104:D4/18" },
      { horn: "0:D4/6 6:E4/2 8:A4/8 16:Bb4/6 22:A4/2 24:F4/8 32:C5/12 44:A4/4 48:G4/14 64:F4/6 70:G4/2 72:A4/8 80:D5/10 90:C5/2 92:Bb4/4 96:A4/8 104:F4/4 108:G4/4 112:E4/14" },
      { horn: "0:D4/6 6:E4/2 8:A4/8 16:Bb4/6 22:A4/2 24:F4/8 32:C5/12 44:A4/4 48:G4/14 64:F4/6 70:G4/2 72:A4/8 80:D5/10 90:C5/2 92:Bb4/4 96:A4/8 104:F4/4 108:G4/4 112:E4/14", whistle: "40:F5/8 48:E5/14 72:F5/8 80:G5/12 96:F5/12 112:E5/8 120:C#5/7" },
      { whistle: "0:C5/6 6:D5/2 8:F5/8 16:E5/10 26:D5/2 28:C5/4 32:F5/6 38:G5/2 40:A5/8 48:F5/14 64:A5/6 70:G5/2 72:F5/8 80:G5/10 90:E5/2 92:C5/4 96:D5/8 104:Bb4/4 108:D5/4 112:C#5/4 116:E5/10", horn: "8:C4/8 16:G4/14 40:F4/8 48:D4/14 72:A4/8 80:E4/14 96:G4/14 112:A4/14" },
      { horn: "0:D4/6 6:E4/2 8:A4/8 16:Bb4/6 22:A4/2 24:F4/8 32:C5/12 44:A4/4 48:G4/14 64:F4/6 70:G4/2 72:A4/8 80:D5/10 90:C5/2 92:Bb4/4 96:Bb4/8 104:C5/4 108:D5/4 112:E5/14", whistle: "0:A5/14 16:F5/14 32:A5/12 44:C6/4 48:G5/14 64:A5/6 70:G5/2 72:F5/8 80:Bb5/10 90:A5/2 92:G5/4 96:F5/14 112:G5/14" },
      { horn: "0:D5/14 16:E5/6 22:D5/2 24:C5/8 32:A4/24 64:F4/8 72:Bb4/8 80:G4/14 96:F#4/26" },
    ],
    drums: [[[32, .4]], [[32, .55], [96, .25]], [[0, .4], [32, .8], [64, .4], [96, .45]], [[0, .5], [32, .8], [64, .5], [96, .55], [112, .35], [116, .4], [120, .5], [124, .65]], [[0, 1], [12, .35], [16, .55], [32, 1], [44, .35], [48, .55], [64, .8], [76, .35], [80, .55], [96, .8], [108, .35], [112, .7]], [[0, .6], [32, .45], [96, .3]]],
    dyn: { choir: [.55, .5, .7, .85, 1, .8], horn: [.42, .7, .85, .75, 1, .7], whistle: [0, 0, .5, .9, .8, 0], harp: [.25, .6, .8, .9, 1, .5], bass: [.7, .6, .8, .9, 1, .8], deep: [.5, .5, .7, .85, 1, .6] },
    mix: { choir: .060, horn: .078, whistle: .07, harp: .06, bass: .15, deep: .055, drum: .28 },
  });
  const LIST = [grid, rule];

  // ---- the console: two pulses, a triangle of 16 levels, a noise register of 15 bits and a hall. It is built once for each audio context -----------------
  const wave = (ac, f) => { const N = 1024, n = 28, re = new Float32Array(n + 1), im = new Float32Array(n + 1); for (let k = 1; k <= n; k++) { let a = 0, b = 0; for (let i = 0; i < N; i++) { const x = f(i / N), q = 2 * Math.PI * k * i / N; a += x * Math.cos(q); b += x * Math.sin(q); } const soft = Math.exp(-((k / 22) ** 2)) * 2 / N; re[k] = a * soft; im[k] = b * soft; } return ac.createPeriodicWave(re, im, { disableNormalization: true }); };
  const parts = ac => {
    const pulse = d => wave(ac, x => (x < d ? 1 - d : -d) * 1.1), half = pulse(.5), tri = wave(ac, x => Math.floor((x < .5 ? 2 * x : 2 - 2 * x) * 15.999) / 7.5 - 1);
    const noise = ac.createBuffer(1, 32767, ac.sampleRate), d = noise.getChannelData(0); let z = 1; for (let i = 0; i < d.length; i++) { z = (z >> 1) | (((z ^ (z >> 1)) & 1) << 14); d[i] = z & 1 ? .8 : -.8; }
    const L = Math.round(ac.sampleRate * 3.6), hall = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const y = hall.getChannelData(c); let p = 0, s = 77 + c * 991; for (let i = 0; i < L; i++) { s = (s * 16807) % 2147483647; p += ((s / 1073741823.5 - 1) - p) * .32; y[i] = p * Math.exp(-i / L * 6.2) * .06; } }
    return { waves: { choir: half, horn: half, harp: pulse(.25), whistle: tri, bass: tri, deep: tri }, tri, noise, hall };
  };
  // one tune ready to play: where each voice sits, its echo and its hall
  const rig = (ac, kit, tune, ground, out) => {
    const STEP = tune.step, M = tune.mix, gain = v => { const g = ac.createGain(); g.gain.value = v; return g; }, pan = x => { const p = ac.createStereoPanner(); p.pan.value = x; return p; }, filter = (type, f, q = .5) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
    const main = gain(.46); main.connect(filter("lowpass", tune.top)).connect(filter("highpass", 45)).connect(out);
    const back = gain(.2), a = ac.createDelay(2), b = ac.createDelay(2), again = gain(.42); a.delayTime.value = b.delayTime.value = TURN / 128 * 3; back.connect(a); a.connect(filter("lowpass", 1900)).connect(b); a.connect(pan(-.55)).connect(main); b.connect(again).connect(a); b.connect(pan(.55)).connect(main);
    const hall = ac.createConvolver(), send = gain(.62); hall.normalize = false; hall.buffer = kit.hall; send.connect(hall).connect(main);
    const bus = {}; for (const [k, x, echo, room] of [["bass", 0, 0, 0], ["quake", 0, 0, 0], ["horn", -.12, 1, 1], ["whistle", .22, 1, 1], ["harp", -.3, 1, 1], ["deep", 0, 1, 1], ["drum", .05, 0, 1]]) { const g = bus[k] = gain(1); g.connect(pan(x)).connect(main); if (echo) g.connect(back); if (room) g.connect(send); }
    bus.choir = gain(1); for (const [f, q, v] of [[420, 1.6, 1], [880, 3, .8], [2500, 4, .22]]) { const g = gain(v * Math.SQRT1_2); bus.choir.connect(filter("bandpass", f, q)).connect(g); g.connect(main); g.connect(send); }      // the vowel of the choir: three bands
    const shake = ac.createConstantSource(), bend = gain(9); shake.offset.value = 0; shake.connect(bend); shake.start();                       // the motion of the ground bends the pitch a little

    const note = (k, t, notes, len, vel) => {
      const v = M[k] * vel, hold = len * STEP, end = t + hold; if (v < 1e-5) return;
      if (k === "drum") { const o = ac.createOscillator(), g = ac.createGain(), s = ac.createBufferSource(), h = ac.createGain(); o.setPeriodicWave(kit.tri); o.frequency.setValueAtTime(128, t); o.frequency.exponentialRampToValueAtTime(73.4, t + .09); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.setTargetAtTime(0, t + .02, .24); o.connect(g).connect(bus.drum); o.start(t); o.stop(t + 1.6); s.buffer = kit.noise; s.playbackRate.value = .3; h.gain.setValueAtTime(v * .5, t); h.gain.setTargetAtTime(0, t + .01, .05); s.connect(filter("lowpass", 260)).connect(h).connect(bus.drum); s.start(t); s.stop(t + .4); return; }
      const [rise, fall, keep, tune2, slide] = { choir: [.55, .3, 1, [-7, 6], .5], horn: [.085, .13, .82, [-4, 4], .5], whistle: [.045, .1, .85, [0], .5], harp: [.004, .14, .22, [0], .42], bass: [.22, .14, .22, [0], 3.2], deep: [.22, .14, .22, [0], 3.2] }[k];
      const g = ac.createGain(), up = t + Math.min(rise, hold * .6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, up); g.gain.setTargetAtTime(v * keep, up, slide); g.gain.setTargetAtTime(0, end, fall); g.connect(bus[k]); let into = g, sway = null;
      if (k === "horn") { into = filter("lowpass", 420, .8); into.frequency.setValueAtTime(420, t); into.frequency.linearRampToValueAtTime(900 + 900 * vel, t + .14); into.frequency.setTargetAtTime(700 + 500 * vel, t + .14, .4); into.connect(g); }
      if ((k === "horn" || k === "whistle") && hold > .5) { const q = ac.createOscillator(); sway = ac.createGain(); q.frequency.value = k === "horn" ? 4.6 : 5.3; sway.gain.setValueAtTime(0, t); sway.gain.setValueAtTime(0, t + .3); sway.gain.linearRampToValueAtTime(k === "horn" ? 5 : 11, t + 1); q.connect(sway); q.start(t); q.stop(end + 1.5); }
      for (const n of notes) for (const cents of tune2) { const o = ac.createOscillator(); o.setPeriodicWave(kit.waves[k]); o.frequency.value = hz(n); o.detune.automationRate = "k-rate"; o.detune.setValueAtTime(k === "whistle" ? -45 : cents, t); if (k === "whistle") o.detune.linearRampToValueAtTime(0, t + .05); bend.connect(o.detune); if (sway) sway.connect(o.detune); o.connect(into); o.start(t); o.stop(end + Math.min(1.5, fall * 7)); }          // the pitch moves in steps of 3 ms: it sounds the same and costs a third less
    };
    // the noise of the ground follows the size of its motion
    const size = Array.from(ground, (x, i) => { let m = 0; for (let j = Math.max(0, i - 3); j < Math.min(ground.length, i + 4); j++) m = Math.max(m, Math.abs(ground[j])); return m; });
    const quake = (t, from) => { const n = ground.length, dt = DT / SLOW, i = Math.min(n - 2, Math.floor(from / dt)), long = (n - i) * dt; if (long < .2) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = kit.noise; s.loop = true; s.playbackRate.value = .11; g.gain.setValueAtTime(0, t); g.gain.setValueCurveAtTime(Float32Array.from(size.slice(i), x => x ** 1.3 * .12), t + .005, long - .02); g.gain.setTargetAtTime(0, t + long, .2); s.connect(filter("lowpass", 210, .7)).connect(filter("lowpass", 320)).connect(g).connect(bus.quake); s.start(t); s.stop(t + long + 1); shake.offset.setValueCurveAtTime(Float32Array.from(ground.slice(i)), t + .005, long - .02); };
    const strong = (k, step) => { const d = tune.dyn[k]; if (!d) return 1; const x = step / tune.phrase, i = Math.floor(x); return d[i] + (d[(i + 1) % d.length] - d[i]) * (x - i); };
    const play = (step, t) => { for (const [k, n, l, v] of tune.at[step]) note(k, t, n, l, v * strong(k, step)); if (step % tune.phrase === 0) quake(t, lead(ground)); };
    return { play, quake, stop() { shake.stop(); main.disconnect(); hall.disconnect(); } };
  };
  // the seconds of the record that the tune skips, so that the largest motion of the ground falls on the third bar, with the drum
  const lead = ground => Math.max(0, ground.reduce((b, x, i) => Math.abs(x) > Math.abs(ground[b]) ? i : b, 0) * DT / SLOW - TURN / 4);

  // ---- who plays: one player that goes from a tune to the next without a gap -----------------------------------------------------------------------------------
  let ac = null, kit, ears, desk, vol, song = null, want = false, held = false, film = false, kept = null, before = false, seen = null, mark = 0, due = 0, rest = 0, sound = false;
  const page = () => window.COVER || { run: true, t: 0, TEND: 9, set() {}, stations: [{ v: new Float32Array(205) }] }, ground = () => page().stations[0].v;      // without the 3D scene it also plays
  const start = (i, from) => { // from: in steps of that tune
    const gate = ac.createGain(), now = ac.currentTime; gate.gain.setValueAtTime(0, now); gate.gain.linearRampToValueAtTime(1, now + .3); gate.connect(desk); let n = i, r = rig(ac, kit, LIST[n], ground(), gate), step = Math.floor(from) % LIST[n].steps, next = now + .1; const marks = [[next - step * LIST[n].step, n]];
    if (step % LIST[n].phrase) r.quake(next, step % LIST[n].phrase * LIST[n].step + lead(ground()));
    const turn = () => { while (next < ac.currentTime + .9) { if (step === LIST[n].steps) { const old = r; setTimeout(() => old.stop(), 9000); n = (n + 1) % LIST.length; step = 0; r = rig(ac, kit, LIST[n], ground(), gate); marks.push([next, n]); } r.play(step, next); next += LIST[n].step; step++; } }; turn(); const id = setInterval(turn, 90);
    return { get now() { while (marks.length > 1 && marks[1][0] <= ac.currentTime) marks.shift(); return { i: marks[0][1], s: Math.max(0, ac.currentTime - marks[0][0]) }; }, stop() { clearInterval(id); const t = ac.currentTime; gate.gain.cancelScheduledValues(t); gate.gain.setValueAtTime(gate.gain.value, t); gate.gain.linearRampToValueAtTime(0, t + .5); setTimeout(() => { r.stop(); gate.disconnect(); }, 700); } };
  };
  const long = i => LIST[i].steps * LIST[i].step;
  // the cover goes with the music: its earthquake restarts with each phrase. In view it is set only once, half a second after the sound starts, when the clock of the audio is steady
  const meet = seen => { const o = page(); if (!song || film || !o.run || !(seen || scrollY > $("#cover").offsetHeight)) return; const t = (song.now.s + lead(ground())) % TURN * SLOW; if (Math.abs(t - o.t) > .08) o.set(t); };

  const live = () => $("#explorer").classList.contains("live"), may = () => want && !held && !document.hidden && !live();
  const settle = () => { // sound or silence, always with a short fade. In silence the clock of the audio stops, so the tune goes on from the same note
    const on = may(); if (on !== sound) { sound = on; clearTimeout(rest); if (on) { ac.resume(); due = performance.now() + 500; vol.gain.cancelScheduledValues(0); vol.gain.setTargetAtTime(film ? FILM : LOW, ac.currentTime, .25); } else if (ac) { vol.gain.cancelScheduledValues(0); vol.gain.setTargetAtTime(0, ac.currentTime, .07); rest = setTimeout(() => ac.suspend(), 260); } } show();
  };
  const begin = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "playback" }); kit = parts(ac); desk = ac.createGain(); vol = ac.createGain(); vol.gain.value = 0; ears = ac.createAnalyser(); ears.fftSize = 2048; ears.smoothingTimeConstant = .7; desk.connect(vol).connect(ac.destination); desk.connect(ears); } ac.resume(); };
  const press = () => { if (live()) return; if (want && !held) want = false; else { begin(); want = true; held = false; if (!song) { if (film) cue(); else song = start(0, 0); } } settle(); };

  // in the film of Tremi, the second tune: its drums come in with the S wave
  const AHEAD = TURN, cue = () => { const o = window.ORIGIN; song = start(1, (o.t + AHEAD) % long(1) / LIST[1].step); };
  const reel = on => { if (on === film) return; if (on) { film = true; before = held; held = false; if (song) { kept = song.now; song.stop(); song = null; if (want) cue(); } } else { film = false; held = before; if (song) { song.stop(); song = null; } if (ac && want) { const k = kept || { i: 0, s: 0 }; song = start(k.i, Math.floor(k.s / TURN) * LIST[k.i].phrase); } kept = null; } if (sound) vol.gain.setTargetAtTime(film ? FILM : LOW, ac.currentTime, .3); settle(); };

  // ---- what is playing, in the top right corner -------------------------------------------------------------------------------------------------------------------
  const box = $("#tune"), button = box.querySelector("button"), name = box.querySelector("b"), what = box.querySelector("small"), bars = [...box.querySelectorAll("rect")], ring = box.querySelector(".done"), sets = new Set(); let text = "", typed = 0, closing = 0, heard = null, letters = [], past = [], flip = 1, usual = 0;
  const show = () => {
    const on = sound && song, shut = live(), title = on ? LIST[song.now.i].name : ""; box.classList.toggle("on", !!on); button.setAttribute("aria-pressed", !!on); button.disabled = shut; button.title = shut ? "The explorer has its own music" : on ? "Stop the music" : "Play the music"; for (const b of sets) b.textContent = on ? "Mute" : "Play music";
    what.textContent = on ? "Now playing" : "Music"; if (title !== text) { text = title; typed = calm ? text.length : 0; past = []; letters = calm ? [] : [...text].map(c => { const e = document.createElement("i"); e.textContent = c === " " ? "\u00a0" : c; return e; }); name.replaceChildren(...(calm ? [text] : letters)); box.querySelector(".aloud").textContent = text && "Now playing: " + text; box.classList.toggle("fresh", !!text); clearTimeout(closing); closing = setTimeout(() => box.classList.remove("fresh"), 7000); }
  };
  // The name is a record too: each note, against the usual loudness, enters by its first letter and travels to the last one, up and down by turns. A new name comes in through a broken channel
  const noise = "#/=+-XZKWMEH", wavy = new Float32Array(2048), write = () => {
    ears.getFloatTimeDomainData(wavy); let m = 0; for (const x of wavy) m += x * x; m = Math.sqrt(m / wavy.length); usual += (m - usual) * (usual ? .05 : 1); past.unshift((flip = -flip) * Math.min(1, Math.max(0, m / (usual || 1) - .86) * 1.9)); past.length = Math.min(past.length, letters.length); if (typed < text.length + 5) typed += 1.5;
    letters.forEach((e, i) => { const y = Math.round(3 * (past[i] || 0)), raw = text[i] === " " ? "\u00a0" : text[i], torn = i > typed - 5 && i <= typed; e.textContent = i > typed ? "\u00a0" : torn ? noise[Math.random() * noise.length | 0] : raw; e.style.transform = torn ? `translate(${Math.round(Math.random() * 6 - 3)}px,${Math.round(Math.random() * 4 - 2)}px)` : y ? `translateY(${y}px)` : ""; e.className = torn || Math.abs(y) > 2 ? "hit" : ""; });
  };
  const beat = () => { // twelve times a second: the letters of the name, the bars and the ring
    if (!sound || !song || document.hidden) { if (heard) { heard = null; bars.forEach(b => b.setAttribute("transform", "scale(1 .17)")); } return; } const { i, s } = song.now; if (LIST[i].name !== text) show(); ring.style.strokeDasharray = (100 * s / long(i)).toFixed(1) + " 200"; if (calm || film) return; write();
    heard ||= new Uint8Array(ears.frequencyBinCount); ears.getByteFrequencyData(heard); const hzs = ac.sampleRate / ears.fftSize; [60, 130, 270, 520, 1000, 2000].forEach((f, k, all) => { if (!bars[k]) return; const a = Math.max(1, Math.round(f / hzs)), z = Math.max(a + 1, Math.round(all[k + 1] / hzs)); let m = 0; for (let j = a; j < z; j++) m = Math.max(m, heard[j]); bars[k].setAttribute("transform", `scale(1 ${(Math.max(1, Math.round(6 * Math.min(1, Math.max(0, (m - 110) / 120)))) / 6).toFixed(2)})`); });
  };
  button.addEventListener("click", press); document.addEventListener("visibilitychange", settle); new MutationObserver(settle).observe($("#explorer"), { attributes: true, attributeFilter: ["class"] });
  setInterval(() => { // the pause button of the page also stops the music, and a press of its own button brings it back
    const run = film ? window.ORIGIN.run : page().run; if (seen !== null && run !== seen && want) { held = !run; settle(); } seen = run; beat(); if (sound) { const first = due && performance.now() > due; if (first) due = 0; meet(first); }
    if (film) { const t = window.ORIGIN.t; if (song && mark > 20 && t < 1) { song.stop(); cue(); } mark = t; }                      // the film starts again, and its music with it
  }, 84);
  box.hidden = false; show();
  return { press, film(on) { seen = null; reel(on); }, button() { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.addEventListener("click", press); sets.add(b); show(); return b; }, LIST, rig, parts, lead, get state() { return { want, held, sound, film, song: song && song.now, ac: ac && ac.state, level: vol && vol.gain.value }; } };
})();
