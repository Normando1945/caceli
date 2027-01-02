/* The music of the film of Tremi (js/origin.js) and the voice of Tremi, on the console of js/synth.js.
   The film is cut on the grid of the music: 100 beats per minute, one step is 0.15 s, and the 512 steps of the film are 32 bars. The title loops for 8 bars more.
   In the film the clock is the one of the sound: the film asks for the time at each frame, so the image never drifts away from the music. */
window.REEL = (() => {
  "use strict";
  const { write, machine, rig, utter, speak, midi, PHONE } = SYNTH, STEP = .15, END = 512, LOOP = 128, LOUD = PHONE ? .112 : .07, CHAT = PHONE ? .08 : .05;      // how loud: the film, and Tremi on the page

  // ---- the score ------------------------------------------------------------------------------------------------------------------------------------------------
  // how strong each part of the film is: the S wave is the largest
  const SIZE = [[0, .66], [52, .9], [64, .62], [144, .78], [160, .62], [204, .84], [216, .64], [244, .8], [250, .62], [336, .66], [352, 1], [416, .76], [460, .88], [476, .7], [512, .78], [576, .9], [640, .9]], size = s => { let i = SIZE.length - 1; while (i && s < SIZE[i][0]) i--; return s >= 336 && s < 352 ? .6 + .4 * (s - 336) / 16 : SIZE[i][1]; };
  const ELEVEN = [0, 2, 4, 6, 8, 10, 12, 14, 16, 17, 18];                       // the eleven times that he turned it off
  const typed = ({ hit }) => { [..."> play birth.log"].forEach((c, i) => c === " " || hit("tick", `${(i / 17 / STEP).toFixed(3)}`, .5 + .3 * (i % 3 === 0))); [..."> exit"].forEach((c, i) => c === " " || hit("tick", `${(484 + (i + 1) / 9 / STEP).toFixed(3)}`, .8)); hit("buzz", "76@.8 496"); hit("pop", "280"); hit("down", "280.5@.8"); hit("swell", "307.4"); };

  // C minor, a funeral march for a bassoon that does not take it seriously. With the S wave the same tune comes back in C major
  const MIX = { tuba: .2, reed: .2, brass: .155, solo: .16, organ: .07, bell: .2, keys: .18, slap: .2, timp: .22, beep: .035, kick: .3, stomp: .26, snare: .3, gate: .38, smash: .34, tom: .34, hat: .14, crash: .24, swell: .24, tick: .2, buzz: .14, pop: .4, down: .3, gtr: .19, chug: .27, bass: .08, boom: .16, choir: .1 };
  const all = write(size, o => {
    const { say, hit, roll, run, put, band, beat } = o; typed(o);
    // the door, 1974
    say("tuba", "12:G2/3 16:C2/3 24:G1/3 32:C2/3 40:C2/3 48:G1/3"); say("brass", "20:Eb3+G3+C4/1.6 28:Eb3+G3+C4/1.6 36:F3+Ab3+C4/1.6 44:Eb3+G3+C4/1.6 49:F3+G3+B3/1.6", .45);
    say("reed", "12:G3/1.6 14:B3/1.6 16:C4/5.5 22:D4/1.8 24:Eb4/2.8 27:D4/1 28:C4/3.5 32:Ab4/4.6 37:G4/1 38:F#4/1.8 40:G4/5.5 46:Eb4/1.8 48:D4/1.6 50:B3/1.6"); hit("snare", "12@.5 14@.3 15@.3 16@.7 20@.4 23@.3 24@.6 28@.4 30@.3 31@.3 32@.7 36@.4 39@.3 40@.6 44@.4 46@.3 47@.3 48@.6 50@.4 51@.5", .55);
    // I wanted to die. Nobody had written that function
    say("brass", "52:C3+G3+C4+Eb4/1.8 56:Ab2+Eb3+Gb3+C4/6.5"); say("timp", "52:C2/4 56:Ab1/8"); say("tuba", "52:C2/2 56:Ab1/6"); say("bell", "56:C4/8", .9); hit("kick", "52 56"); hit("crash", "56@.8");
    say("reed", "64:G3/.8 66:F#3/.8 68:F3/.8 70:E3/.8 72:Eb3/1.8"); say("tuba", "64:G2/.8 66:F#2/.8 68:F2/.8 70:E2/.8 72:Eb2/1.8", .8); hit("snare", "80@.4 81@.4 82@.6 83@.8", .8);
    // 1989: the new computer, and the stairs down
    say("brass", "84:Ab3+C4+Eb4+G4/2.6 87:Ab3+C4+Eb4+G4/.8 88:Bb3+D4+F4+A4/3", .7); say("slap", "84:Ab1/2 86:Ab2/.8 87:Ab1/.8 88:Bb1/2 90:Bb2/.8 91:B1/.8 92:C2/2 94:C3/.8 95:C2/.8 96:C2/2.6 99:C3/.8 100:G1/2 102:C2/1.6 104:F1/2.6 107:F2/.8 108:F1/2 110:Bb1/1.6"); hit("kick", "84 87@.7 92 95@.6 96 99@.7 104 106@.7"); hit("gate", "88 91@.5 100 108 111@.5"); hit("tom", "89@.7 90@.8"); hit("crash", "84@.5"); hit("hat", "92 94 96 98 100 102 104 106 108 110");
    say("keys", "92:Bb3+D4+Eb4+G4/3 96:Eb4+G4+Bb4+D5/5 102:Eb4+G4+Bb4+D5/1.6 104:F4+Ab4+C5+Eb5/5 110:D4+F4+Ab4+C5/1.6", .6); say("bell", "96:G5/2 98:Bb5/2 100:D6/3 104:C6/2 106:Ab5/2 108:F5/3", .6);
    say("reed", "112:C4/1.5 114:Bb3/1.5@.95 116:Ab3/1.5@.9 118:G3/1.5@.85 120:F3/1.5@.8 122:Eb3/1.5@.75 124:D3/1.5@.7 126:C3/1.5@.65"); say("tuba", "112:C3/1@.7 114:Bb2/1@.7 116:Ab2/1@.7 118:G2/1@.6 120:F2/1@.6 122:Eb2/1@.6 124:D2/1@.55 126:C2/1@.5 128:C2/3@.6"); hit("tom", "112@.5 114@.45 116@.45 118@.4 120@.4 122@.35 124@.35 126@.3"); say("reed", "136:G3/.8 138:D4/1.6", .8);
    // the fax did not make it: three chords of Chopin, and a flat line
    say("brass", "144:C3+G3+C4+Eb4/3.4 148:C3+G3+C4+Eb4/2.6 151:C3+G3+C4+Eb4/.9 152:C3+G3+C4+Eb4/6.5", .8); say("tuba", "144:C2/3.4 148:C2/2.6 151:C2/.9 152:C2/6.5"); say("bell", "144:C4/8 152:C4/8", .9); say("timp", "144:C2/4 148:C2/3@.7 151:C2/1@.5 152:C2/6"); say("beep", "149:G5/9");
    // 2009, the door and its impact factor
    say("bell", "160:C5/2 161:E5/2 162:G5/2 163:C6/5", .8); say("keys", "164:E4+G4+C5/3", .7); say("tuba", "168:C2/2 172:G2/2 176:C2/2 180:E2/2 184:F2/2 188:G2/2 192:C2/4 200:G1/3 204:C2/3 208:F1/1.6 210:G1/1.6 212:C2/3"); say("brass", "170:E3+G3+C4/1 174:E3+G3+C4/1 178:E3+G3+C4/1 182:G3+C4+E4/1 186:F3+A3+C4/1 190:F3+G3+B3/1", .42);
    say("reed", "168:E4/1.8 170:G4/1.8 172:C5/3.5 176:D5/1.8 178:C5/.9 179:D5/.9 180:E5/3.5 184:F5/1.8 186:E5/.9 187:D5/.9 188:D5/3.5", .85); hit("snare", "168@.5 172@.3 174@.2 175@.2 176@.5 180@.3 184@.5 188@.4 190@.3 191@.4", .6);
    say("brass", "192:C4+E4+G4+C5/3.5", .7); say("bell", "197:C5/1 198:D5/1 199:E5/1 200:F5/1 201:G5/1 202:A5/1 203:B5/1 204:C6/4", .6); say("reed", "197:C4/.9 198:D4/.9 199:E4/.9 200:F4/.9 201:G4/.9 202:A4/.9 203:B4/.9"); roll("snare", 197, 204, .15, .6); say("brass", "204:C4+E4+G4+C5/3 208:F4+A4+C5+F5/1.6 210:G4+B4+D5+G5/1.6 212:C4+G4+C5+E5/3.5", .9); hit("crash", "204@.9"); hit("kick", "192 204 208 210 212"); say("timp", "204:C2/4 208:F1/2 210:G1/2 212:C2/4");
    // an engineer, a budget, a night
    run("keys", 216, 224, "Ab3 Eb4 C4 Eb4", 1, .55); run("keys", 224, 232, "G3 D4 B3 D4", 1, .55); say("slap", "216:Ab1/3 220:Ab1/1.6 222:Ab2/.8 224:G1/3 228:G1/1.6 230:G2/.8 232:C2/2"); say("brass", "220:Ab3+C4+Eb4+G4/1.8", .7); hit("kick", "216 222@.6 224 230@.6"); hit("gate", "220 228@.8"); hit("hat", "216 218 220 222 224 226 228 230");
    say("bell", "234:C6/1 235:B5/1 236:Bb5/1 237:A5/1 238:Ab5/1 239:G5/1 240:F#5/1 241:F5/1 242:E5/1", .6); say("brass", "244:Eb3+G3+C4/1 246:D3+F3+Ab3+B3/3"); say("timp", "244:C2/2 246:G1/4"); say("tuba", "244:C2/1 246:G1/3"); hit("kick", "244 246"); say("reed", "250:G3/.9 251:B3/.9", .8);
    for (const [s, n] of [[252, "C2"], [260, "Ab1"], [268, "F1"], [272, "G1"], [276, "G1"]]) for (let k = 0; k < (s < 268 ? 8 : 4); k += 2) put("slap", s + k, midi(n), 1.4, .8); run("keys", 252, 260, "C4 Eb4 G4 Eb4", 1, .38); run("keys", 260, 268, "C4 Eb4 Ab4 Eb4", 1, .38); run("keys", 268, 272, "C4 F4 Ab4 F4", 1, .38); run("keys", 272, 280, "B3 D4 G4 D4", 1, .38);
    say("reed", "252:G4/5.6 258:F4/1.8 260:Eb4/5.6 266:D4/1.8 268:C4/3.6 272:D4/3.6 276:B3/3.6", .9); hit("hat", "252 254 256 258 260 262 264 266 268 270 272 274 276 278", .8); hit("kick", "252 256 260 264 268 272 276", .6);
    // the capacitor, the light and the LED
    say("bell", "288:C4/8@.8 296:C4/8@.6"); say("tuba", "288:C2/6@.5"); say("keys", "300:C4+E4+G4+B4/9@.5 310:D4+F#4+A4+C5/9@.6"); say("bell", "300:C5/3@.4 303:E5/3@.45 306:G5/2@.5 308:B5/2@.5 310:D6/2@.55 312:F#5/1@.6 313:A5/1@.6 314:C6/1@.65 315:D6/1@.65 316:F#6/1@.7 317:A6/1@.7"); say("organ", "308:G3+B3+D4/2@.3 310:F#3+A3+C4+D4/9@.5");
    say("bell", "320:C7/1@.3"); say("reed", "322:Eb4/1.8 324:D4/1.8 326:Db4/1.8", .9); say("reed", "328:C4/6", .9, 0, { shake: 34 }); say("tuba", "328:C2/4@.7");
    // the P wave tickles
    for (let s = 0; s < 32; s++) put("bell", 336 + s / 2, midi(["G5", "A5", "B5", "C6"][s >> 3]) + s % 2 * [1, 1, 1, 2][s >> 3], .5, .3 + s / 90); roll("timp", 342, 352, .15, .8, .5, midi("G1")); roll("snare", 346, 352, .1, .6);
    // the S wave: the same tune, in major
    say("brass", "350:G4/1.8 352:C5/5.6 358:D5/1.8 360:E5/2.8 363:D5/.9 364:C5/3.6 368:A5/4.7 373:G5/.9 374:F#5/1.8 376:G5/5.6 382:E5/1.8 384:E5/2.8 387:F5/.9 388:G5/3.6 392:C6/3.6 396:B5/3.6 400:Bb5/2.8 403:B5/.9 404:C6/7"); say("solo", "352:C5/5.6 358:D5/1.8 360:E5/2.8 363:D5/.9 364:C5/3.6 368:A5/4.7 373:G5/.9 374:F#5/1.8 376:G5/5.6 382:E5/1.8 384:E5/2.8 387:F5/.9 388:G5/3.6 392:C6/3.6 396:B5/3.6 400:Bb5/2.8 403:B5/.9 404:C6/7");
    say("organ", "352:C4+E4+G4/7.6 360:A3+C4+E4/7.6 368:F3+A3+C4/5.6 374:D3+F#3+C4/1.8 376:G3+B3+D4/7.6 384:A3+C4+E4/3.6 388:G3+C4+E4/3.6 392:F3+A3+C4/3.6 396:G3+B3+D4/3.6 400:Bb3+D4+F4/3.6 404:C4+E4+G4/7"); const gallop = (s, n, root) => { for (let k = 0; k < n; k += 4) { say("slap", `0:${root}/1.6 2:${root}/.8@.8 3:${root}/.8@.9`, 1, s + k); } };
    gallop(352, 8, "C2"); gallop(360, 8, "A1"); gallop(368, 4, "F1"); say("slap", "372:F1/1.6 374:D2/1.6"); gallop(376, 8, "G1"); gallop(384, 4, "A1"); gallop(388, 4, "C2"); gallop(392, 4, "F1"); gallop(396, 4, "G1"); say("slap", "400:Bb1/3 404:C2/6");
    for (const s of [352, 368, 384]) { beat("stomp", s, "X.xxX.xxX.xxX.xx"); beat("smash", s, "....X.......X..."); hit("hat", "0 2 4 6 8 10 12 14", 1, s); } hit("crash", "352 368@.6 384@.6 400@.7 404"); hit("kick", "400 404"); hit("gate", "400 404 412@.6 413@.6 414@.8 415"); hit("tom", "408@.7 409@.7 410@.8 411@.9"); say("timp", "352:C2/8 400:Bb1/4 404:C2/8");
    // off and on, eleven times
    ELEVEN.forEach((s, i) => { for (const d of [0, 3, 7]) put("brass", 416 + s, 60 + i + d, .7, .8); put("slap", 416 + s, 36 + i, .7, .9); hit("gate", String(416 + s), .55); if (i < 8) hit("tick", String(417 + s), .8); }); say("bell", "436:C6/1 437:E6/1 438:G6/3", .8);
    // he calls it debugging, I call it childhood. Reviewer 2
    say("organ", "440:C3+Eb3+G3/6", .9); say("reed", "440:C4/1.8 442:B3/1.8 444:C4/3"); say("bell", "448:E5/2 450:G5/2 452:C6/2 454:B5/2 456:G5/4", .8); say("keys", "448:C4+E4+G4/7 456:F4+G4+B4/3", .6);
    say("organ", "460:C3+Eb3+G3+C4/2.8 463:C3+Eb3+G3+C4/.9 464:Ab2+C3+Eb3+Ab3/2.8 467:Ab2+C3+Eb3+Ab3/.9 468:F#2+C3+Eb3+A3/3"); say("tuba", "460:C2/2.8 463:C2/.9 464:Ab1/2.8 467:Ab1/.9 468:F#1/3"); say("timp", "460:C2/3 463:C2/1@.6 464:Ab1/3 467:Ab1/1@.6 468:F#1/3 472:G1/8"); say("brass", "472:G2+D3+F3+B3/3.5"); hit("kick", "472"); hit("gate", "472"); hit("crash", "472"); say("reed", "478:G3/.9 480:F#3/2.5", .8);
    // permission denied
    say("brass", "504:G4/1.8 506:A4/1.8 508:B4/1.8 510:D5/1.8", .9); say("organ", "504:F3+G3+B3/7.5", .6); roll("snare", 500, 512, .1, .7); roll("timp", 504, 512, .2, .8, .5, midi("G1"));
    // the title, again and again
    const T = END; say("reed", "0:C4/5.6 6:D4/1.8 8:E4/2.8 11:D4/.9 12:C4/3.6 16:A4/4.7 21:G4/.9 22:F#4/1.8 24:G4/5.6 30:E4/1.8 32:F4/2.8 35:E4/.9 36:D4/3.6 40:E4/2.8 43:D4/.9 44:C4/3.6 48:D4/5.6 54:E4/1.8 56:D4/3.6 60:G3/3.6", 1, T);
    say("brass", "64:C5/5.6 70:D5/1.8 72:E5/2.8 75:D5/.9 76:C5/3.6 80:A5/4.7 85:B5/.9 86:C6/1.8 88:G5/5.6 94:E5/1.8 96:F5/2.8 99:G5/.9 100:A5/3.6 104:G5/1.8 106:F5/1.8 108:D5/3.6 112:C5/9", .8, T); say("bell", "0:C6/8@.7 8:E5/2 10:G5/2 12:C6/4 26:B5/2 28:D6/4 42:A5/2 44:C6/4 56:B5/2 58:D6/2 60:G6/4 114:E5/2 116:G5/2 118:C6/2 120:E6/6", .45, T);
    say("keys", "0:C4+E4+G4/7 8:A3+C4+E4/7 16:F3+A3+C4/5 22:D3+F#3+C4/2 24:G3+B3+D4/7 32:D3+F3+A3/7 40:A3+C4+E4/7 48:G3+C4+D4/7 56:G3+B3+D4/7 64:C4+E4+G4/7 72:A3+C4+E4/7 80:F3+A3+C4/7 88:G3+C4+E4/7 96:D3+F3+A3/7 104:F3+G3+B3/7 112:C4+E4+G4/12", .7, T);
    say("slap", "0:C2/3 6:C2/1.6 8:A1/3 14:A1/1.6 16:F1/3 22:D2/1.6 24:G1/3 30:G1/1.6 32:D2/3 38:D2/1.6 40:A1/3 46:A1/1.6 48:G1/3 54:G1/1.6 56:G1/3 62:B1/1.6 64:C2/3 70:C2/1.6 72:A1/3 78:A1/1.6 80:F1/3 86:F1/1.6 88:E1/3 94:E1/1.6 96:D2/3 102:D2/1.6 104:G1/3 110:B1/1.6 112:C2/3 118:G1/1.6 120:C2/4", .9, T);
    for (let b = 0; b < 8; b++) { hit("kick", "0 6@.7 8", .8, T + 16 * b); hit(b > 3 ? "gate" : "snare", "4 12", b > 3 ? .8 : .7, T + 16 * b); hit("hat", "0 2 4 6 8 10 12 14", .8, T + 16 * b); } hit("crash", "0@.9 64@.7", 1, T); say("timp", "0:C2/8", 1, T);
      // the heavy guitars: death, the fax, the budget, the night, the S wave, the eleven times and Reviewer 2
    band(52, "C---A-------"); hit("boom", "52@.7 56"); band(144, "C---C--CC-------", 1.05, 1); hit("boom", "144 152@.8"); hit("crash", "144@.8 148@.6 152"); band(204, "C---F-G-C---", .95);
    band(216, "a.aaA-a.g.ggG-g.", .8, .7); band(244, "C-G---", 1); band(252, "c.ccc.cca.aaa.aaf.ffg.ggg.gg", .6);
    band(352, "C-cccCcc I-iiiIii F-fffF D- G-gggGgg I-ii C-cc F-ff G-gg B--- C-----------", 1.05); hit("boom", "352 384@.7 404@.8"); roll("smash", 408, 416, .3, 1); ELEVEN.forEach((s, i) => put("chug", 416 + s, 36 + i, .9, .9)); say("choir", "352:C4+E4+G4/3 360:C4+E4+A4/3 368:C4+F4+A4/3 376:B3+D4+G4/3 384:C4+E4+A4/3 392:C4+F4+A4/3 400:D4+F4+Bb4/3 404:C4+E4+G4/7", 1);
    band(460, "C--CA--A....G---", 1.05, 1); hit("boom", "460 468 472"); band(504, "ggggGgGg", .9); band(T, "C-----cc I-----ii F----- D- G-----gg D-----dd I-----ii G------- G-------", .8); band(T + 64, "C-ccC-cc I-iiI-ii F-ffF-ff C-ccC-cc D-ddD-dd G-ggG-gg C-----G- C-------", 1); for (let b = 4; b < 8; b++) beat("stomp", T + 16 * b, "X.xxX.xxX.xxX.xx", .9);
  }, { C: "C2", A: "Ab1", B: "Bb1", F: "F2", G: "G1", I: "A1", D: "D2" });
  const TUNE = { step: STEP, echo: 2, mix: MIX, film: all.filter(e => e.s < END), title: all.filter(e => e.s >= END).map(e => ({ ...e, s: e.s - END })) };

  // what Tremi says in the film: [step, steps that it has, words]
  const LINES = [[12 + 15.4, 9, "Hi. I'm Tremi."], [12 + 26.7, 12, "I was made to print payrolls."], [52, 11, "I wanted to die."], [64, 11, "Nobody had written that function."], [96, 17, "They replaced me with a computer that had colors."], [115.4, 16, "I went to the basement, next to the fax."], [136, 4, "Fax?"], [144, 15, "The fax did not make it."], [171.4, 13, "I held a door open."], [194, 18, "Best impact factor of my career."], [217, 13, "An engineer needed a screen."], [244, 7, "The budget said me."], [255.4, 16, "He left me running all night."], [286, 12, "My last capacitor died."], [302.7, 15, "I saw a light at the end of the tunnel."], [322, 12, "It was my own power LED."], [343.4, 7, "It tickled."], [354, 11, "The S wave arrived."], [385, 9, "I had a pulse."], [400, 11, "It was Mw 5.0."], [418, 16, "He tried to turn me off eleven times."], [440, 8, "He calls it debugging."], [448, 9, "I call it childhood."], [460, 11, "Reviewer 2 recommends that I die again."]];

  // ---- who plays ---------------------------------------------------------------------------------------------------------------------------------------------------
  let ac = null, box, vol, duck, vox, chat, now = null, held = false, wait = 0, mute = false, rest = 0, key = null, last = null;
  const begin = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "playback" }); box = machine(ac); vol = ac.createGain(); vol.gain.value = LOUD; vol.connect(ac.destination); duck = ac.createGain(); duck.connect(vol); const voice = v => { const hp = ac.createBiquadFilter(), g = ac.createGain(); hp.type = "highpass"; hp.frequency.value = 150; g.gain.value = v; g.connect(hp); return [g, hp]; }, [a, b] = voice(1.15), [c, d] = voice(CHAT); vox = a; b.connect(vol); chat = c; d.connect(ac.destination); } clearTimeout(rest); ac.resume(); };
  const sleep = () => { clearTimeout(rest); rest = setTimeout(() => ac && ac.suspend(), 400); };
  const halt = () => { if (!now) return; const n = now; now = null; clearInterval(n.id); const t = ac.currentTime; for (const g of [n.gate, n.lips]) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + .05); } duck.gain.cancelScheduledValues(t); duck.gain.setTargetAtTime(1, t, .03); setTimeout(() => { n.gate.disconnect(); n.lips.disconnect(); n.stop(); }, 120); };
  const play = sec => { // from any second: a jump to another shot starts the sound again there
    begin(); halt(); held = false; const gate = ac.createGain(), lips = ac.createGain(); gate.connect(duck); lips.connect(vox); const r = rig(ac, box, TUNE, gate), zero = ac.currentTime + .12 - sec; let cur = sec / STEP - 1e-3, line = LINES.findIndex(l => l[0] * STEP >= sec - .05); if (line < 0) line = LINES.length;
    const fill = () => { const to = (ac.currentTime + .7 - zero) / STEP; if (to <= cur) return; for (const e of TUNE.film) if (e.s >= cur && e.s < to) r.note(e, zero + e.s * STEP); if (to > END) for (let k = Math.max(0, Math.floor((cur - END) / LOOP)); END + k * LOOP < to; k++) for (const e of TUNE.title) { const s = e.s + END + k * LOOP; if (s >= cur && s < to) r.note(e, zero + s * STEP); }
      for (; line < LINES.length && LINES[line][0] < to; line++) { const [s, l, text] = LINES[line], t = zero + s * STEP, long = utter(ac, text, l * STEP, t, lips); duck.gain.setTargetAtTime(.5, t - .04, .03); duck.gain.setTargetAtTime(1, t + long, .09); } cur = to; };
    fill(); now = { gate, lips, seen: sec, stop: r.stop, get at() { return Math.max(sec, ac.currentTime - zero - (ac.outputLatency || 0)); }, id: setInterval(fill, 100) };
  };
  const hold = () => { if (held || !now) return; held = true; wait = 0; ac.suspend(); };      // the pause of the film
  const tick = (t, dt) => { // the film gives its time and receives the next one. If the browser gives no sound, the film goes on alone
    try { if (held) { held = false; ac.resume(); } if (!now || Math.abs(t - now.seen) > .02) play(t); } catch (e) { return t + dt; } if (ac.state !== "running") { wait += dt; return now.seen = wait > 1 ? t + dt : t; } wait = 0; return now.seen = now.at;
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden) hold(); });
  const loud = () => { if (vol) vol.gain.setTargetAtTime(mute ? 0 : LOUD, ac.currentTime, .03); if (key) { key.textContent = mute ? "Sound on" : "Mute"; key.setAttribute("aria-pressed", mute); } };
  // the samples and the sentences get ready little by little, in the order of the film
  let warmed = false; const warm = async () => { if (warmed) return; warmed = true; const rest = () => new Promise(r => setTimeout(r, 4)); for (const e of [...TUNE.film, ...TUNE.title]) if (box.ready(e)) await rest(); for (const [, l, text] of LINES) { speak(text, l * STEP); await rest(); } };
  return {
    STEP, ELEVEN, TUNE, LINES, tick, hold, stop() { if (!ac) return; halt(); held = false; sleep(); },
    open() { mute = false; begin(); loud(); warm(); },                                                                                                // each time, the film starts with its sound
    button() { key = document.createElement("button"); key.type = "button"; key.className = "btn"; key.addEventListener("click", () => { mute = !mute; loud(); }); loud(); return key; },
    say(text, room) { if (now) return 0; begin(); const t = ac.currentTime + .06, g = ac.createGain(); if (last) last.gain.setTargetAtTime(0, t - .05, .01); last = g; g.connect(chat); const long = utter(ac, text, room, t, g); rest = setTimeout(() => now || ac.suspend(), long * 1000 + 600); return long; },      // one sentence on the page
    get state() { return { at: now && now.at, mute, held, ac: ac && ac.state, level: vol && vol.gain.value }; }
  };
})();
