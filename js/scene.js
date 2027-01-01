/* The cover: a block of Quito with an earthquake computed by Prometheus. Everything in the scene is in km. */
(async () => {
  const Q = window.QUITO, T3 = window.THREE, $ = s => document.querySelector(s), hero = $("#top"), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, count = $("#count"), say = v => (count.textContent = String(Math.round(v)).padStart(3, "0"));
  if (!Q || !T3) throw new Error("a file is missing");
  if (!document.createElement("canvas").getContext("webgl2") || !window.DecompressionStream) throw new Error("this browser has no WebGL 2");
  const rest = () => new Promise(r => setTimeout(r, 0));

  // ---- data -------------------------------------------------------------------------------------------------------------
  const b64 = atob(Q.bin), zip = new Uint8Array(b64.length); for (let i = 0; i < zip.length; i++) zip[i] = b64.charCodeAt(i);
  say(18); await rest();
  const raw = await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); say(40); await rest();
  const KIND = { uint8: Uint8Array, uint16: Uint16Array, float32: Float32Array }, get = k => { const a = Q.idx[k]; return new KIND[a.t](raw, a.o, a.n); };
  const undo = async (k, from, to) => { const a = get(k), n = a.length / Q.T; for (let t = 1; t < Q.T; t++) { const o = t * n; for (let i = 0; i < n; i++) a[o + i] = a[o + i] + a[o - n + i]; if (t % 40 === 0) { say(mix(from, to, t / Q.T)); await rest(); } } return a; };   // the frames come as differences
  // The file keeps one node of every two. The others come from a six-point interpolation, made on the real values and not on their square-root code.
  const LIN1 = Float32Array.from({ length: 256 }, (_, b) => { const q = (b - 128) / 127; return q * Math.abs(q); }), K6 = [3 / 256, -25 / 256, 150 / 256, 150 / 256, -25 / 256, 3 / 256];
  const finer = async (a, rows, cols, ring, from, to) => {
    const C = ring ? 2 * cols : 2 * cols - 1, R = 2 * rows - 1, o = new Uint8Array(Q.T * R * C), F = new Float32Array(rows * C), at = ring ? i => (i + cols) % cols : i => clamp(i, 0, cols - 1), code = x => Math.round(127 * Math.sign(x) * Math.sqrt(Math.min(1, Math.abs(x)))) + 128;
    const ix = Array.from({ length: C - (ring ? cols : cols - 1) }, (_, i) => [-2, -1, 0, 1, 2, 3].map(d => at(i + d))), iy = Array.from({ length: rows - 1 }, (_, j) => [-2, -1, 0, 1, 2, 3].map(d => clamp(j + d, 0, rows - 1) * C));
    for (let t = 0; t < Q.T; t++) { const p = t * rows * cols, q = t * R * C;
      for (let j = 0; j < rows; j++) { const b = p + j * cols, f = j * C; for (let i = 0; i < cols; i++) F[f + 2 * i] = LIN1[a[b + i]]; for (let i = 0; i < ix.length; i++) { const k = ix[i]; let v = 0; for (let m = 0; m < 6; m++) v += K6[m] * LIN1[a[b + k[m]]]; F[f + 2 * i + 1] = v; } }
      for (let j = 0; j < rows; j++) { const f = j * C, g = q + 2 * j * C; for (let i = 0; i < C; i++) o[g + i] = code(F[f + i]); if (j < rows - 1) { const k = iy[j]; for (let i = 0; i < C; i++) { let v = 0; for (let m = 0; m < 6; m++) v += K6[m] * F[k[m] + i]; o[g + C + i] = code(v); } } }
      if (t % 20 === 0) { say(mix(from, to, t / Q.T)); await rest(); } }
    return o;
  };
  const surf = await finer(await undo("surf", 40, 46), Q.sN, Q.sE, false, 46, 62), side = await finer(await undo("side", 62, 66), Q.sR, Q.sP, true, 66, 82), horiz = await undo("horiz", 82, 86);
  const nE = Q.nE, nN = Q.nN, W = Q.W / 1000, D = Q.D / 1000, B = 4.02, VE = 1.75, [zN, zE] = Q.idx.z.s, Zd = get("z"), TEND = (Q.T - 1) * Q.fdt;
  let S0 = 0; for (let i = 0; i < Zd.length; i++) S0 += Zd[i]; S0 /= Zd.length * 10000;                                     // mean depth of the ground under the highest point
  const ground = (e, n) => { const a = clamp(e / W, 0, 1) * (zE - 1), b = clamp(n / D, 0, 1) * (zN - 1), i = Math.min(zE - 2, a | 0), j = Math.min(zN - 2, b | 0), u = a - i, v = b - j, k = j * zE + i; return ((1 - v) * ((1 - u) * Zd[k] + u * Zd[k + 1]) + v * ((1 - u) * Zd[k + zE] + u * Zd[k + zE + 1])) / 10000; };
  const high = (d, s) => -d - (VE - 1) * (s - S0) * clamp(1 - (d - s) / 2.4, 0, 1), X = e => e - W / 2, Zs = n => D / 2 - n, at = (e, n) => { const s = ground(e, n); return new T3.Vector3(X(e), high(s, s), Zs(n)); };
  const dec = (b, g) => { const q = (b - 128) / 127; return q * Math.abs(q) * g; };
  const trace = (e, n) => { const a = clamp(e / W, 0, 1) * (nE - 1), b = clamp(n / D, 0, 1) * (nN - 1), i = Math.min(nE - 2, a | 0), j = Math.min(nN - 2, b | 0), u = a - i, v = b - j, o = new Float32Array(Q.T); for (let t = 0; t < Q.T; t++) { const k = (t * nN + j) * nE + i, g = Q.gain[t]; o[t] = (1 - v) * ((1 - u) * dec(surf[k], g) + u * dec(surf[k + 1], g)) + v * ((1 - u) * dec(surf[k + nE], g) + u * dec(surf[k + nE + 1], g)); } return o; };   // upward velocity [m/s]
  const [, , hN, hE] = Q.idx.horiz.s, hstep = 4 * Q.h / 1000;
  const shake = (e, n) => { const a = clamp(e / hstep, 0, hE - 1.001), b = clamp(n / hstep, 0, hN - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, o = [new Float32Array(Q.T), new Float32Array(Q.T)]; for (let t = 0; t < Q.T; t++) for (let c = 0; c < 2; c++) { const k = ((t * 2 + c) * hN + j) * hE + i, g = Q.gainH[t]; o[c][t] = (1 - v) * ((1 - u) * dec(horiz[k], g) + u * dec(horiz[k + 1], g)) + v * ((1 - u) * dec(horiz[k + hE], g) + u * dec(horiz[k + hE + 1], g)); } return o; };   // north, east [m/s]

  // ---- scene ------------------------------------------------------------------------------------------------------------
  const cv = $("#gl"), rn = new T3.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: "high-performance" }), sc = new T3.Scene(), cam = new T3.OrthographicCamera(-1, 1, 1, -1, 1, 60);
  const vol = (a, w, h, wrap) => { const t = new T3.Data3DTexture(a, w, h, Q.T); t.format = T3.RedFormat; t.type = T3.UnsignedByteType; t.minFilter = t.magFilter = T3.LinearFilter; t.unpackAlignment = 1; if (wrap) t.wrapS = T3.RepeatWrapping; t.needsUpdate = true; return t; };
  const shade = new T3.DataTexture(get("shade"), zE, zN, T3.RGFormat); shade.minFilter = shade.magFilter = T3.LinearFilter; shade.unpackAlignment = 1; shade.needsUpdate = true;
  const U = { uS: { value: vol(surf, nE, nN) }, uP: { value: vol(side, Q.per, Q.rows, true) }, uShade: { value: shade }, uF: { value: 0 }, uG: { value: 0 }, uOn: { value: 1 }, uRev: { value: calm ? 9 : -9 }, uAmp: { value: .26 }, uPick: { value: new T3.Vector3(0, 0, 0) }, uNow: { value: 0 }, uT: { value: 0 } };
  const HEAD = `precision highp float; precision highp sampler3D; uniform sampler3D uS,uP; uniform sampler2D uShade; uniform float uF,uG,uOn,uRev,uAmp,uNow,uT; uniform vec3 uPick;
    const vec3 OR=vec3(1.,.408,.15), IV=vec3(.90,.875,.83);
    float ws(vec2 p){return (texture(uS,vec3((p.x*${nE - 1}.+.5)/${nE}.,(p.y*${nN - 1}.+.5)/${nN}.,uF)).r*255.-128.)/127.;}
    float wp(float u,float d){return (texture(uP,vec3((u+.5)/${Q.per}.,(d/${(Q.rowm / 1000).toFixed(6)}+.5)/${Q.rows}.,uF)).r*255.-128.)/127.;}
    float lift(float q){return q*abs(q)*uG*uAmp*uOn;}
    vec3 wave(vec3 c,float q,float l){float m=smoothstep(.07,.66,abs(q))*uOn;return mix(c,(q>0.?OR:IV*.9)*(.34+.80*l),m*.93);}`, LIN = `float lin(float x,float w){float f=fwidth(x);return 1.-smoothstep(0.,w,abs(fract(x-.5)-.5)/max(f,1e-5));}`;
  const mat = (vs, fs, o = {}) => new T3.ShaderMaterial({ glslVersion: T3.GLSL3, uniforms: U, vertexShader: HEAD + vs, fragmentShader: HEAD + LIN + "out vec4 o_;" + fs, ...o });
  const PUSH = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 };

  { // the ground
    const p = new Float32Array(zE * zN * 3), uv = new Float32Array(zE * zN * 2), id = new Uint32Array((zE - 1) * (zN - 1) * 6); let c = 0;
    for (let j = 0; j < zN; j++) for (let i = 0; i < zE; i++) { const k = j * zE + i, s = Zd[k] / 10000; p.set([X(i / (zE - 1) * W), high(s, s), Zs(j / (zN - 1) * D)], k * 3); uv.set([i / (zE - 1), j / (zN - 1)], k * 2); if (i < zE - 1 && j < zN - 1) { id.set([k, k + 1, k + zE, k + 1, k + zE + 1, k + zE], c); c += 6; } }
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.BufferAttribute(p, 3)); g.setAttribute("uv", new T3.BufferAttribute(uv, 2)); g.setIndex(new T3.BufferAttribute(id, 1));
    const m = new T3.Mesh(g, mat(`out vec2 vU; out float vY; void main(){vU=uv; vec3 p=position; vY=p.y; p.y+=lift(ws(uv)); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      `in vec2 vU; in float vY; void main(){ if(vY>uRev) discard; vec2 s=texture(uShade,(vU*vec2(${zE - 1}.,${zN - 1}.)+.5)/vec2(${zE}.,${zN}.)).rg; float l=.34*mix(.3,1.,s.r)+.98*s.g*mix(.6,1.,s.r);
        float h=(vY+${high(S0, S0).toFixed(4) * -1})/.5; vec3 c=mix(vec3(.30,.225,.175),vec3(.46,.375,.31),clamp(h+.45,0.,1.))*l*1.5; float el=vY/${(VE * .05).toFixed(4)}; c+=vec3(1.,.80,.60)*(.085*lin(el,1.1)+.10*lin(el/5.,1.3));
        c=wave(c,ws(vU),l); vec2 d=(vU-uPick.xy)*vec2(${W.toFixed(3)},${D.toFixed(3)}); float r=length(d), w=fwidth(r); c=mix(c,vec3(1.,.95,.88),uPick.z*(1.-smoothstep(w*.8,w*2.,abs(r-.11-.03*sin(uNow*2.4))))); o_=vec4(c,1.);}`, { side: T3.DoubleSide, transparent: true, ...PUSH })); m.frustumCulled = false; m.renderOrder = 7; sc.add(m);
  }
  // the perimeter: south, east, north, west
  const south = Math.round((nE - 1) / 2), per = Array.from({ length: Q.per }, (_, k) => { const i = k * 2; if (i < nE) return [i / (nE - 1) * W, 0]; if (i < nE + nN) return [W, (i - nE) / (nN - 1) * D]; if (i < 2 * nE + nN) return [(1 - (i - nE - nN) / (nE - 1)) * W, D]; return [0, (1 - (i - 2 * nE - nN) / (nN - 1)) * D]; });
  {
    const R = 56, p = [], a = [], f = [], id = [], If = get("iface"), L = [];
    for (let k = 0; k <= Q.per; k++) for (let r = 0; r <= R; r++) { const [e, n] = per[k % Q.per], s = ground(e, n), v = Math.pow(r / R, 1.15), d = mix(s, B, v), o = (k % Q.per) * 4; p.push(X(e), high(d, s), Zs(n)); a.push(k, d, v); L.push(If[o] / 1000, If[o + 1] / 1000, If[o + 2] / 1000, If[o + 3] / 1000); f.push((k % Q.per) * 2 * Q.h / 1000); if (k < Q.per && r < R) { const q = k * (R + 1) + r; id.push(q, q + 1, q + R + 1, q + R + 1, q + 1, q + R + 2); } }
    const g = new T3.BufferGeometry(), A = (n, v, s) => g.setAttribute(n, new T3.Float32BufferAttribute(v, s)); A("position", p, 3); A("a", a, 3); A("L", L, 4); A("m", f, 1); g.setIndex(id);
    const m = new T3.Mesh(g, mat(`in vec3 a; in vec4 L; in float m; out vec3 vA; out vec4 vL; out vec3 vP; out float vM; void main(){vA=a;vL=L;vP=position;vM=m; vec3 p=position; p.y+=lift(wp(a.x,a.y))*(1.-a.z)*(1.-a.z); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      `in vec3 vA; in vec4 vL; in vec3 vP; in float vM; void main(){ if(vP.y>uRev) discard; float d=vA.y; vec3 n=normalize(cross(dFdx(vP),dFdy(vP))); float face=abs(n.z)>.7?1.:.60;
        vec3 c=d<vL.x?vec3(.245,.185,.145):d<vL.y?vec3(.185,.140,.112):d<vL.z?vec3(.135,.104,.086):d<vL.w?vec3(.098,.077,.066):vec3(.068,.055,.049);
        float k=0.; vec4 e=abs(vec4(d)-vL)/fwidth(d); k=1.-smoothstep(.4,1.5,min(min(e.x,e.y),min(e.z,e.w))); c+=vec3(1.,.8,.6)*(.20*k+.034*max(lin(d/.271,1.1),lin(vM/.271,1.1)));
        float l=face*mix(1.,.55,smoothstep(.35,1.,vA.z)); c=wave(c*l,wp(vA.x,d),l*.86); c*=mix(1.,.62,smoothstep(.72,1.,vA.z)); o_=vec4(c,1.);}`, { side: T3.DoubleSide, ...PUSH })); m.frustumCulled = false; sc.add(m);
    // edges: the rim moves with the ground; the rest is straight, and what the block hides is dashed
    const rim = new T3.BufferGeometry(), rp = [], ra = []; for (let k = 0; k <= Q.per; k++) { const [e, n] = per[k % Q.per], s = ground(e, n); rp.push(X(e), high(s, s), Zs(n)); ra.push(k, s); } rim.setAttribute("position", new T3.Float32BufferAttribute(rp, 3)); rim.setAttribute("a", new T3.Float32BufferAttribute(ra, 2));
    const rl = new T3.Line(rim, mat(`in vec2 a; out float vY; void main(){vec3 p=position; vY=p.y; p.y+=lift(wp(a.x,a.y))+.004; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, `in float vY; void main(){ if(vY>uRev) discard; o_=vec4(1.,.84,.68,.9);}`, { transparent: true })); rl.frustumCulled = false; rl.renderOrder = 9; sc.add(rl);
    const q = [], yb = high(B, S0), cs = [[0, 0], [W, 0], [W, D], [0, D]]; cs.forEach(([e, n], i) => { const [e2, n2] = cs[(i + 1) % 4], t = at(e, n); q.push(X(e), yb, Zs(n), X(e2), yb, Zs(n2), t.x, t.y, t.z, t.x, yb, t.z); });
    const eg = new T3.BufferGeometry(); eg.setAttribute("position", new T3.Float32BufferAttribute(q, 3)); sc.add(new T3.LineSegments(eg, new T3.LineBasicMaterial({ color: 0xf2cdaa, transparent: true, opacity: .8 })));
    const hid = new T3.LineSegments(eg.clone(), new T3.LineDashedMaterial({ color: 0xf2cdaa, transparent: true, opacity: .26, dashSize: .06, gapSize: .06, depthFunc: T3.GreaterDepth, depthWrite: false })); hid.computeLineDistances(); hid.renderOrder = 4; sc.add(hid);
  }
  say(90); await rest();

  // ---- the fault: it lights up where the rupture has passed ---------------------------------------------------------------
  const C = Q.corners.map(([e, n, d]) => [e / 1000, n / 1000, d / 1000]), onF = (s, d) => [0, 1, 2].map(k => mix(mix(C[0][k], C[1][k], s), mix(C[3][k], C[2][k], s), d)), Fv = ([e, n, d]) => new T3.Vector3(X(e), high(d, ground(e, n)), Zs(n));
  {
    const sl = get("slip"), fr = get("front"), N = 26, p = [], a = [], id = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const v = Fv(onF(i / (N - 1), j / (N - 1))), k = i * N + j; p.push(v.x, v.y, v.z); a.push(sl[k] / 255, fr[k]); if (i < N - 1 && j < N - 1) id.push(k, k + 1, k + N, k + N, k + 1, k + N + 1); }
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(p, 3)); g.setAttribute("a", new T3.Float32BufferAttribute(a, 2)); g.setIndex(id);
    const m = new T3.Mesh(g, mat(`in vec2 a; out vec2 vA; void main(){vA=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `in vec2 vA; void main(){ float on=smoothstep(vA.y,vA.y+.25,uT)*uOn, f=exp(-pow((uT-vA.y-.12)/.17,2.))*uOn; vec3 c=vec3(1.,.55,.22)*(.05+.38*vA.x*on)+vec3(1.,.90,.72)*f*(.25+.75*vA.x); o_=vec4(c*step(-2.9,uRev),1.);}`, { side: T3.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: T3.AdditiveBlending })); m.renderOrder = 5; m.frustumCulled = false; sc.add(m);
    const o = new T3.BufferGeometry().setFromPoints([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]].map(q => Fv(onF(...q)))), ol = new T3.Line(o, new T3.LineDashedMaterial({ color: 0xffdcb8, transparent: true, opacity: .75, dashSize: .05, gapSize: .035, depthTest: false })); ol.computeLineDistances(); ol.renderOrder = 6; sc.add(ol);
  }

  // ---- the city -----------------------------------------------------------------------------------------------------------
  const bl = get("bld"), nb = bl.length / 6, bld = k => { const o = k * 6; return { e: bl[o] / 65535 * W, n: bl[o + 1] / 65535 * D, a: bl[o + 2] / 10, b: bl[o + 3] / 10, r: bl[o + 4] / 65535 * Math.PI, h: bl[o + 5] / 10 }; };
  {
    const box = new T3.BoxGeometry(1, 1, 1); box.translate(0, .5, 0); const g = new T3.InstancedBufferGeometry(); g.index = box.index; g.setAttribute("position", box.attributes.position); g.setAttribute("normal", box.attributes.normal);
    const A = new Float32Array(nb * 4), E = new Float32Array(nb * 4); for (let k = 0; k < nb; k++) { const b = bld(k); A.set([b.e / W, b.n / D, high(ground(b.e, b.n), ground(b.e, b.n)) - .006, b.h], k * 4); E.set([b.a / 1000, b.b / 1000, b.r, ((k * .6180339) % 1)], k * 4); }
    g.setAttribute("A", new T3.InstancedBufferAttribute(A, 4)); g.setAttribute("E", new T3.InstancedBufferAttribute(E, 4)); g.instanceCount = nb;
    const m = new T3.Mesh(g, mat(`in vec4 A,E; out vec3 vN; out vec2 vU; out float vH,vR,vY; void main(){ float c=cos(E.z),s=sin(E.z); vec3 p=vec3(position.x*E.x,position.y*(A.w*.0021+.006),position.z*E.y); p.xz=mat2(c,-s,s,c)*p.xz; vN=normal; vN.xz=mat2(c,-s,s,c)*normal.xz; vU=A.xy; vH=A.w; vR=E.w; vY=A.z;
        float up=smoothstep(A.z+.15+E.w*.5,A.z+.9+E.w*.5,uRev); p.y*=up; p+=vec3(A.x*${W.toFixed(4)}-${(W / 2).toFixed(4)},A.z+lift(ws(A.xy)),${(D / 2).toFixed(4)}-A.y*${D.toFixed(4)}); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      `in vec3 vN; in vec2 vU; in float vH,vR,vY; void main(){ if(vY>uRev) discard; float s=texture(uShade,vU).g; float l=vN.y>.5?.80:.30+.34*max(0.,dot(vN.xz,vec2(-.7,-.7)))+.20*max(0.,vN.z); vec3 c=mix(vec3(.60,.50,.42),vec3(.98,.90,.80),clamp(vH/45.,0.,1.))*(.72+.4*vR)*l*(.55+.75*s); o_=vec4(wave(c,ws(vU)*.94,l*1.15),1.);}`, { transparent: true })); m.frustumCulled = false; m.renderOrder = 8; sc.add(m);
  }
  say(95); await rest();

  // ---- the chosen place: its record, and a building that answers ----------------------------------------------------------
  const tw = new T3.BufferGeometry(), twm = new T3.LineSegments(tw, new T3.LineBasicMaterial({ color: 0xfff3e4, transparent: true, opacity: .95 })); twm.frustumCulled = false; twm.renderOrder = 10; sc.add(twm);
  const place = { e: 0, n: 0, v: null, b: null, u: null, st: 10, open: false };
  const respond = (e, n, st) => { // first mode of a concrete frame, 5 % damping, Newmark (average acceleration); roof over ground [m]
    const H = st * 3, Tn = .055 * Math.pow(H, .9), w = 2 * Math.PI / Tn, z = .05, v = shake(e, n), sub = 8, dt = Q.fdt / sub, N = (Q.T - 1) * sub, out = [new Float32Array(Q.T), new Float32Array(Q.T)]; let peak = 0;
    for (let c = 0; c < 2; c++) { let u = 0, du = 0, a = 0; const k = w * w + 4 * z * w / dt + 4 / dt / dt; for (let i = 1; i <= N; i++) { const s = (i - 1) / sub | 0, ag = (v[c][Math.min(Q.T - 1, s + 1)] - v[c][s]) / Q.fdt, p = -ag + (4 / dt / dt * u + 4 / dt * du + a) + 2 * z * w * (2 / dt * u + du), un = p / k, dn = 2 / dt * (un - u) - du, an = 4 / dt / dt * (un - u) - 4 / dt * du - a; u = un; du = dn; a = an; if (i % sub === 0) out[c][i / sub] = 1.5 * u; } }
    for (let t = 0; t < Q.T; t++) peak = Math.max(peak, Math.hypot(out[0][t], out[1][t])); return { Tn, H, n: out[0], e: out[1], peak };
  };
  const nearest = (e, n) => { let k = 0, m = 9; for (let i = 0; i < nb; i++) { const a = bl[i * 6] / 65535 * W - e, b = bl[i * 6 + 1] / 65535 * D - n, q = a * a + b * b; if (q < m) { m = q; k = i; } } return { ...bld(k), far: Math.sqrt(m) }; };
  const choose = (e, n, open, st, opt = 0) => { place.e = e; place.n = n; place.v = trace(e, n); place.b = nearest(e, n); place.built = clamp(Math.round(place.b.h / 3), 1, 45); place.st = st || place.built; place.opt = opt; place.u = respond(e, n, place.st); U.uPick.value.set(e / W, n / D, 1); if (open) panel(); };
  const sample = (a, t) => { const x = clamp(t / Q.fdt, 0, Q.T - 1.001), i = x | 0; return mix(a[i], a[i + 1], x - i); };
  const tower = t => { twm.visible = grow > .02; if (!twm.visible) return; const { e, n, st, u } = place, g = at(e, n), F = clamp(Math.round(st * .5 + 1), 3, 12), H = TALL(st), w = .115, on = U.uOn.value * grow, ue = sample(u.e, t) * SWAY * on, un = sample(u.n, t) * SWAY * on, lift = sample(place.v, t) * U.uAmp.value * U.uOn.value, p = [], c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], P = (i, f) => { const s = f / F; return [g.x + c[i][0] * w + ue * s, g.y + lift + H * s * grow, g.z + c[i][1] * w - un * s]; };
    for (let f = 1; f <= F; f++) for (let i = 0; i < 4; i++) p.push(...P(i, f), ...P((i + 1) % 4, f)); for (let i = 0; i < 4; i++) p.push(...P(i, 0), ...P(i, F)); tw.setAttribute("position", new T3.Float32BufferAttribute(p, 3)); };
  const SWAY = 1.6, TALL = st => .24 + .026 * Math.min(st, 40); let grow = calm ? 1 : 0;

  // ---- stations: the menu --------------------------------------------------------------------------------------------------
  const SPOT = { Learn: [1.55, 1.15], Book: [3.15, 1.0], Research: [2.75, 2.75], Software: [4.55, 1.75], Ladruño: [1.3, 2.6], About: [5.35, 3.0], Contact: [6.35, 1.3] };
  const stations = Object.entries(SPOT).map(([name, [e, n]]) => {
    const v = trace(e, n), top = Math.max(...v.map(Math.abs)); let i = 0; while (i < Q.T - 1 && Math.abs(v[i]) < .22 * top) i++;
    const chip = $(`nav a[href="#${name.toLowerCase().replace("ñ", "n")}"]`), lab = document.createElement("a"); lab.textContent = name; lab.className = "lab"; lab.href = chip.getAttribute("href"); hero.append(lab);
    for (const b of [chip, lab]) { b.addEventListener("pointerenter", () => (hover = name)); b.addEventListener("pointerleave", () => (hover = null)); b.addEventListener("focus", () => (hover = name)); b.addEventListener("blur", () => (hover = null)); }
    return { name, e, n, v: v.map(x => x / top), hit: i * Q.fdt, chip, lab, p: at(e, n) };
  });
  let hover = null;

  // ---- side panel ----------------------------------------------------------------------------------------------------------
  const aside = $("#side"), cm = x => (100 * x).toFixed(Math.abs(x) < .1 ? 1 : 0) + " cm";
  function panel() {
    place.open = true; $("#hint").style.opacity = 0;
    { const la = mix(Q.ll[1], Q.ll[3], place.n / D), lo = mix(Q.ll[0], Q.ll[2], place.e / W), pk = Math.max(...place.v.map(Math.abs));
      aside.innerHTML = `<button class="x" aria-label="Close">×</button><h2>Your station</h2><p>${Math.abs(la).toFixed(4)}° ${la < 0 ? "S" : "N"}, ${Math.abs(lo).toFixed(4)}° W</p><div class="row"><span>Vertical ground velocity</span><b>peak ${cm(pk)}/s</b></div><canvas id="rec" height="110"></canvas>
        <h3>A building here</h3><p>The nearest one has about ${Math.max(1, Math.round(place.b.h / 3))} ${Math.round(place.b.h / 3) > 1 ? "stories" : "story"}. Change the number to compare how the same ground moves another building.</p><div class="seg">${[[place.built, "As built"], [3, "3"], [10, "10"], [20, "20"], [40, "40"]].map(([s, n], i) => `<button data-st="${s}" data-i="${i}" class="${i === place.opt ? "now" : ""}">${n}</button>`).join("")}</div>
        <div class="row"><span>Natural period, NEC-15 formula</span><b>${place.u.Tn.toFixed(2)} s</b></div><div class="row"><span>Roof relative to the ground</span><b>peak ${cm(place.u.peak)}</b></div><p class="key"><span class="e">East</span><span>North</span></p><canvas id="roof" height="110"></canvas><p style="font-size:13px">Concrete frame, first mode of vibration, 5 % damping. The sway in the scene is enlarged.</p>`; }
    aside.classList.add("open"); document.body.classList.add("open"); if (!place.opt) aside.scrollTop = 0;
  }
  const shut = () => { aside.classList.remove("open"); document.body.classList.remove("open"); place.open = false; };
  aside.addEventListener("click", ev => { if (ev.target.closest(".x")) shut(); const s = ev.target.closest("[data-st]"); if (s) { choose(place.e, place.n, true, +s.dataset.st, +s.dataset.i); aside.querySelector(".seg .now").focus({ preventScroll: true }); } });
  const plot = (id, list, t) => { const c = $(id); if (!c) return; const r = Math.min(2, devicePixelRatio), w = c.clientWidth, h = innerWidth < 760 ? 74 : 110; if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = h * r; } const g = c.getContext("2d"); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); const m = Math.max(1e-6, ...list.map(a => Math.max(...a.map(Math.abs)))); g.strokeStyle = "#ffffff26"; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); g.fillStyle = "#9d9288"; g.font = '11px "Departure Mono"'; g.fillText("0 s", 0, h - 3); g.textAlign = "right"; g.fillText(TEND.toFixed(0) + " s", w, h - 3); g.textAlign = "left";
    list.forEach((a, k) => { for (const [lim, col] of [[TEND, "#ffffff2e"], [t, k ? "#e6dfd4" : "#ff6a2a"]]) { g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i * Q.fdt <= lim; i++) g.lineTo(i / (Q.T - 1) * w, h / 2 - a[i] / m * h * .38); g.stroke(); } }); };

  // ---- camera --------------------------------------------------------------------------------------------------------------
  // Orthographic: parallel edges stay parallel, and a kilometre measures the same everywhere in the picture.
  // HOME is the view of the cover. CUT is the view almost in front of the cut, where the page arrives when it moves down.
  const HOME = { az: .40, el: .34, r: 1 }, CUT = { az: .07, el: .09 }, FAR = 30, V = { ...HOME, vaz: 0, vel: 0 }, aim = new T3.Vector3(0, -1.72, 0), wrap = $("#cover"); let res = 2, slow = 0, w = 1, h = 1, last = 0, moved = 0, idle = 0, down = 0, turned = 0, shift = 0, sway0 = 0, ppk = 100;
  const rimPts = [...per.filter((_, k) => k % 3 === 0).map(([e, n]) => at(e, n)), ...[[0, 0], [W, 0], [W, D], [0, D]].map(([e, n]) => new T3.Vector3(X(e), high(B, S0), Zs(n)))];
  const extent = ({ az, el }) => { const c = Math.cos(az), q = Math.sin(az), C = Math.cos(el), S = Math.sin(el), b = [99, -99, 99, -99]; for (const p of rimPts) { const x = p.x * c - p.z * q, y = (p.y - aim.y) * C - (p.x * q + p.z * c) * S; b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); } return b; }, E0 = extent(HOME), E1 = extent(CUT);
  const size = () => { w = hero.clientWidth; h = hero.clientHeight; const r = Math.min(2, devicePixelRatio); rn.setPixelRatio(Math.min(r, res)); rn.setSize(w, h, false); const o = $("#ov"); o.width = w * r; o.height = h * r; };
  const sheet = () => Math.min(h * .54, 480), room = (cut, open) => w < 760 ? (open ? [w * .04, w * .96, 88, h - sheet() - 26] : cut ? [w * .05, w * .95, h * (h < 720 ? .42 : .47), h - 184] : [w * .03, w * .97, h * (h < 720 ? .34 : .41), h - 164]) : open ? [w * .02, w - 450, cut ? 110 : 100, h - (cut ? 104 : 78)] : cut ? [w * .35, w * .975, h < 500 ? 104 : h < 820 ? 196 : 172, h - (h < 500 ? 52 : 104)] : [w * .335, w * .985, h < 500 ? 112 : h < 700 ? 128 : 116, h - 52];
  const fit = (E, a) => { const k = Math.min((a[1] - a[0]) / (E[1] - E[0]), (a[3] - a[2]) / (E[3] - E[2])); return { k, cx: (a[0] + a[1]) / 2, cy: (a[2] + a[3]) / 2, ex: (E[0] + E[1]) / 2, ey: (E[2] + E[3]) / 2 }; };
  const scrolled = () => { down = calm ? 0 : clamp(scrollY / Math.max(1, wrap.offsetHeight - h), 0, 1); if (scrollY > wrap.offsetHeight - h * .6 && place.open) shut(); };
  addEventListener("resize", () => { size(); scrolled(); }); size(); addEventListener("scroll", scrolled, { passive: true });
  const place3 = (now, dt) => {
    turned += (step(.10, .78, down) - turned) * (1 - Math.exp(-dt * 7)); shift += ((aside.classList.contains("open") ? 1 : 0) - shift) * (1 - Math.exp(-dt * 6)); hero.classList.toggle("cut", turned > .5);
    const k = turned, sway = calm || idle < 4 ? 0 : .045 * Math.sin((now - sway0) * .22) * step(4, 7, idle) * (1 - k), az = V.az + sway + (CUT.az - HOME.az) * k, el = clamp(V.el + (CUT.el - HOME.el) * k, .03, 1.45);
    cam.position.set(aim.x + FAR * Math.sin(az) * Math.cos(el), aim.y + FAR * Math.sin(el), aim.z + FAR * Math.cos(az) * Math.cos(el)); cam.lookAt(aim);
    const E = extent({ az, el }), into = (Eh, r) => { const o = fit(E, r); o.k = Math.min(o.k, fit(Eh, r).k); return o; }, a = into(E0, room(false, false)), b = into(E1, room(true, false)), c = into(E0, room(false, true)), d = into(E1, room(true, true)), m = n => mix(mix(a[n], b[n], k), mix(c[n], d[n], k), shift); ppk = m("k") / V.r;
    const g = place.open ? place.p0 : at(W * .46, D * .42), f = .92 * clamp((1 - V.r) / .4, 0, 1), gx = g.x * Math.cos(az) - g.z * Math.sin(az), gy = (g.y - aim.y) * Math.cos(el) - (g.x * Math.sin(az) + g.z * Math.cos(az)) * Math.sin(el), cx = m("cx") - ppk * mix(m("ex"), gx, f), cy = m("cy") + ppk * mix(m("ey"), gy, f); cam.left = -cx / ppk; cam.right = (w - cx) / ppk; cam.top = cy / ppk; cam.bottom = -(h - cy) / ppk; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); V.now = az;
  };
  const pts = new Map(), dot = (x, y, r) => stations.find(s => { const q = toS(s.p); return Math.hypot(q[0] - x, q[1] - y) < r; }); let over = false;
  cv.addEventListener("pointerdown", ev => { cv.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, [ev.clientX, ev.clientY]); moved = 0; V.vaz = V.vel = 0; cv.classList.add("drag"); });
  cv.addEventListener("pointermove", ev => { const p = pts.get(ev.pointerId); if (!p) { const b = cv.getBoundingClientRect(), s = dot(ev.clientX - b.left, ev.clientY - b.top, 11); cv.classList.toggle("dot", !!s); if (s) hover = s.name; else if (over) hover = null; over = !!s; return; } const dx = ev.clientX - p[0], dy = ev.pointerType === "touch" && pts.size === 1 ? 0 : ev.clientY - p[1], far = ev.pointerType === "touch" ? Math.abs(ev.clientY - p[1]) : 0; if (pts.size === 2) { const o = [...pts.entries()].find(([k]) => k !== ev.pointerId)[1], d0 = Math.hypot(p[0] - o[0], p[1] - o[1]), d1 = Math.hypot(ev.clientX - o[0], ev.clientY - o[1]); V.r = clamp(V.r * d0 / d1, .45, 1.6); moved = 99; } else { moved += Math.abs(dx) + Math.abs(dy) + far; V.az -= dx * .0052; V.el = clamp(V.el + dy * .004, .06, 1.45); V.vaz = clamp(-dx * .003, -.03, .03); V.vel = clamp(dy * .002, -.015, .015); } p[0] = ev.clientX; p[1] = ev.clientY; idle = 0; if (moved > 30) $("#hint").style.opacity = 0; });
  const up = ev => { if (!pts.delete(ev.pointerId)) return; cv.classList.remove("drag"); if (ev.type === "pointerup" && moved < 6) { const b = cv.getBoundingClientRect(), g = pick(ev.clientX - b.left, ev.clientY - b.top), s = dot(ev.clientX - b.left, ev.clientY - b.top, ev.pointerType === "touch" ? 15 : 11); if (s) s.lab.click(); else if (g) choose(g[0], g[1], true); else shut(); } };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("dblclick", () => Object.assign(V, HOME));
  const zoom = f => { V.r = clamp(V.r * f, .45, 1.6); idle = 0; };
  cv.addEventListener("wheel", ev => { if (!ev.ctrlKey && !ev.metaKey) return; ev.preventDefault(); zoom(Math.exp(clamp(ev.deltaY, -60, 60) * .006)); }, { passive: false });   // the plain wheel moves the page
  $("#near").addEventListener("click", () => zoom(.84)); $("#far").addEventListener("click", () => zoom(1.19));
  addEventListener("keydown", ev => { if (ev.key === "Escape" && place.open) { const inside = aside.contains(document.activeElement); shut(); if (inside) cv.focus({ preventScroll: true }); } });
  cv.addEventListener("keydown", ev => { const k = ev.key; if (k === "ArrowLeft") V.az -= .12; else if (k === "ArrowRight") V.az += .12; else if (k === "ArrowUp") V.el = clamp(V.el + .08, .06, 1.45); else if (k === "ArrowDown") V.el = clamp(V.el - .08, .06, 1.45); else if (k === "+" || k === "=") zoom(.84); else if (k === "-") zoom(1.19); else if (k === "Home") Object.assign(V, HOME); else if (k === " ") toggle(); else if (k === "Enter") { choose(W * .5, D * .5, true); aside.querySelector(".seg .now").focus({ preventScroll: true }); } else return; idle = 0; ev.preventDefault(); });
  const ray = new T3.Raycaster(), march = (o, d, from, to, n) => { let b = from; for (let i = 1; i <= n; i++) { const s = mix(from, to, i / n), x = o.x + d.x * s, y = o.y + d.y * s, z = o.z + d.z * s, e = x + W / 2, k = D / 2 - z; if (e >= 0 && e <= W && k >= 0 && k <= D) { const g = ground(e, k); if (y < high(g, g)) return [e, k, b]; } b = s; } return null; };
  const pick = (x, y) => { ray.setFromCamera(new T3.Vector2(x / w * 2 - 1, 1 - y / h * 2), cam); const { origin: o, direction: d } = ray.ray, g = march(o, d, FAR - 9, FAR + 9, 1700); if (!g) return null; const q = o.y + d.y * g[2]; return q < high(ground(g[0], g[1]), ground(g[0], g[1])) - .12 ? null : g[0] > .03 && g[0] < W - .03 && g[1] > .03 && g[1] < D - .03 ? g : null; };
  const seen = p => { const d = cam.position.clone().sub(aim).normalize(); return !march(p.clone().addScaledVector(d, .05), d, 0, 6, 190); };

  // ---- time ----------------------------------------------------------------------------------------------------------------
  let t = 0, run = !calm, hold = 0; const SPEED = .55, bar = $("#bar"), pb = $("#play"), icon = () => { pb.innerHTML = run ? `<svg viewBox="0 0 12 12"><path d="M1 0h3v12H1zM8 0h3v12H8z"/></svg>` : `<svg viewBox="0 0 12 12"><path d="M2 0l10 6-10 6z"/></svg>`; pb.setAttribute("aria-label", run ? "Pause" : "Play"); }, toggle = () => { run = !run; icon(); }; icon();
  pb.addEventListener("click", toggle); bar.addEventListener("input", () => { t = bar.value / 1000 * TEND; hold = 0; run = false; icon(); });
  if (calm) t = 3.1;
  const acts = [...document.querySelectorAll("#acts button")].map(b => ({ b, t: +b.dataset.t })); acts.forEach((a, i) => a.b.addEventListener("click", () => { t = a.t; hold = 0; run = true; icon(); step3 = i; since = last; }));
  // the step that the earthquake is in. On a phone where only one text fits, each one stays long enough to be read
  const single = matchMedia("(max-width:760px) and (max-height:829px), (max-width:379px)"); let step3 = -1, since = 0; const pace = now => { let goal = -1; acts.forEach((a, i) => { if (t >= a.t) goal = i; }); if (single.matches && run && step3 >= 0) { if (goal === step3 || now - since < 5.4) goal = step3; else goal = (step3 + 1) % acts.length; } if (goal !== step3) { step3 = goal; since = now; } acts.forEach((a, i) => a.b.classList.toggle("now", i === step3)); };
  $("#spec").innerHTML = [["Solver", "Prometheus, 3D elastic waves"], ["Method", "Staggered-grid finite differences, order 4"], ["Ground", `Quito, ${W.toFixed(1)} × ${D.toFixed(1)} × 4.0 km of a larger model`], ["Fault", "EC-34, reverse, dip 52°"], ["Magnitude", `<mark class="stamp">Mw 5.0</mark> not a forecast`], ["Grid", `${Q.h.toFixed(0)} m, steps of 2.2 ms, up to 6 Hz`], ["Scale", "relief, buildings and motion enlarged"], ["Color", `<b></b>ground moving up<b class="w"></b>moving down`], ["Time", `<i id="now">0.00 s</i> / ${TEND.toFixed(1)} s`]].map(([a, b]) => `<div><span>${a}:</span> ${b}</div>`).join("");

  // ---- drawing over the scene ------------------------------------------------------------------------------------------------
  const ov = $("#ov").getContext("2d"), pr = new T3.Vector3(), toS = p => { pr.copy(p).project(cam); return [(pr.x + 1) * w / 2, (1 - pr.y) * h / 2]; };
  const overlay = (now, dt, ready) => { const named = w >= 760 ? (h < 500 ? 1 - clamp(turned * 2.2, 0, 1) : 1) : h < 720 ? 0 : (1 - clamp(turned * 2.2, 0, 1)) * (1 - shift);
    const r = Math.min(2, devicePixelRatio), lw = w < 760 || h < 500 ? 64 : h < 700 ? 88 : 104, gapY = w < 760 || h < 500 ? 39 : h < 700 ? 41 : 47, top0 = w < 760 ? 40 : h < 500 ? 88 : 92; ov.setTransform(r, 0, 0, r, 0, 0); ov.clearRect(0, 0, w, h); if (ready <= 0) return; ov.globalAlpha = ready;
    const L = stations.map(s => { const p = s.p.clone(); p.y += sample(s.v, t) * 0; const q = toS(p); return { s, x: q[0], y: q[1], z: p.x * Math.sin(V.now) + p.z * Math.cos(V.now) + (hover === s.name ? 99 : 0), on: t >= s.hit && U.uOn.value > .5 }; }).sort((a, b) => a.y - b.y);
    const roof = toS(new T3.Vector3(place.p0.x, place.p0.y + TALL(place.st), place.p0.z));
    const foot = toS(place.p0)[1];
    const bare = w < 760 || h < 500, UP = bare ? 22 : 36, DN = bare ? 4 : 14, lift = bare ? 24 : h < 700 ? 44 : 56, PX = lw + (bare ? 2 : 16), PY = bare ? 23 : gapY + 4, calmTop = lx => w >= 760 && lx > w - 262 - lw / 2 ? (h < 500 ? 104 : 142) : top0, left = w < 760 ? lw / 2 + 8 : hero.classList.contains("cut") || !document.body.matches(".open, .near") ? w * .31 + lw / 2 : lw / 2 + 12;
    // a name has 75 places over its station; each frame every name takes the one that disturbs the others least
    const put = (l, ox, k) => { l.lx = l.x + ox * lw; l.ty = l.y - lift - k * 10; }, off = l => l.ty < calmTop(l.lx) || l.lx < left || l.lx > w - lw / 2 - 8, over = (p, o) => Math.abs(o.lx - p.lx) < PX && Math.abs(o.ty - p.ty) < PY, cross = (p, o) => Math.abs(o.x - p.lx) < lw / 2 + 7 && o.y > p.ty - UP && o.ty < p.ty + DN;
    const guest = COVER.guest, crowd = (x, y, half, up, dn) => guest ? guest.boxes.filter(b => x + half > b[0] && x - half < b[2] && y + dn > b[1] && y - up < b[3]).length : 0;   // Tremi, when it walks over the block
    const price = l => { let c = crowd(l.lx, l.ty, lw / 2 + 10, UP + 4, DN + 4) * 600 + Math.abs(l.lx - l.x) * .42 + (l.y - lift - l.ty) + (off(l) ? 900 : 0) + (Math.abs(roof[0] - l.lx) < lw / 2 + 16 && l.ty > roof[1] - 10 && l.ty - UP - 2 < roof[1] + 60 ? 90 : 0); for (const o of L) if (o !== l) c += (over(l, o) ? 400 : 0) + (cross(l, o) ? 170 : 0) + (cross(o, l) ? 170 : 0) + (Math.abs(o.x - l.lx) < lw / 2 + 10 && o.y > l.ty - UP - 4 && o.y < l.ty + DN + 8 ? 60 : 0); return c; };
    for (const l of L) put(l, l.s.ox || 0, l.s.k || 0);
    for (let n = L[0].s.dx === undefined ? 5 : 1; n > 0; n--) for (const l of L) { let ox = l.s.ox || 0, k = l.s.k || 0, c0 = price(l) - 14; for (const i of [0, .25, -.25, .5, -.5]) for (let j = 0; j < 15; j++) { put(l, i, j); const c = price(l); if (c < c0) { c0 = c; ox = i; k = j; } } l.s.ox = ox; l.s.k = k; put(l, ox, k); }
    for (const l of L) l.full = !(off(l) || crowd(l.lx, l.ty, lw / 2, UP, DN) || L.some(k => k.z > l.z && over(l, k) && !off(k)));
    for (const l of L) { let o = l.full ? 1 : 0; if (!o && !bare) { const tw = l.s.name.length * 8.4, hit = (x, y) => crowd(x, y, tw / 2 + 4, 10, 10) || x - tw / 2 < left - lw / 2 || x + tw / 2 > w - 8 || y < calmTop(x) - 20 || Math.abs(roof[0] - x) < tw / 2 + 22 && y > roof[1] - 12 && y < foot + 56 || L.some(k => k !== l && (k.full && Math.abs(k.lx - x) < (lw + tw) / 2 + 9 && y > k.ty - 46 && y < k.ty + 27 || Math.abs(k.x - x) < tw / 2 + 9 && Math.abs(k.y - y) < 15 || k.tiny && Math.abs(k.lx - x) < tw + 8 && Math.abs(k.ty - 25 - y) < 20)); for (const [a, b] of [[15 + tw / 2, 0], [-15 - tw / 2, 0], [0, 21]]) if (!hit(l.x + a, l.y + b)) { l.tiny = true; l.lx = l.x + a; l.ty = l.y + b + 25; o = 1; break; } }
      const q = 1 - Math.exp(-dt * 9), t = l.s, go = l.full || l.tiny || t.dx === undefined; t.dx = t.dx === undefined ? l.lx - l.x : go ? mix(t.dx, l.lx - l.x, q) : t.dx; t.dy = t.dy === undefined ? l.y - l.ty : go ? mix(t.dy, l.y - l.ty, q) : t.dy; t.show = t.show === undefined ? o : mix(t.show, o, q); t.box = t.box === undefined ? +l.full : mix(t.box, +l.full, q); }
    for (const l of L) { const { s, x, y, on } = l, names = named * s.show, flag = names * s.box, plate = bare ? 0 : flag, hot = hover === s.name, vis = seen(s.p) ? 1 : .35, ty = y - s.dy, lx = x + s.dx, x0 = lx - lw / 2, behind = guest && l.z < guest.z; if (behind) { const b = guest.boxes[0]; ov.save(); ov.beginPath(); ov.rect(0, 0, w, h); ov.rect(b[0], b[1], b[2] - b[0], b[3] - b[1]); ov.clip("evenodd"); } ov.globalAlpha = ready * vis * flag; ov.strokeStyle = on || hot ? "#ff7a3c" : "#b9ada0"; ov.lineWidth = hot ? 2 : 1.1; ov.beginPath(); ov.moveTo(x, y - 6); ov.lineTo(x, ty + (bare ? -8 : 8)); ov.stroke();
      ov.globalAlpha = ready * vis; ov.fillStyle = on || hot ? "#ff6a2a" : "#0c0806"; ov.strokeStyle = on || hot ? "#ffe6d6" : "#d8cabb"; ov.lineWidth = 1.6; ov.beginPath(); ov.arc(x, y, hot ? 8 : 5.5, 0, 7); ov.fill(); ov.stroke(); if (on) { const k = clamp((t - s.hit) / .9, 0, 1); ov.strokeStyle = `rgba(255,122,60,${.8 * (1 - k)})`; ov.beginPath(); ov.arc(x, y, 7 + 24 * k, 0, 7); ov.stroke(); } if (behind) ov.restore();
      ov.globalAlpha = ready * .6 * plate; ov.fillStyle = "#0a0705"; ov.beginPath(); ov.roundRect(x0 - 7, ty - 35, lw + 14, 51, 4); ov.fill(); ov.globalAlpha = ready * plate; ov.strokeStyle = "#ffffff2b"; ov.lineWidth = 1; ov.beginPath(); ov.moveTo(x0, ty); ov.lineTo(x0 + lw, ty); ov.stroke(); ov.strokeStyle = on || hot ? "#ffd9c2" : "#b9ada0"; ov.lineWidth = 1.5; ov.lineJoin = "round"; ov.beginPath(); const N = Math.min(Q.T - 1, Math.floor(t / Q.fdt)); for (let i = 0; i <= N; i++) ov.lineTo(x0 + i / (Q.T - 1) * lw, ty - s.v[i] * 12 * U.uOn.value); ov.stroke();
      s.lab.style.transform = `translate(${lx.toFixed(1)}px,${(ty - 10).toFixed(1)}px) translate(-50%,-50%) translateY(${bare ? -15 : -6}px)`; s.lab.style.opacity = ready * names; s.lab.style.visibility = names > .05 ? "" : "hidden"; s.lab.classList.toggle("on", on); s.chip.classList.toggle("on", on); }
    // the building of the scene
    { const b = toS(place.p0), text = (place.open ? "" : "example building, ") + place.st + (place.st > 1 ? " stories" : " story"); ov.globalAlpha = ready * (w < 760 || h < 500 ? 0 : 1); ov.font = '12px "Departure Mono"'; ov.textAlign = "center"; ov.fillStyle = "#fff3e6"; ov.shadowColor = "#000"; ov.shadowBlur = 7; ov.fillText(text, b[0], b[1] + 44); ov.strokeStyle = "#fff3e6aa"; ov.lineWidth = 1; ov.beginPath(); ov.moveTo(b[0], b[1] + 7); ov.lineTo(b[0], b[1] + 30); ov.stroke(); ov.shadowBlur = 0; ov.textAlign = "left"; }
    // the fault and its name
    const hy = toS(Fv(Q.hyp.map(v => v / 1000))), k = (now * .7) % 1; ov.globalAlpha = ready; ov.strokeStyle = "#fff3e6"; ov.lineWidth = 1.3; ov.beginPath(); ov.arc(...hy, 4, 0, 7); ov.stroke(); ov.globalAlpha = ready * (1 - k) * .7; ov.beginPath(); ov.arc(...hy, 4 + 15 * k, 0, 7); ov.stroke(); ov.globalAlpha = ready; const far = Math.cos(V.now) > .15; ov.fillStyle = "#fff3e6"; ov.font = '13px "Departure Mono"'; if (far) ov.fillText("the rupture starts here", hy[0] + 14, hy[1] + 20);
    // the lengths of the block, with a mark every kilometre
    if (w >= 760 && h >= 500 && Math.cos(V.now) > .05 && Math.sin(V.now) > -.02) {
      const yb = high(B, S0), P = (e, n, y) => toS(new T3.Vector3(X(e), y === undefined ? yb : y, Zs(n))), rule = (a, b, km, side, text) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 70) return; const nx = -dy / L * side, ny = dx / L * side; ov.strokeStyle = "#f2cdaa88"; ov.lineWidth = 1; ov.beginPath(); for (let i = 0; i <= km; i++) { const q = i / km; ov.moveTo(a[0] + dx * q, a[1] + dy * q); ov.lineTo(a[0] + dx * q + nx * 7, a[1] + dy * q + ny * 7); } ov.stroke(); let r0 = Math.atan2(dy, dx); if (r0 > 1.5) r0 -= Math.PI; if (r0 < -1.6) r0 += Math.PI; ov.save(); ov.translate((a[0] + b[0]) / 2 + nx * 17, (a[1] + b[1]) / 2 + ny * 17); ov.rotate(r0); ov.fillStyle = "#c9b7a4"; ov.font = '12px "Departure Mono"'; ov.textAlign = "center"; ov.textBaseline = "middle"; ov.fillText(text, 0, 0); ov.restore(); };
      ov.globalAlpha = ready * .95; rule(P(0, 0), P(W, 0), W, 1, W.toFixed(1) + " km, west to east"); if (Math.sin(V.now) > .2) rule(P(W, 0), P(W, D), D, 1, D.toFixed(1) + " km");
    }
    ov.globalAlpha = 1;
  };

  // ---- start ----------------------------------------------------------------------------------------------------------------
  { let best = null, m = 1e9; for (let i = 0; i < nb; i++) { const b = bld(i), q = Math.hypot(b.e - 2.28, b.n - .77); if (b.h > 25 && q < m) { m = q; best = b; } } choose(best.e, best.n, false); }
  Object.defineProperty(place, "p0", { get: () => at(place.e, place.n) });
  const afoot = (e, n) => { const p = at(e, n); p.y += sample(trace(e, n), t) * U.uAmp.value * U.uOn.value; return p; }, roof = () => { const p = afoot(place.e, place.n), on = SWAY * U.uOn.value * grow; p.x += sample(place.u.e, t) * on; p.y += TALL(place.st); p.z -= sample(place.u.n, t) * on; return toS(p); };
  const skyline = (x0, dx, n) => { const o = new Array(n).fill(1e4); for (let j = 0; j <= 44; j++) for (let i = 0; i <= 130; i++) { const [x, y] = toS(at(i / 130 * W, j / 44 * D)), a = (x - x0) / dx; for (let k = Math.max(0, Math.floor(a - 4)); k <= Math.min(n - 1, a + 4); k++) o[k] = Math.min(o[k], y); } return o; };   // the top of the relief over n columns of the window
  window.COVER = { guest: null, W, D, trace, STEP: Q.fdt, foot: (e, n) => toS(afoot(e, n)), depth: (e, n) => X(e) * Math.sin(V.now) + Zs(n) * Math.cos(V.now), seen: (e, n) => seen(at(e, n)), roof, skyline, V, aim, set: (a, b) => { t = a; if (b !== undefined) { run = b; icon(); } }, get t() { return t; }, get run() { return run; }, TEND, place, choose, panel, shut, stations, respond, U, HOME, pick, toS, extent, fps: 0, get ppk() { return ppk; }, get turned() { return turned; } };
  scrolled(); turned = step(.10, .78, down); place3(0, 0); say(100); await rest(); rn.compile(sc, cam); const t0 = performance.now() / 1000; sway0 = t0; $("#load").classList.add("off"); setTimeout(() => hero.classList.remove("pre"), calm ? 0 : 500); last = t0; let nf = 0, tf = t0;
  const frame = ms => {
    const now = ms / 1000, dt = clamp(now - last, 0, .1); last = now; idle += dt; nf++; if (now - tf > 1) { COVER.fps = nf / (now - tf); nf = 0; tf = now; slow = document.visibilityState === "visible" && COVER.fps < 40 ? slow + 1 : 0; if (slow > 1 && res > .8) { res = Math.max(.8, Math.min(res, devicePixelRatio) * .8); slow = 0; rn.setPixelRatio(Math.min(devicePixelRatio, res)); rn.setSize(w, h, false); } COVER.res = res; } const age = calm || COVER.skip ? 99 : now - t0;
    if (!pts.size) { V.az += V.vaz; V.el = clamp(V.el + V.vel, .06, 1.45); V.vaz *= .9; V.vel *= .87; }
    U.uRev.value = age > 3.2 ? 9 : mix(-4.6, 2.2, step(0, 1, age / 3)); grow = step(2.2, 3.4, age); const ready = step(2.6, 3.6, age);
    if (run && age > 3.3) { if (hold > 0) { hold -= dt; if (hold <= 0) t = 0; } else { t += dt * SPEED; if (t >= TEND) { t = TEND; hold = 1.1; } } }
    U.uOn.value = hold > 0 ? 0 : 1 - step(TEND - .7, TEND, t); const x = clamp(t / Q.fdt, 0, Q.T - 1.001); U.uF.value = (x + .5) / Q.T; U.uG.value = sample(Q.gain, t); U.uT.value = t; U.uNow.value = now; U.uPick.value.z = ready;
    place3(now, dt); tower(t); pace(now); rn.render(sc, cam); overlay(now, dt, ready); const pc = t / TEND * 100; if (document.activeElement !== bar || run) bar.value = pc * 10; bar.style.setProperty("--p", pc + "%"); document.body.classList.toggle("near", V.r < .82); $("#now").textContent = t.toFixed(2) + " s";
    if (place.open) { plot("#rec", [place.v], t); plot("#roof", [place.u.e, place.u.n], t); } turn = seeing && !asleep ? requestAnimationFrame(frame) : 0;
  };
  let seeing = true, asleep = false, turn = requestAnimationFrame(frame); const rouse = () => { if (seeing && !asleep && !turn) { last = tf = performance.now() / 1000; nf = slow = 0; turn = requestAnimationFrame(frame); } };
  COVER.sleep = b => { asleep = b; rouse(); };                                                   // the film of Tremi covers the page: the block rests meanwhile
  new IntersectionObserver(([en]) => { seeing = en.isIntersecting; rouse(); COVER.seeing = seeing; }).observe(hero);
})().catch(e => { console.warn("The scene of Quito did not start:", e.message); document.querySelector("#top").classList.remove("pre"); document.querySelector("#top").classList.add("still"); });
