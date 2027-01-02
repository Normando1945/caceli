/* The music of the page: two tunes of heavy metal for a console of 16 bits (js/synth.js), which take turns.
   One phrase lasts 17.45 s, the same as one turn of the earthquake of the cover, and the guitars fall with its largest motion.
   It is silent until someone asks for it. It also stops with the pause button, with the page out of view, with the explorer open and with the film of Tremi, which has its own music. */
window.MUSIC = (() => {
  "use strict";
  const $ = s => document.querySelector(s), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, LOW = .034, DT = .0440891, SLOW = .55;      // how loud, under the reading; the step of the records of the cover and its slow motion

  // ---- the two tunes. Six phrases each, and every phrase has eight bars at 110 beats per minute. The third bar of a phrase is the largest motion of the earthquake of the cover ----
  const TURN = 192 / 11, tune = (name, bar, mix, tab, size, body) => { const phrase = bar * 8, steps = phrase * 6, at = Array.from({ length: steps }, () => []); for (const e of SYNTH.write(s => size[Math.min(5, Math.floor(s / phrase))], o => { for (let p = 0; p < 6; p++) body[p](o, p * phrase, bar); }, tab)) at[Math.floor(e.s)].push(e); return { name, phrase, steps, step: TURN / phrase, echo: bar / 4, mix, at }; };

  // D minor in triplets, the gallop of the old heroic metal: a riff that runs, and a theme for brass and a lead guitar over a double drum
  const RUN = "d.dd.dd.dF-G d.dd.dd.dA-G d.dd.dd.dF-G B--b.bC--c.c", HERO = "0:A4/2.8 3:D5/2.8 6:F5/4.8 11:E5/.9 12:D5/5.6 18:F5/2.8 21:Bb5/2.8 24:A5/7.6 32:G5/.9 33:F5/2.8 36:G5/8.6 45:E5/1.8 47:C5/.9 48:F5/2.8 51:E5/1.8 53:F5/.9 54:A5/5.6 60:Bb5/2.8 63:A5/1.8 65:Bb5/.9 66:D6/4.8 71:C6/.9 72:Bb5/5.6 78:A5/2.8 81:G5/2.8 84:A5/8.6 93:C#5/1.8 95:E5/.9";
  const THIRD = "0:F4/2.8 3:F4/2.8 6:A4/4.8 11:G4/.9 12:F4/5.6 18:D5/2.8 21:D5/2.8 24:C5/7.6 32:Bb4/.9 33:A4/2.8 36:E5/8.6 45:C5/1.8 47:G4/.9 48:A4/2.8 51:G4/1.8 53:A4/.9 54:D5/5.6 60:F5/2.8 63:F5/1.8 65:F5/.9 66:Bb5/4.8 71:A5/.9 72:G5/5.6 78:D5/2.8 81:D5/2.8 84:E5/8.6 93:A4/1.8 95:C#5/.9", down = s => s.replace(/([A-G][#b]?)(\d)/g, (m, n, k) => n + (k - 1));
  const FOUR = ["D5 F5 A5 F5 D5 A4", "D5 F5 Bb5 F5 D5 Bb4", "C5 F5 A5 F5 C5 A4", "C5 E5 G5 E5 C5 G4"], arps = (run, at, list, v) => list.forEach((q, i) => run("strings", at + 12 * i, at + 12 * i + 12, q, .85, v));
  const grid = tune("The Fellowship of the Grid", 12, { gtr: .2, chug: .34, bass: .085, solo: .125, brass: .075, strings: .1, choir: .12, stomp: .24, smash: .34, tom: .3, hat: .17, open: .16, crash: .2, swell: .26, boom: .13 }, { D: "D2", F: "F2", G: "G2", A: "A2", B: "Bb1", C: "C2", E: "Eb2" }, [.92, .9, 1, .86, 1.06, .92], [
    ({ say, hit, roll, band, beat }, p) => { // the ground gets ready, and the riff falls with the largest motion
      band(p, "D----------- A-----------", .85); hit("crash", "0", 1, p); hit("boom", "0@.7 24", 1, p); say("brass", "0:D3+A3/5.6 6:F3+C4/5.6 12:G3+D4/5.6 18:A3+E4/5.6", .8, p); say("solo", "18:A4/.9 19:C#5/.9 20:D5/.9 21:E5/.9 22:F5/.9 23:G5/.9", .8, p); beat("tom", p, "x..x..x.xx.x x.xx.xx.xxxx", .8); beat("stomp", p, "X.....x..... X..x..x.x.xx", .8); roll("smash", p + 18, p + 24, .2, .75); hit("swell", "13.5", 1, p);
      band(p + 24, RUN); band(p + 72, "d.dd.dd.dF-G B--b.bC--c.c"); hit("crash", "24 48@.6 72@.8", 1, p); for (let b = 2; b < 8; b++) { beat("stomp", p + 12 * b, "X.xx.xx.xx.x"); beat("smash", p + 12 * b, "...X.....X.."); beat("hat", p + 12 * b, "X.xX.xX.xX.x"); } beat("tom", p + 90, "..xxxx", .9); say("brass", "24:D4/8.6 33:F4/1.8 35:G4/.9 36:A4/8.6 45:G4/2.8 48:D4/8.6 57:F4/1.8 59:G4/.9 60:Bb4/5.6 66:C5/5.6 72:D5/8.6 81:F5/1.8 83:G5/.9 84:F5/5.6 90:E5/5.6", .8, p);
    },
    ({ say, hit, run, band, beat }, p) => { // the lead guitar speaks over the riff
      band(p, RUN + RUN); hit("crash", "0 48@.8", 1, p); for (let b = 0; b < 8; b++) { beat("stomp", p + 12 * b, b % 4 === 3 ? "X..x.xX..x.x" : "X.xx.x..xx.x"); beat("smash", p + 12 * b, b === 7 ? "...X...xXXXX" : "...X.....X.."); beat("hat", p + 12 * b, "X.xX.xX.xX.x"); beat("open", p + 12 * b, "...........x", .7); }
      say("solo", "0:D4/2.8 3:F4/1.8 5:G4/.9 6:A4/5.6 12:A4/1.8 14:G4/.9 15:F4/1.8 17:E4/.9 18:F4/2.8 21:E4/2.8 24:D4/2.8 27:F4/1.8 29:G4/.9 30:A4/2.8 33:C5/2.8 36:Bb4/5.6 42:C5/5.6 48:D5/5.6 54:C5/1.8 56:Bb4/.9 57:A4/2.8 60:A4/1.8 62:Bb4/.9 63:A4/1.8 65:G4/.9 66:A4/5.2 72:F4/1.8 74:G4/.9 75:A4/2.8 78:D5/2.8 81:F5/2.8 84:F5/2.8 87:D5/2.8 90:E5/1.8 92:F5/.9 93:G5/1.8 95:E5/.9", 1, p); arps(run, p + 48, ["D5 A4 F4 D4 F4 A4", "D5 A4 F4 D4 F4 A4", "D5 A4 F4 D4 F4 A4", "D5 Bb4 F4 E5 C5 G4"], .7);
    },
    ({ say, hit, run, band, beat }, p) => { // the theme
      band(p, "D-----d.dd.d B-----b.bb.b F-----f.ff.f C-----c.cc.c D-----d.dd.d B-----b.bb.b G-----g.gg.g A-----a.aa.a"); hit("crash", "0 24@.7 48@.9 72@.7", 1, p); hit("boom", "0@.8", 1, p); for (let b = 0; b < 8; b++) { beat("stomp", p + 12 * b, "X.xx.xx.xx.x"); beat("smash", p + 12 * b, b === 7 ? "...X..x.xXXX" : "...X.....X.."); beat("hat", p + 12 * b, "X..X..X..X.."); }
      say("solo", HERO, 1, p); say("brass", down(HERO), 1, p); arps(run, p, [...FOUR, FOUR[0], FOUR[1], "D5 G5 Bb5 G5 D5 Bb4", "C#5 E5 A5 E5 C#5 A4"], .6);
    },
    ({ say, hit, roll, run, band, beat }, p) => { // half the speed and twice the weight, and a run of the lead to get out
      band(p, "D-----..d.dd E--------D-- D-----..d.dd G--F--E--C--", 1, 1); band(p + 48, "B-----..b.bb C-----..c.cc A----------- A--a.aaaaaaa"); hit("crash", "0 12@.7 24 36@.7 48 60@.8 72", 1, p); hit("boom", "0 24 48@.8 72", 1, p); for (let b = 0; b < 6; b++) { beat("smash", p + 12 * b, "......X....."); beat("open", p + 12 * b, "x..x..x..x.."); } beat("stomp", p + 48, "X.......x.xx X.......x.xx X..x..x..x.x XxxXxxXxxXxx"); beat("tom", p + 33, "x.x"); beat("tom", p + 78, "x.xx.x", .9);
      say("brass", "0:D4/5.6 6:A3/5.6 12:Bb3/5.6 18:G3/5.6 24:D4/5.6 30:F4/5.6 36:G4/2.8 39:F4/2.8 42:Eb4/2.8 45:C4/2.8 48:D4+F4/11 60:E4+G4/11 72:E4+A4/11 84:E4+A4/11", 1, p); run("solo", p + 48, p + 60, "D5 F5 Bb5 F5 D5 Bb4", .9, .9); run("solo", p + 60, p + 72, "E5 G5 C6 G5 E5 C5", .9, .9); run("solo", p + 72, p + 84, "C#5 E5 A5 E5", .45, .85, .5); run("solo", p + 84, p + 96, "A4 Bb4 C#5 D5 E5 F5 G5 A5 Bb5 C#6 D6 E6", .9, 1); roll("smash", p + 84, p + 96, .25, .95); hit("swell", "85.5", 1, p);
    },
    ({ say, hit, run, band, beat }, p) => { // the theme again, with everybody
      band(p, "D-----d.dd.d B-----b.bb.b F-----f.ff.f C-----c.cc.c D-----d.dd.d B-----b.bb.b G-----g.gg.g A--A--A--A--"); hit("crash", "0 12@.6 24@.9 36@.6 48 60@.6 72@.9 84 87@.8 90@.8 93@.8", 1, p); hit("boom", "0 48@.8", 1, p); for (let b = 0; b < 8; b++) { beat("stomp", p + 12 * b, b === 7 ? "X.xX.xX.xX.x" : "XxxXxxXxxXxx"); beat("smash", p + 12 * b, b === 7 ? "X..X..X..XXX" : "...X.....X.."); beat("hat", p + 12 * b, "X..X..X..X.."); }
      say("solo", HERO, 1.05, p); say("solo", THIRD, .7, p); say("brass", down(HERO), 1.05, p); arps(run, p, [...FOUR, FOUR[0], FOUR[1], "D5 G5 Bb5 G5 D5 Bb4", "C#5 E5 A5 E5 C#5 A4"], .8); say("choir", "0:D4+F4+A4/2.8 12:D4+F4+Bb4/2.8 24:C4+F4+A4/2.8 36:C4+E4+G4/2.8 48:D4+F4+A4/2.8 60:D4+F4+Bb4/2.8 72:D4+G4+Bb4/2.8 84:C#4+E4+A4/2 87:C#4+E4+A4/2 90:C#4+E4+A4/2 93:C#4+E4+A4/2", 1, p);
    },
    ({ say, hit, roll, band, beat }, p) => { // home: the riff once more, and the last chord in major
      band(p, RUN); band(p + 48, "B-----b.bb.b C-----c.cc.c D-----------------------"); hit("crash", "0 48 60@.7 72", 1, p); hit("boom", "0@.7 72", 1, p); for (let b = 0; b < 6; b++) { beat("stomp", p + 12 * b, "X.xx.xx.xx.x"); beat("smash", p + 12 * b, b === 5 ? "...X..xxXXXX" : "...X.....X.."); beat("hat", p + 12 * b, "X.xX.xX.xX.x"); } beat("stomp", p + 72, "X....... .... ......x.x.xx"); beat("tom", p + 84, "x..x..x.xx.x", .8); roll("smash", p + 90, p + 96, .15, .6); hit("swell", "85.5@.8", 1, p);
      say("brass", "0:D5/8.6 9:C5/1.8 11:Bb4/.9 12:A4/8.6 21:G4/2.8 24:D5/8.6 33:F5/2.8 36:F5/5.6 42:E5/5.6 48:F5/5.6 54:D5/5.6 60:G5/5.6 66:E5/5.6 72:F#4+A4+D5+F#5/15", .9, p); say("solo", "48:Bb5/5.6 54:F5/5.6 60:C6/5.6 66:G5/5.6 72:A5/15", .9, p); say("strings", "72:D4+F#4+A4+D5/16", 1, p);
    },
  ]);

  // B minor with the flat second and the tritone of the heavy records: low guitars cut with a knife, a machine that growls in the silences, and a dark theme for brass
  const CUT = "bbb.bbb.bb.bC-D- bbb.bbb.bb.bF-E- bbb.bbb.bb.bC-D-", ONE = "0:B4/5.6 6:C#5/1.8 8:D5/5.6 14:C#5/1.8 16:B4/7.6 24:G4/3.6 28:A4/3.6 32:B4/5.6 38:C#5/1.8 40:E5/7.6 48:C#5/5.6 54:B4/1.8 56:A#4/7.6 64:D5/5.6 70:E5/1.8 72:F#5/5.6 78:E5/1.8 80:D5/7.6 88:B4/3.6 92:D5/3.6 96:E5/5.6 102:D5/1.8 104:C5/3.6 108:G5/3.6 112:F#5/8.6 121:E5/.9 122:D5/.9 123:C#5/.9 124:A#4/3.6", up = s => s.replace(/([A-G][#b]?)(\d)/g, (m, n, k) => n + (+k + 1));
  const PACE = ["B", "G", "E", "H", "B", "G", "C", "H"], ride = (band, at, open) => PACE.forEach((c, i) => { const l = c.toLowerCase(); band(at + 16 * i, open ? `${c}---${l}.${l}${l}${l}.${l}${l}${l}.${l}${l}` : `${c}-----${l}${l}${c}---${l}.${l}${l}`); });
  const rule = tune("One Solver to Rule Them All", 16, { gtr: .2, chug: .36, bass: .085, solo: .125, lead: .07, brass: .08, strings: .1, choir: .13, growl: .2, stomp: .24, smash: .35, tom: .32, hat: .17, open: .16, crash: .2, swell: .26, boom: .14, tick: .14, down: .14 }, { B: "B1", C: "C2", D: "D2", E: "E2", F: "F2", H: "F#2", G: "G2" }, [.94, .96, 1, .9, 1.06, .96], [
    ({ say, hit, roll, band, beat }, p) => { // something wakes up under the ground
      say("growl", "0:B1/12 16:B1/6 22:C2/5 28:D2/2 30:F2/2", 1, p); hit("boom", "0 16@.8 32", 1, p); beat("stomp", p, "X..x....X..x.... X..x..x.X.x.xxxx", .85); beat("tick", p, "x.o.x.o.x.o.x.o. xoxoxoxoxoxoxoxo"); say("lead", "8:B4/1.6@.5 10:F5/3@.5 24:B4/1.6@.8 26:F5/5@.9", 1, p); roll("smash", p + 24, p + 32, .15, .85); hit("swell", "18.1", 1, p); hit("down", "0@.7", 1, p);
      band(p + 32, CUT, 1, 1); band(p + 80, "B----- .......... bbb.bbb.bb.bC-D- F---E---C---B-..", 1, 1); say("growl", "86:B2/2 88:F2/2 90:E2/2 92:C2/3.5", 1.1, p); hit("crash", "32 64@.8 80 96@.8 112 116@.7 120@.7 124", 1, p); for (let b = 2; b < 8; b++) { beat("smash", p + 16 * b, b === 7 ? "....X.......XXXX" : "........X......."); beat("open", p + 16 * b, "x...x...x...x..."); } beat("tom", p + 118, "x.x.xx", .9);
    },
    ({ say, hit, band, beat }, p) => { // the same riff, now with the drum pushing
      for (const q of [0, 64]) { band(p + q, CUT, 1, 1); band(p + q + 48, q ? "F-E-C-B-F-E-C-B-" : "B-----..........", 1, 1); } say("growl", "54:B2/2 56:D2/2 58:C2/2 60:F2/3.5", 1.1, p); hit("crash", "0 32@.8 48 64 96@.8 112 120@.8", 1, p); for (let b = 0; b < 8; b++) { beat("smash", p + 16 * b, b === 3 ? "............x.XX" : "....X.......X..."); beat("hat", p + 16 * b, "X.x.X.x.X.x.X.x."); }
      say("lead", "12:C5/1.8 14:D5/1.8 28:F5/1.8 30:E5/1.8 44:C5/1.8 46:D5/1.8", .9, p); say("solo", "64:F#5/5.6 70:F5/1.8 72:E5/1.8 74:D5/1.8 76:C5/1.8 78:D5/1.8 80:B4/7.6 88:D5/1.8 90:E5/1.8 92:F5/1.8 94:E5/1.8 96:F#5/5.6 102:G5/1.8 104:F#5/1.8 106:D5/1.8 108:C5/1.8 110:D5/1.8 112:F5/1.8 114:E5/1.8 116:C5/1.8 118:B4/1.8 120:F5/1.8 122:E5/1.8 124:C5/1.8 126:B4/1.8", 1, p);
    },
    ({ say, hit, band, beat }, p) => { // the dark theme
      ride(band, p, true); hit("crash", "0 32@.7 64@.9 96@.8", 1, p); hit("boom", "0@.8 64@.6", 1, p); for (let b = 0; b < 8; b++) { beat("stomp", p + 16 * b, "X.x.X.xxx.x.X.xx"); beat("smash", p + 16 * b, b === 7 ? "....X...x.xxXXXX" : "....X.......X..."); beat("hat", p + 16 * b, "X...X...X...X..."); }
      say("brass", down(ONE), 1, p); say("solo", ONE, .85, p); say("strings", "0:B3+D4+F#4/15 16:B3+D4+G4/15 32:B3+E4+G4/15 48:C#4+F#4/15 64:B3+D4+F#4/15 80:B3+D4+G4/15 96:C4+E4+G4/15 112:C#4+F#4/15", .6, p);
    },
    ({ say, hit, roll, run, band, beat }, p) => { // the blocks fall one by one
      band(p, "B-..........b.bb C-..........B-.. B-........F-E-.. D-..C-..B-......", 1.08, 1); hit("crash", "0 16@.8 32 48@.8 56@.8", 1, p); hit("boom", "0 16@.8 32 56", 1, p); say("growl", "3:B2/1.8 5:B1/1.8 7:F2/1.8 9:B1/1.8 19:C2/1.8 21:C2/1.8 23:F#2/1.8 25:C2/1.8 35:B2/1.8 37:B1/1.8 39:F2/1.8 58:B2/1.8 60:F2/1.8 62:C2/1.8", 1.1, p); beat("tom", p, "....x..x..x..... ......x..x..x.x. ....x..x........ ..........x.x.xx"); beat("smash", p, "........X....... ........X....... ........X....... ......X.....X..."); beat("tick", p, "x...x...x...x... x...x...x...x... x.x.x.x.x.x.x.x. xxxxxxxxxxxxxxxx");
      band(p + 64, "bbb.bbb.bbb.bbb. ccc.ccc.ccc.ccc. hhhhhhhhhhhhhhhh hhhhhhhhhhhhhhhh", 1, .9); say("choir", "64:F#3+B3+D4/15@.6 80:G3+C4+E4/15@.75 96:A#3+C#4+F#4/15@.9 112:A#3+C#4+F#4/15", 1, p); beat("smash", p + 64, "....X.......X... ....X.......X... X...X...X...X..."); roll("smash", p + 112, p + 128, .25, 1); hit("crash", "64 80@.8 96", 1, p); run("solo", p + 64, p + 80, "B4 D5 F#5 D5", .9, .8); run("solo", p + 80, p + 96, "C5 E5 G5 E5", .9, .85); run("solo", p + 96, p + 112, "C#5 F#5 A#5 F#5", .45, .9, .5); run("solo", p + 112, p + 128, "F#4 G4 A#4 B4 C#5 D5 E5 F#5 G5 A#5 B5 C#6 D6 E6 F#6 F#6", .9, 1); hit("swell", "114.1", 1, p);
    },
    ({ say, hit, run, band, beat }, p) => { // the dark theme, with everybody
      ride(band, p, false); hit("crash", "0 16@.6 32@.9 48@.6 64 80@.6 96 112 120@.8", 1, p); hit("boom", "0 64 96@.8", 1, p); for (let b = 0; b < 8; b++) { beat("stomp", p + 16 * b, b % 2 ? "XxxxXxxxXxxxXxxx" : "X.xxX.xxX.xxX.xx"); beat("smash", p + 16 * b, b === 7 ? "....X...X.X.XXXX" : "....X.......X..."); beat("hat", p + 16 * b, "X...X...X...X..."); }
      say("brass", down(ONE), 1.05, p); say("solo", ONE, 1.05, p); say("lead", up(ONE), .8, p); say("choir", "0:B3+D4+F#4/3 8:B3+D4+F#4/3@.8 16:B3+D4+G4/3 24:B3+D4+G4/3@.8 32:B3+E4+G4/3 40:B3+E4+G4/3@.8 48:A#3+C#4+F#4/3 56:A#3+C#4+F#4/3@.8 64:B3+D4+F#4/3 72:B3+D4+F#4/3@.8 80:B3+D4+G4/3 88:B3+D4+G4/3@.8 96:C4+E4+G4/3 104:C4+E4+G4/3@.8 112:A#3+C#4+F#4/7 120:A#3+C#4+F#4/7", 1, p); ["B4 F#4 D4 F#4", "B4 G4 D4 G4", "B4 G4 E4 G4", "C#5 F#4 A#4 F#4", "B4 F#4 D4 F#4", "B4 G4 D4 G4", "C5 G4 E4 G4", "C#5 F#4 A#4 F#4"].forEach((q, i) => run("strings", p + 16 * i, p + 16 * i + 16, q, .85, .8));
    },
    ({ say, hit, roll, band, beat }, p) => { // the riff closes the door
      band(p, CUT, 1, 1); band(p + 48, "B-----.......... bbb.bbb.bb.bC-D- F---E---C---D--- B-------------------------------", 1, 1); say("growl", "54:B2/2 56:F2/2 58:E2/2 60:C2/3.5 98:B1/12", 1.1, p); say("lead", "12:C5/1.8 14:D5/1.8 28:F5/1.8 30:E5/1.8 44:C5/1.8 46:D5/1.8 76:C5/1.8 78:D5/1.8", .9, p); say("brass", "80:F4/3.6 84:E4/3.6 88:C4/3.6 92:D4/3.6 96:B3+F#4+B4/14", 1, p); say("choir", "96:B3+D4+F#4/14", .9, p); hit("crash", "0 32@.8 48 64@.8 80 84@.7 88@.7 92@.7 96", 1, p); hit("boom", "0@.8 48@.7 96", 1, p); for (let b = 0; b < 6; b++) { beat("smash", p + 16 * b, b === 3 ? "............x.XX" : b === 5 ? "X...X...X...XXXX" : "....X.......X..."); beat("hat", p + 16 * b, "X.x.X.x.X.x.X.x."); } hit("down", "98@.8", 1, p); beat("tom", p + 112, "x...x...x.x.xxxx", .8); beat("stomp", p + 112, "X.......X...X.X."); roll("smash", p + 120, p + 128, .12, .5); hit("swell", "114.1@.8", 1, p);
    },
  ]);
  const LIST = [grid, rule];

  // ---- who plays: one player that goes from a tune to the next without a gap -----------------------------------------------------------------------------------
  let ac = null, box16, ears, desk, vol, song = null, want = false, held = false, film = false, seen = null, due = 0, rest = 0, sound = false;
  const page = () => window.COVER || { run: true, t: 0, TEND: 9, set() {}, stations: [{ v: new Float32Array(205) }] }, ground = () => page().stations[0].v;      // without the 3D scene it also plays
  const lead = g => Math.max(0, g.reduce((b, x, i) => Math.abs(x) > Math.abs(g[b]) ? i : b, 0) * DT / SLOW - TURN / 4);      // the seconds of the record that the tune skips, so that its largest motion falls on the third bar
  const rumble = ac => { // the noise of the ground follows the size of its motion
    const b = ac.createBuffer(1, 32767, 32000), d = b.getChannelData(0); let z = 1; for (let i = 0; i < d.length; i++) { z = (z >> 1) | (((z ^ (z >> 1)) & 1) << 14); d[i] = z & 1 ? .8 : -.8; }
    return (t, from, out) => { const g0 = ground(), size = Array.from(g0, (x, i) => { let m = 0; for (let j = Math.max(0, i - 3); j < Math.min(g0.length, i + 4); j++) m = Math.max(m, Math.abs(g0[j])); return m; }), dt = DT / SLOW, i = Math.min(g0.length - 2, Math.floor(from / dt)), long = (g0.length - i) * dt; if (long < .2) return; const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 230; s.buffer = b; s.loop = true; s.playbackRate.value = .3; g.gain.setValueAtTime(0, t); g.gain.setValueCurveAtTime(Float32Array.from(size.slice(i), x => x ** 1.3 * .3), t + .005, long - .02); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + long); };
  };
  const start = (i, from) => { // from: in steps of that tune
    const gate = ac.createGain(), now = ac.currentTime; gate.gain.setValueAtTime(0, now); gate.gain.linearRampToValueAtTime(1, now + .05); gate.connect(desk); let n = i, r = SYNTH.rig(ac, box16, LIST[n], gate), step = Math.floor(from) % LIST[n].steps, next = now + .12; const marks = [[next - step * LIST[n].step, n]];
    if (step % LIST[n].phrase) ground16(next, step % LIST[n].phrase * LIST[n].step + lead(ground()), r.main);
    const turn = () => { while (next < ac.currentTime + .9) { if (step === LIST[n].steps) { const old = r; setTimeout(() => old.stop(), 9000); n = (n + 1) % LIST.length; step = 0; r = SYNTH.rig(ac, box16, LIST[n], gate); marks.push([next, n]); } const q = LIST[n]; for (const e of q.at[step]) r.note(e, next + (e.s - step) * q.step); if (step % q.phrase === 0) ground16(next, lead(ground()), r.main); next += q.step; step++; } }; turn(); const id = setInterval(turn, 90);
    return { get now() { while (marks.length > 1 && marks[1][0] <= ac.currentTime) marks.shift(); return { i: marks[0][1], s: Math.max(0, ac.currentTime - marks[0][0]) }; }, stop() { clearInterval(id); const t = ac.currentTime; gate.gain.cancelScheduledValues(t); gate.gain.setValueAtTime(gate.gain.value, t); gate.gain.linearRampToValueAtTime(0, t + .5); setTimeout(() => { r.stop(); gate.disconnect(); }, 700); } };
  };
  const long = i => LIST[i].steps * LIST[i].step;
  // the cover goes with the music: its earthquake restarts with each phrase. In view it is set only once, half a second after the sound starts, when the clock of the audio is steady
  const meet = seen => { const o = page(); if (!song || film || !o.run || !(seen || scrollY > $("#cover").offsetHeight)) return; const t = (song.now.s + lead(ground())) % TURN * SLOW; if (Math.abs(t - o.t) > .08) o.set(t); };

  const live = () => $("#explorer").classList.contains("live"), may = () => want && !held && !film && !document.hidden && !live();
  const settle = () => { // sound or silence, always with a short fade. In silence the clock of the audio stops, so the tune goes on from the same note
    const on = may(); if (on !== sound) { sound = on; clearTimeout(rest); if (on) { ac.resume(); due = performance.now() + 500; vol.gain.cancelScheduledValues(0); vol.gain.setTargetAtTime(LOW, ac.currentTime, .12); } else if (ac) { vol.gain.cancelScheduledValues(0); vol.gain.setTargetAtTime(0, ac.currentTime, .07); rest = setTimeout(() => ac.suspend(), 260); } } show();
  };
  let ground16, making = null;
  const begin = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "playback" }); box16 = SYNTH.machine(ac); ground16 = rumble(ac); desk = ac.createGain(); vol = ac.createGain(); vol.gain.value = 0; ears = ac.createAnalyser(); ears.fftSize = 2048; ears.smoothingTimeConstant = .7; desk.connect(vol).connect(ac.destination); desk.connect(ears); } ac.resume(); };
  // the instruments are made in the order in which they sound: the first phrase before the music starts, and the rest little by little while it plays
  const make = () => making ||= (async () => { const rest = () => new Promise(r => setTimeout(r)), all = LIST.map(q => q.at.flat()); let last = performance.now(); const go = async list => { for (const e of list) if (box16.ready(e) && performance.now() - last > 30) { await rest(); last = performance.now(); } }; await go(all[0].filter(e => e.s < LIST[0].phrase)); return () => go(all.flat()); })();
  const press = async () => { if (live()) return; if (want && !held) want = false; else { begin(); want = true; held = false; if (!song) { show(); const more = await make(); if (!song && want) { song = start(0, 0); more(); } } } settle(); };

  // ---- what is playing, in the top right corner -------------------------------------------------------------------------------------------------------------------
  const box = $("#tune"), button = box.querySelector("button"), name = box.querySelector("b"), what = box.querySelector("small"), bars = [...box.querySelectorAll("rect")], ring = box.querySelector(".done"); let text = "", typed = 0, closing = 0, heard = null, letters = [], tall = [];
  const show = () => {
    const on = sound && song, shut = live(), title = on ? LIST[song.now.i].name : ""; box.classList.toggle("on", !!on); button.setAttribute("aria-pressed", !!on); button.disabled = shut; button.title = shut ? "The explorer has its own music" : on ? "Stop the music" : "Play the music";
    what.textContent = on ? "Now playing" : "Music"; if (title !== text) { text = title; typed = 0; letters = calm ? [] : [...text].map(() => { const e = document.createElement("i"); e.textContent = "\u00a0"; return e; }); name.replaceChildren(...(calm ? [text] : letters)); box.querySelector(".aloud").textContent = text && "Now playing: " + text; box.classList.toggle("fresh", !!text); clearTimeout(closing); closing = setTimeout(() => box.classList.remove("fresh"), 10000); }
  };
  // The name is typed letter by letter and then it stays still to be read. Only one slow wave goes through it, once every four bars of the music
  const write = s => {
    if (typed <= text.length) { letters.forEach((e, i) => { if (i < typed) e.textContent = text[i] === " " ? "\u00a0" : text[i]; e.className = i === typed ? "pen" : ""; }); typed++; return; }
    const crest = s % (TURN / 2) / (TURN / 2) * (text.length + 14) - 4; letters.forEach((e, i) => { const a = Math.exp(-(((i - crest) / 2) ** 2)); e.style.transform = a > .15 ? `translateY(${(-2.5 * a).toFixed(1)}px)` : ""; e.className = a > .6 ? "hit" : ""; });
  };
  const beat = () => { // twelve times a second: the letters of the name, the bars and the ring
    if (!sound || !song || document.hidden) { if (heard) { heard = null; tall = []; bars.forEach(b => b.setAttribute("transform", "scale(1 .17)")); } return; } const { i, s } = song.now; if (LIST[i].name !== text) show(); ring.style.strokeDasharray = (100 * s / long(i)).toFixed(1) + " 200"; if (calm) return; write(s);
    heard ||= new Uint8Array(ears.frequencyBinCount); ears.getByteFrequencyData(heard); const hzs = ac.sampleRate / ears.fftSize; [60, 130, 270, 520, 1000, 2000].forEach((f, k, all) => { if (!bars[k]) return; const a = Math.max(1, Math.round(f / hzs)), z = Math.max(a + 1, Math.round(all[k + 1] / hzs)); let m = 0; for (let j = a; j < z; j++) m = Math.max(m, heard[j]); tall[k] = Math.max(Math.min(1, Math.max(.17, (m - 110) / 120)), (tall[k] || 0) - .07); bars[k].setAttribute("transform", `scale(1 ${(Math.round(6 * tall[k]) / 6).toFixed(2)})`); });
  };
  button.addEventListener("click", press); document.addEventListener("visibilitychange", settle); new MutationObserver(settle).observe($("#explorer"), { attributes: true, attributeFilter: ["class"] });
  setInterval(() => { // the pause button of the page also stops the music, and a press of its own button brings it back
    if (film) return; const run = page().run; if (seen !== null && run !== seen && want) { held = !run; settle(); } seen = run; beat(); if (sound) { const first = due && performance.now() > due; if (first) due = 0; meet(first); }
  }, 84);
  box.hidden = false; show();
  // Tremi speaks only if the music is on, and the music makes room for it
  const chat = (text, room) => { if (!sound) return; const s = REEL.say(text, room), t = ac.currentTime; vol.gain.setTargetAtTime(LOW * .4, t, .05); vol.gain.setTargetAtTime(LOW, t + s + .1, .25); };
  return { press, chat, film(on) { film = on; seen = null; settle(); }, get on() { return sound; }, LIST, lead, get state() { return { want, held, sound, film, song: song && song.now, ac: ac && ac.state, level: vol && vol.gain.value }; } };
})();
