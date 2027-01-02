/* The sound of the page: a console of 16 bits. The tunes (js/music.js) and the film of Tremi (js/reel.js) play on it.
   There are no sound files. Every instrument is a short sample that the browser computes once, at 32 kHz and 16 bits, and then plays at other pitches, as those consoles did. */
window.SYNTH = (() => {
  "use strict";
  const PHONE = matchMedia("(hover: none) and (pointer: coarse)").matches;      // the small speaker of a phone gives almost no bass, so there the sound is raised by what is lost
  const SR = 32000, TAU = 2 * Math.PI, exp = Math.exp, sin = Math.sin, tanh = Math.tanh;
  const KEYS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) throw new Error("note " + n); return KEYS[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (+m[3] + 1); }, hz = m => 440 * 2 ** ((m - 69) / 12);
  const dice = s => () => ((s = s * 16807 % 2147483647) / 1073741823.5) - 1;

  // ---- the samples. A sound that lasts has a start of 0.5 s and a loop where every voice ends a whole number of cycles, so it has no seam --------------
  const draw = (secs, f) => { const n = Math.round(secs * SR), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = f(i / SR, i); return o; };
  const turn = w => w < 90 ? 3 : w < 200 ? 2 : w < 450 ? 1 : .5, apart = w => Math.max(1, Math.round(w * .0045 * turn(w))) / turn(w);                       // the loop in seconds, and the voices some 8 cents apart
  const fm = f => w => { const d = apart(w); return { loop: turn(w), f: w + d / 2, data: draw(.5 + turn(w), t => .5 * (f(TAU * w * t, t, w) + f(TAU * (w + d) * t, t, w))) }; };
  const fade = (secs, f) => w => ({ data: draw(secs, t => f(TAU * w * t, t, w) * Math.min(1, (secs - t) * 20)) });
  // an ensemble reads one cycle, with its harmonics, at several pitches at once; it starts dark and it opens
  const group = (amp, { spread = [0, 1, -1], open = .12, air = 0, quick = 0 } = {}) => w => {
    const N = 2048, cyc = g => { const o = new Float32Array(N), top = Math.min(90, Math.floor(10500 / w)); let m = 0; for (let h = 1; h <= top; h++) { const a = g(h, h * w), p = (h * h * 1.7) % TAU; if (Math.abs(a) < 1e-4) continue; for (let i = 0; i < N; i++) o[i] += a * sin(TAU * h * i / N + p); } for (const x of o) m = Math.max(m, Math.abs(x)); return o.map(x => x / m); };
    const A = cyc((h, f) => amp(h, f) * exp(-f / 900)), B = cyc(amp), noise = dice(77), v = spread.map((d, i) => [(w + d * apart(w)) / SR, (i * .37) % 1]); let n = 0;
    return { loop: turn(w), data: draw(.5 + turn(w), (t, i) => { const k = 1 - exp(-t / open); let y = 0; for (const [d, p] of v) { const x = ((i * d + p) % 1) * N, j = x | 0, q = x - j, z = (j + 1) % N; y += (A[j] + (A[z] - A[j]) * q) * (1 - k) + (B[j] + (B[z] - B[j]) * q) * k; } n += (noise() - n) * .4; return y / v.length + (air ? n * air * (quick ? exp(-t / quick) : 0) : 0); }) };
  };
  const form = (list, f) => list.reduce((s, [c, b, a]) => s + a / (1 + ((f - c) / b) ** 2), .01), I = (a, b, d) => t => b + (a - b) * exp(-t / d);
  const noise = (secs, f, seed = 5) => () => { const r = dice(seed); let lo = 0; return { data: draw(secs, (t, i) => { const x = r(); lo += (x - lo) * .35; return f(t, x, x - lo, lo) * Math.min(1, (secs - t) * 30); }) }; };
  // a guitar: the strings, a distortion and the loudspeaker. It is computed at four times the rate, so the distortion adds no false notes
  const amp = (tones, drive, top, mute) => w => {
    const K = 4, R = SR * K, N = 2048, cyc = new Float32Array(N + 1), secs = mute ? .42 : 1.5, n = Math.round(secs * SR), o = new Float32Array(n), r = dice(97); for (let h = 1; h < 36; h++) for (let i = 0; i <= N; i++) cyc[i] += sin(Math.PI * h * .21) / h * sin(TAU * h * i / N);
    const cell = (type, f, q, db = 0) => { const a = TAU * f / R, c = Math.cos(a), s = sin(a) / (2 * q), A = 10 ** (db / 40), [b0, b1, b2, a0, a1, a2] = type === "low" ? [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + s, -2 * c, 1 - s] : type === "high" ? [(1 + c) / 2, -1 - c, (1 + c) / 2, 1 + s, -2 * c, 1 - s] : [1 + s * A, -2 * c, 1 - s * A, 1 + s / A, -2 * c, 1 - s / A]; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return x => { const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
    const tight = cell("high", 150, .7), box = [cell("high", 78, .8), cell("bell", mute ? 120 : 420, .9, mute ? 5 : -5), cell("bell", 2700, 1, 7), cell("low", top, .9), cell("low", top * 1.25, .6)]; let dull = 0;
    for (let i = 0; i < n * K; i++) { const t = i / R; let x = 0; for (const [m, a] of tones) { const q = (w * m * t) % 1 * N, j = q | 0; x += a * (cyc[j] + (cyc[j + 1] - cyc[j]) * (q - j)); } if (mute) { x *= exp(-t / .13); dull += (x - dull) * (.09 + .5 * exp(-t / .02)); x = dull; } if (t < .012) x += r() * .5 * exp(-t / .004); let y = tanh(drive * tight(x) + .18); for (const f of box) y = f(y); if (i % K === 0) o[i / K] = y * (mute ? exp(-t / .15) * Math.min(1, (secs - t) * 30) : 1); }
    return mute ? { data: o } : { loop: 1, data: o };
  };

  // [samples at these notes, how to make them, rise, fall to, in, release, place, hall]. Two places: it is recorded twice, one at each side
  const wide = [36, 46, 56, 66, 76, 86], low = [24, 34, 44, 54], deep = [30, 35, 40, 45, 50], FIFTH = [[1, 1], [1.5, .9], [2, .45]], KIT = {
    gtr: [deep, amp(FIFTH, 7, 4800), .003, .86, .5, .05, [-.85, .85], .1],
    chug: [deep, amp(FIFTH, 9, 4400, true), .001, 1, 1, .03, [-.85, .85], .05],
    solo: [wide.slice(1), amp([[1, 1.2]], 11, 3600), .006, .9, .5, .07, .1, .4],
    growl: [low, fade(1.5, (p, t) => tanh(2.4 * sin(p / 2 + (4.6 * exp(-t / .2) + 1.1 + .7 * sin(TAU * 7 * t)) * sin(p)) + .5 * sin(p)) * exp(-t / 1.1)), .004, 1, 1, .05, -.1, .15],
    bass: [low, fade(2.2, (p, t) => tanh(1.9 * sin(p + 1.5 * exp(-t / .16) * sin(p)) + .5 * sin(2 * p) * exp(-t / .6)) * exp(-t / 1.8)), .003, 1, 1, .04, 0, .03],
    tuba: [low, fm((p, t) => { const i = I(2.6, 1.1, .16)(t); return .8 * sin(p + i * sin(p)) + .22 * sin(2 * p + .6 * sin(p)); }), .03, .72, .2, .07, 0, .12],
    reed: [wide, fm((p, t) => { const i = 1 - .5 * exp(-t / .05); return .55 * sin(p + .9 * i * sin(p)) + .34 * sin(3 * p + .9 * i * sin(p)) + .24 * sin(5 * p + 1.3 * i * sin(p)); }), .028, .85, .2, .06, -.1, .3],
    brass: [wide, fm((p, t, w) => { const i = Math.min(4.2, 2400 / w) * (1 - exp(-t / .045)) * (.72 + .28 * exp(-t / .3)); return .8 * sin(p + i * sin(p)); }), .022, .78, .25, .08, .12, .3],
    lead: [wide, fm((p, t, w) => Math.tanh(1.7 * sin(p + Math.min(2.6, 1700 / w) * sin(2 * p)) + .5 * sin(p / 1))), .01, .8, .3, .07, -.2, .35],
    organ: [wide, fm(p => .4 * sin(p + .5 * sin(p)) + .28 * sin(2 * p) + .2 * sin(3 * p) + .15 * sin(4 * p) + .1 * sin(6 * p) + .07 * sin(8 * p)), .012, 1, .1, .09, 0, .4],
    bell: [[60, 70, 80, 90], fade(2, (p, t) => .6 * sin(p + 1.9 * exp(-t / .35) * sin(3.5 * p)) * exp(-t / .55) + .25 * sin(2 * p) * exp(-t / .3)), .002, 1, 1, .5, .3, .5],
    keys: [[36, 46, 56, 66, 76], fade(1.8, (p, t) => .6 * sin(p + .9 * exp(-t / .5) * sin(p)) * exp(-t / .9) + .2 * sin(p + .6 * exp(-t / .1) * sin(14 * p)) * exp(-t / .4)), .003, 1, 1, .12, -.3, .3],
    slap: [low, fade(1, (p, t) => .9 * sin(p + 3.4 * exp(-t / .09) * sin(p) + 1.3 * exp(-t / .035) * sin(3 * p)) * exp(-t / .45)), .002, 1, 1, .05, 0, .05],
    strings: [wide, group((h, f) => 1 / h * form([[300, 260, 1], [1100, 700, .8], [2700, 900, .5]], f), { spread: [0, 1, -1, 2, -2], open: .07 }), .07, .9, .3, .16, -.35, .5],
    choir: [wide, group((h, f) => form([[650, 110, 1], [1080, 130, .55], [2650, 220, .18], [3300, 260, .1]], f) / h ** .25, { spread: [0, 1, -1, 2, -2], open: .1 }), .11, 1, .3, .25, 0, .7],
    timp: [[29, 36, 43], fade(1.6, (p, t) => { const q = p * (1 + .05 * exp(-t / .05)); return .7 * sin(q) * exp(-t / .45) + .4 * sin(1.504 * q) * exp(-t / .3) + .25 * sin(1.99 * q) * exp(-t / .2) + .15 * sin(2.44 * q) * exp(-t / .12); }), .002, 1, 1, .3, .05, .5],
    beep: [[72], fm(p => .5 * sin(p)), .01, 1, .1, .03, .1, .1]
  };
  // what has no pitch: [sample, place, hall]
  const DRUMS = {
    stomp: [() => { const r = dice(13); return { data: draw(.3, t => .95 * sin(TAU * (50 * t + 4.4 * (1 - exp(-t / .019)))) * exp(-t / .085) + .32 * sin(TAU * 2900 * t) * exp(-t / .0035) + .3 * r() * exp(-t / .002)) }; }, 0, .02],
    smash: [noise(.42, (t, x, h) => (.55 * h + .4 * x) * exp(-t / .085) + .7 * sin(TAU * (182 * t + 1.1 * (1 - exp(-t / .012)))) * exp(-t / .07), 15), .04, .34],
    open: [noise(.5, (t, x, h) => .6 * h * exp(-t / .16), 23), .32, .06],
    boom: [() => ({ data: draw(1.9, t => tanh(2.2 * sin(TAU * (34 * t + 9 * (1 - exp(-t / .16))))) * exp(-t / .6) * Math.min(1, (1.9 - t) * 4)) }), 0, .25],
    gate: [noise(.3, (t, x, h) => t < .2 ? (.5 * h + .35 * x) * exp(-t / .16) + .5 * sin(TAU * 178 * t) * exp(-t / .05) : 0, 9), .06, .2],
    tom: [() => ({ data: draw(.5, t => sin(TAU * (88 * t + 3 * (1 - exp(-t / .05)))) * exp(-t / .15)) }), -.2, .2],
    kick: [() => ({ data: draw(.4, t => sin(TAU * (46 * t + 5.2 * (1 - exp(-t / .022)))) * exp(-t / .11) + (t < .004 ? .3 : 0)) }), 0, .04],
    snare: [noise(.35, (t, x, h) => (.5 * h + .25 * x) * exp(-t / .075) + .5 * sin(TAU * 196 * t) * exp(-t / .04)), .06, .25],
    hat: [noise(.1, (t, x, h) => .6 * h * exp(-t / .02), 21), .3, .03],
    crash: [noise(2.2, (t, x, h) => .6 * h * exp(-t / .55) * (1 - .6 * exp(-t / .01)), 33), .25, .3],
    swell: [noise(1.9, (t, x, h) => .6 * h * (t / 1.9) ** 3, 35), 0, .3],
    tick: [noise(.03, (t, x, h) => .8 * h * exp(-t / .003) + .4 * sin(TAU * 1900 * t) * exp(-t / .004), 51), .1, .08],
    buzz: [() => ({ data: draw(.42, t => .5 * Math.tanh(3 * sin(TAU * 92.5 * t + 2 * sin(TAU * 185 * t))) * (t < .16 || t > .2 ? 1 : 0) * Math.min(1, (.42 - t) * 60)) }), 0, .1],
    pop: [noise(.3, (t, x, h) => (.9 * x * exp(-t / .006) + .4 * h * exp(-t / .05)), 61), 0, .3],
    down: [() => { let p = 0; return { data: draw(1.9, t => { p += TAU * 392 * exp(-t / .42) / SR; return .6 * sin(p + 1.6 * sin(p)) * Math.min(1, (1.9 - t) * 2); }) }; }, 0, .2]
  };

  // ---- how a score is written: "step:notes/length". A chord joins its notes with +, and @ gives the strength of one note ------------------------------------------
  const write = (size, body, tab = {}) => {
    const list = [], put = (k, s, n, l, v, x) => list.push({ k, s, n, l, v: v * size(s), ...x });
    const say = (k, text, v = 1, at = 0, x) => { for (const w of text.trim().split(/\s+/)) { const m = /^([\d.]+):([^/@]+)\/([\d.]+)(?:@([\d.]+))?$/.exec(w); if (!m) throw new Error(k + " " + w); for (const n of m[2].split("+")) put(k, at + +m[1], midi(n), +m[3], v * (m[4] ? +m[4] : 1), x); } };
    const hit = (k, text, v = 1, at = 0) => { for (const w of text.trim().split(/\s+/)) { const [s, a] = w.split("@"); put(k, at + +s, 0, 1, v * (a ? +a : 1)); } };
    const roll = (k, from, to, v0, v1, each = .5, n = 0) => { for (let s = from; s < to - .01; s += each) put(k, s, n, 1, (v0 + (v1 - v0) * (s - from) / (to - from)) * (Math.round((s - from) / each) % 2 ? .8 : 1)); };
    const run = (k, from, to, notes, l, v, each = 1) => { const q = notes.split(" ").map(midi); for (let s = from, i = 0; s < to - .01; s += each, i++) put(k, s, q[i % q.length], l, v * (i % 4 ? .8 : 1)); };
    // the tab of the guitars, one sign for each step: a small letter is a muted chord, a capital one rings through its dashes, and a point is silence. The bass follows an octave below, and the drum too if asked
    const band = (at, text, v = 1, drum = 0) => { const q = text.replace(/\s/g, ""); for (let i = 0; i < q.length; i++) { if (q[i] === "." || q[i] === "-") continue; const open = q[i] < "a", n = midi(tab[q[i].toUpperCase()]); let l = 1; while (q[i + l] === "-") l++; put(open ? "gtr" : "chug", at + i, n, open ? l - .15 : .9, v * (open ? 1 : i % 4 ? .82 : .95)); put("bass", at + i, n - 12 < 24 ? n : n - 12, open ? l - .2 : .8, v * (open ? 1 : .85)); if (drum) put("stomp", at + i, 0, 1, drum * (open ? 1 : .85)); } };
    // a line of drums: X strong, x normal, o soft, and a comma is almost nothing
    const beat = (k, at, text, v = 1) => { const q = text.replace(/\s/g, ""); for (let i = 0; i < q.length; i++) { const a = { X: 1, x: .8, o: .5, ",": .28 }[q[i]]; if (a) put(k, at + i, 0, 1, v * a); } };
    body({ say, hit, roll, run, put, band, beat }); return list.sort((a, b) => a.s - b.s);
  };

  // ---- the console: it makes each sample once, for every tune, and plays it at the pitch of the note ----------------------------------------------------------------
  const round = d => { let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); return d.map(x => Math.round(x / (m || 1) * 32000) / 32768); }, made = {}, near = (k, n) => KIT[k][0].reduce((a, b) => Math.abs(b - n - 1) < Math.abs(a - n - 1) ? b : a);
  const machine = ac => {
    try { navigator.audioSession.type = "playback"; } catch (e) { /* only Safari has it: there the sound also plays with the silent switch of the iPhone, as a video does */ }
    const buffer = (key, make) => made[key] ||= (() => { const s = make(), d = round(s.data), b = ac.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); return { b, loop: s.loop, f: s.f }; })();
    const L = Math.round(ac.sampleRate * 1.5), hall = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const y = hall.getChannelData(c), r = dice(91 + c * 700); let p = 0, e = 0; for (let i = 0; i < L; i++) { p += (r() - p) * .38; y[i] = p * exp(-i / L * 6) * Math.min(1, i / 200); e += y[i] ** 2; } e = Math.sqrt(e); for (let i = 0; i < L; i++) y[i] /= e; }
    const zone = (k, n) => { const z = near(k, n), w = Math.max(16, 2 * Math.round(hz(z) / 2)), s = buffer(k + z, () => KIT[k][1](w)); return { ...s, rate: hz(n) / (s.f || w) }; };
    return { buffer, hall, zone, ready(e) { const key = e.n ? e.k + near(e.k, e.n) : e.k; if (made[key]) return false; e.n ? zone(e.k, e.n) : buffer(e.k, DRUMS[e.k][0]); return true; } };      // ready: makes the sample of a note, and says if there was something to do
  };
  const rig = (ac, box, tune, out) => { // tune: its mix, the seconds of one step and the steps of its echo
    const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; }, pass = (type, f, q = .6) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }, main = gain(1), tie = ac.createDynamicsCompressor(); tie.threshold.value = -16; tie.ratio.value = 3; tie.knee.value = 10; tie.attack.value = .006; tie.release.value = .16; main.connect(pass("lowpass", 9500)).connect(pass("highpass", 38)).connect(tie).connect(out);
    const send = gain(1), room = ac.createConvolver(); room.normalize = false; room.buffer = box.hall; send.connect(room).connect(gain(.36)).connect(main); const echo = gain(.22), d = ac.createDelay(2), back = gain(.34), dull = pass("lowpass", 3200); d.delayTime.value = tune.step * tune.echo; echo.connect(d); d.connect(dull).connect(back).connect(d); dull.connect(main);
    const bus = {}, lane = (k, x, wet) => bus[k + x] ||= (() => { const g = gain(tune.mix[k] ?? .2), p = ac.createStereoPanner(); p.pan.value = x; g.connect(p).connect(main); const w = gain(wet); g.connect(w).connect(send); if (wet >= .3) w.connect(echo); return g; })();
    const note = (e, t) => {
      if (DRUMS[e.k]) { const s = ac.createBufferSource(), g = gain(e.v), [make, x, wet] = DRUMS[e.k]; s.buffer = box.buffer(e.k, make).b; s.connect(g).connect(lane(e.k, x, wet)); s.start(t); return; }
      const [, , rise, keep, fall, free, place, wet] = KIT[e.k], z = box.zone(e.k, e.n), two = Array.isArray(place); [place].flat().forEach((x, i) => {
        const s = ac.createBufferSource(), g = ac.createGain(), a = t + (i ? .012 : 0), end = a + Math.max(e.l * tune.step, rise + .01); s.buffer = z.b; s.playbackRate.value = z.rate; if (two) s.detune.value = i ? 6 : -4; if (z.loop) { s.loop = true; s.loopStart = .5; s.loopEnd = .5 + z.loop; }
        g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(e.v, a + rise); if (keep < 1) g.gain.setTargetAtTime(e.v * keep, a + rise, fall); g.gain.setTargetAtTime(0, end, free / 2.2);
        const long = e.l * tune.step > .5 && z.loop && !/tuba|organ|beep|gtr/.test(e.k); if (long || e.shake) { const o = ac.createOscillator(), q = ac.createGain(); o.frequency.value = e.shake ? 6 : 5.4; q.gain.setValueAtTime(0, a + .16); q.gain.linearRampToValueAtTime(e.shake || (e.k === "solo" ? 24 : 9), a + .5); o.connect(q).connect(s.detune); o.start(a); o.stop(end + free * 3); }
        s.connect(g).connect(lane(e.k, x, wet)); s.start(a); s.stop(end + free * 3);
      });
    };
    return { note, main, stop() { tie.disconnect(); room.disconnect(); } };
  };

  // ---- the voice. Each letter is five signals of the Baudot code, and the five signals are its sound -------------------------------------------------------------------
  const BAUDOT = { A: "11000", B: "10011", C: "01110", D: "10010", E: "10000", F: "10110", G: "01011", H: "00101", I: "01100", J: "11010", K: "11110", L: "01001", M: "00111", N: "00110", O: "00011", P: "01101", Q: "11101", R: "01010", S: "10100", T: "00001", U: "11100", V: "01111", W: "11001", X: "10111", Y: "10101", Z: "10001" }, FIVE = [0, 3, 5, 7, 10];
  const plan = (text, room, vowel, other, gap) => { // when each letter sounds. room: the seconds that it has
    const t = [], words = text.toUpperCase().replace(/5\.0/g, "FIVE").replace(/2/g, "TWO").split(""); let a = 0; words.forEach((c, i) => { const b = BAUDOT[c]; if (b) { const v = /[AEIOUY]/.test(c), l = v ? vowel : other; t.push({ c, v, b: [...b].map(Number), a, l, word: !BAUDOT[words[i - 1]], last: !BAUDOT[words[i + 1]] }); a += l; } else a += /[.?!:,]/.test(c) ? gap * 2.4 : gap; }); const k = room && a > room ? room / a : 1; for (const q of t) { q.a *= k; q.l *= k; } return { list: t, long: a * k, ask: /\?\s*$/.test(text) };
  };
  const crush = (d, every, levels) => { let y = 0; for (let i = 0; i < d.length; i++) { if (i % every === 0) y = Math.round(d[i] * levels) / levels; d[i] = y; } return d; };
  const talker = (text, room) => { // a saw through three moving bands: signals 1 and 2 open the mouth, 3 to 5 move the tongue
    const { list, long, ask } = plan(text, room, .092, .05, .062), n = Math.ceil((long + .12) * SR), o = new Float32Array(n), r = dice(17), R = [[0, 0], [0, 0], [0, 0]], F = [500, 1400, 2600], amp = [.8, 1, .8], wide = [80, 110, 170]; let edge = 0, p = 0, f = 110, g = 0, h = 0, i = 0, hiss = 0, hp = 0;
    for (let k = 0; k < n; k++) {
      const t = k / SR; while (i < list.length && t >= list[i].a + list[i].l) i++; const q = list[i] && t >= list[i].a ? list[i] : null, u = q ? (t - q.a) / q.l : 0, fall = 1 - .16 * t / long + (ask ? .5 * Math.max(0, t / long - .6) : 0);
      if (q) { const b = q.b, m = b[2] * 4 + b[3] * 2 + b[4]; F[0] += (300 + 150 * (b[0] * 2 + b[1]) - F[0]) * .0035; F[1] += (900 + 235 * m - F[1]) * .0035; F[2] += (2500 + 90 * m - F[2]) * .003; f += (104 * 2 ** (FIVE[(b[0] + 2 * b[1] + m) % 5] / 12) * fall - f) * .006; }
      const want = q ? q.v ? 1 : /[MNLRWYJV]/.test(q.c) ? .6 : u < .45 ? .04 : .5 : 0, s = q && /[SZXCFHTKPQ]/.test(q.c) ? (/[SZXCFH]/.test(q.c) ? .5 : u > .4 && u < .75 ? .8 : 0) : 0; g += (want - g) * .006; h += (s - h) * .012; p = (p + f / SR) % 1; const saw = 2 * p - 1 - (p > .5 ? .3 : 0), x = saw * g; let y = 0;
      for (let j = 0; j < 3; j++) { const e = exp(-Math.PI * wide[j] / SR), c = 2 * e * Math.cos(TAU * F[j] / SR), z = (1 - e) * 1.6 * x + c * R[j][0] - e * e * R[j][1]; R[j][1] = R[j][0]; R[j][0] = z; y += z * amp[j]; } const w = r(); hiss += (w - hiss) * .5; hp = w - hiss; o[k] = y - .72 * edge + hp * h * .3; edge = y;
    }
    const c = Math.round(SR * .0065); for (let k = n - 1; k >= c; k--) o[k] += .55 * o[k - c]; return { data: o, every: 3, levels: 190, long };                       // a short tube: the metal of the voice
    };
  const speech = {}, speak = (text, room) => speech[text + room] ||= (() => { const v = talker(text, room); let m = 0, e = 0; for (const x of v.data) { m = Math.max(m, Math.abs(x)); e += x * x; } e = Math.sqrt(e / v.data.length); const k = Math.min(.95 / m, .16 / e); return { long: v.long, data: crush(v.data.map(x => Math.max(-1, Math.min(1, x * k))), v.every, v.levels) }; })();
  const utter = (ac, text, room, t, out) => { const q = speak(text, room), b = ac.createBuffer(1, q.data.length, SR), s = ac.createBufferSource(); b.copyToChannel(q.data, 0); s.buffer = b; s.connect(out); s.start(t); return q.long; };

  return { PHONE, KIT, DRUMS, SR, write, machine, rig, speak, utter, midi, hz };
})();
