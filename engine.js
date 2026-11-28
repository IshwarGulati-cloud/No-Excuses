const TAU = Math.PI * 2;
let _s = 20261110;
function rand() { _s = (_s * 1664525 + 1013904223) >>> 0; return _s / 4294967296; }
const rnd = (a, b) => a + rand() * (b - a);
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const LIGHT = norm([-0.35, 0.55, 0.78]);

const PTS = [], HAIR = [], CONN = [], surfSamples = [];
function put(arr, p, c, v, seed, flag) {
  arr.push(p[0], p[1], p[2], c[0], c[1], c[2], v[0], v[1], v[2], seed, flag);
}

function frame(center, axis) {
  const Z = norm(axis);
  let X = cross([0, 1, 0], Z);
  if (Math.hypot(...X) < 1e-3) X = [1, 0, 0];
  X = norm(X);
  const Y = cross(Z, X);
  return {
    pt: p => [center[0] + X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2], center[1] + X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2], center[2] + X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2]],
    dir: p => [X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2], X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2], X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2]],
  };
}

function petalSurface(o) {
  const N = 120, R = new Float32Array(N + 1), Zt = new Float32Array(N + 1), PH = new Float32Array(N + 1);
  let r = (o.r0 ?? 0.03) * o.L, z = 0;
  for (let i = 0; i <= N; i++) {
    const u = i / N, ph = o.phi0 + o.a1 * u + o.a2 * u * u * u;
    R[i] = r; Zt[i] = z; PH[i] = ph;
    r += Math.sin(ph) * o.L / N; z += Math.cos(ph) * o.L / N;
  }
  const ca = Math.cos(o.az), sa = Math.sin(o.az);
  const p0 = o.wp0 ?? 0.78, p1 = o.wp1 ?? 0.72;
  const width = u => o.W * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), p0)), p1);
  function pos(u, v) {
    const uc = clamp(u, 0, 1), f = uc * N, i = Math.min(N - 1, f | 0), t = f - i;
    const rr = R[i] + (R[i + 1] - R[i]) * t, zz = Zt[i] + (Zt[i + 1] - Zt[i]) * t, ph = PH[i] + (PH[i + 1] - PH[i]) * t;
    const w = width(uc), nr = -Math.cos(ph), nz = Math.sin(ph);
    const tw = (o.tw || 0) * uc, ct = Math.cos(tw), st = Math.sin(tw);
    const off = w * (-(o.k || 0) * v * v
      + (o.ruf || 0) * Math.sin(uc * (o.fr || 18) + (o.ph || 0) + v * 1.3) * v * v * smooth(0.15, 0.6, uc)
      + (o.ruf || 0) * 0.5 * Math.sin(uc * (o.fr || 18) * 2.3 + (o.ph || 0) * 2 - v * 2.0) * Math.abs(v) * v * v * uc
      - (o.rib ?? 0.10) * Math.exp(-(v * v) / 0.02));
    const sv = v * w, sideAmt = sv * ct - off * st, nAmt = sv * st + off * ct;
    const rad = rr + nr * nAmt, zloc = zz + nz * nAmt, tang = sideAmt + (o.bend || 0) * uc * uc * o.L;
    return [ca * rad - sa * tang, sa * rad + ca * tang, zloc];
  }
  function inner(u) { const i = Math.round(clamp(u, 0, 1) * N), ph = PH[i]; return [-Math.cos(ph) * ca, -Math.cos(ph) * sa, Math.sin(ph)]; }
  return { pos, width, inner };
}

function addPetal(fr, o, colorFn, nPts, nHair, opts = {}) {
  const S = petalSurface(o);
  const hBase = opts.hBase || [0.97, 0.85, 0.88], hTip = opts.hTip || [1, 0.96, 0.97];
  for (let i = 0; i < nPts; i++) {
    const u = Math.pow(rand(), opts.uPow ?? 0.85), v = rnd(-1, 1), av = Math.abs(v);
    const P = S.pos(u, v), e = 0.004, Pu = S.pos(u + e, v), Pv = S.pos(u, v + e);
    let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
    const ni = S.inner(u);
    if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
    let n = fr.dir(nl);
    const W = fr.pt(P), front = n[2] > 0;
    if (!front) n = [-n[0], -n[1], -n[2]];
    let c = colorFn(u, v, av, front, S);
    const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    let sh = (0.36 + 0.8 * diff) * (0.55 + 0.45 * smooth(0, 0.3, u)) * (0.84 + 0.3 * rand());
    if (rand() < 0.04) sh *= 1.5;
    put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], [0, 0, 0], rand(), 0);
    if (i % 14 === 0) surfSamples.push(W);
  }
  for (let i = 0; i < nHair; i++) {
    const u = 0.06 + 0.94 * Math.pow(rand(), 0.8), v = rand() < 0.5 ? -1 : 1;
    const P = S.pos(u, v), Q = S.pos(Math.min(1.02, u + 0.03 * rnd(-1, 2)), v * 1.3);
    let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
    d = norm([d[0] + rnd(-.45, .45), d[1] + rnd(-.45, .45), d[2] + rnd(-.45, .45)]);
    const len = o.L * rnd(0.025, 0.07) * (rand() < 0.08 ? 2.1 : 1) * (opts.hScale ?? 1);
    const W = fr.pt(P), V = fr.dir(d).map(x => x * len), seed = rand();
    put(HAIR, W, hBase, V, seed, 0); put(HAIR, W, hTip, V, seed, 1);
  }
}

function addLeaf(origin, axis, az, L, W = L * 0.14, nPts = 6000) {
  const fr = frame(origin, axis);
  const leafCol = (u, v, av) => {
    let c = mix3([0.09, 0.25, 0.07], [0.30, 0.50, 0.16], 0.25 + 0.5 * rand() * u);
    return av < 0.06 ? mix3(c, [0.34, 0.54, 0.20], 0.6) : c;
  };
  addPetal(fr, { L, W, az, phi0: rnd(0.9, 1.3), a1: rnd(0.2, 0.6), a2: rnd(0, 0.5), tw: rnd(-.5, .5), bend: rnd(-.1, .1), k: 0.45, ruf: 0.05, fr: 9, ph: rnd(0, TAU) },
    leafCol, nPts, 150, { hBase: [0.45, 0.6, 0.3], hTip: [0.7, 0.8, 0.55], hScale: 0.6 });
}

function addStem(a, ctrl, b, rad, nPts = 4000) {
  for (let i = 0; i < nPts; i++) {
    const t = rand(), m = 1 - t, th = rnd(0, TAU);
    const c = [0, 1, 2].map(q => m * m * a[q] + 2 * m * t * ctrl[q] + t * t * b[q]);
    const n = [Math.cos(th), 0, Math.sin(th)];
    const p = [c[0] + n[0] * rad, c[1], c[2] + n[2] * rad];
    const sh = (0.25 + 0.75 * Math.max(0, n[0] * LIGHT[0] + Math.abs(n[2]) * LIGHT[2])) * rnd(0.8, 1.15);
    put(PTS, p, [0.22 * sh, 0.42 * sh, 0.13 * sh], [0, 0, 0], rand(), 0);
    if (i % 40 === 0) surfSamples.push(p);
  }
}

function buildConnections(maxConn = 5500, dxMin = 0.25, dxMax = 1.3) {
  const bins = new Map(), bh = 0.022;
  surfSamples.forEach((p, i) => { const k = Math.floor(p[1] / bh); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(i); });
  let made = 0, guard = 0;
  while (made < maxConn && guard++ < 200000) {
    const a = surfSamples[rand() * surfSamples.length | 0];
    const row = bins.get(Math.floor(a[1] / bh) + (rand() * 3 | 0) - 1); if (!row) continue;
    const b = surfSamples[row[rand() * row.length | 0]], dx = Math.abs(a[0] - b[0]);
    if (dx < dxMin || dx > dxMax) continue;
    const z = Math.min(a[2], b[2]) - rnd(0.2, 0.5), g = rnd(0.3, 0.9), col = [g, g * 0.95, g * 0.93];
    put(CONN, [a[0], a[1], z], col, [0, 0, 0], rand(), 0);
    put(CONN, [b[0], b[1], z], col, [0, 0, 0], rand(), 0);
    made++;
  }
}

function startWebGL(opts = {}) {
  const cv = document.getElementById('gl');
  const gl = cv.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true });
  const VS = `
attribute vec3 aPos, aCol, aVec; attribute vec2 aSF;
uniform mat3 uR; uniform float uT, uF, uAsp, uPs, uAlpha, uBias, uHair, uYOff;
varying vec4 vC;
vec3 flow(vec3 p, float t){
  return vec3(
    sin(p.y*1.9 + t*0.55) + 0.6*sin(p.z*3.1 + p.x*1.3 + t*0.37),
    sin(p.x*2.2 + t*0.47 + 1.7) + 0.6*sin(p.z*2.7 - t*0.41 + p.y*0.9),
    sin(p.x*2.9 + p.y*1.1 + t*0.43) + 0.6*sin(p.y*2.5 - t*0.52));
}
void main(){
  float s = aSF.x, tip = aSF.y; vec3 p = aPos;
  p += 0.045 * flow(p, uT);
  p += 0.012 * flow(p*3.7 + 4.0, uT*1.9);
  p += 0.0035 * vec3(sin(uT*2.3 + s*90.0), cos(uT*2.9 + s*70.0), sin(uT*1.7 + s*50.0));
  vec3 hv = aVec * uHair * (0.7 + 0.5*sin(uT*1.4 + s*40.0));
  hv += length(aVec) * 0.4 * vec3(sin(uT*2.1 + s*61.0), cos(uT*1.7 + s*47.0), sin(uT*1.3 + s*29.0));
  p += tip * hv;
  vec3 q = uR * p; float w = 6.0 - q.z;
  gl_Position = vec4(q.x*uF/uAsp, (q.y + uYOff)*uF, (-q.z*0.15 - uBias)*w, w);
  gl_PointSize = uPs * 6.0 / w;
  vC = vec4(aCol, uAlpha * (1.0 - 0.45*tip));
}`;
  const FS = `precision mediump float; varying vec4 vC; void main(){ gl_FragColor = vC; }`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);
  const loc = {}, U = {};
  for (const n of ['aPos', 'aCol', 'aVec', 'aSF']) loc[n] = gl.getAttribLocation(prog, n);
  for (const n of ['uR', 'uT', 'uF', 'uAsp', 'uPs', 'uAlpha', 'uBias', 'uHair', 'uYOff']) U[n] = gl.getUniformLocation(prog, n);
  const buf = arr => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return { b, n: arr.length / 11 }; };
  const B = { pts: buf(PTS), hair: buf(HAIR), conn: buf(CONN) };
  const bind = o => {
    gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
    gl.enableVertexAttribArray(loc.aPos); gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 44, 0);
    gl.enableVertexAttribArray(loc.aCol); gl.vertexAttribPointer(loc.aCol, 3, gl.FLOAT, false, 44, 12);
    gl.enableVertexAttribArray(loc.aVec); gl.vertexAttribPointer(loc.aVec, 3, gl.FLOAT, false, 44, 24);
    gl.enableVertexAttribArray(loc.aSF); gl.vertexAttribPointer(loc.aSF, 2, gl.FLOAT, false, 44, 36);
  };
  let W, H, DPR;
  const resize = () => { DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; gl.viewport(0, 0, cv.width, cv.height); };
  addEventListener('resize', resize); resize();
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const setPtr = (cx, cy) => { mouse.tx = cx / W * 2 - 1; mouse.ty = cy / H * 2 - 1; };
  addEventListener('pointermove', e => setPtr(e.clientX, e.clientY));
  addEventListener('touchmove', e => { if (e.touches[0]) setPtr(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  let paused = false, t = 0, last = performance.now();
  addEventListener('keydown', e => {
    if (e.key === ' ' && !/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName)) { paused = !paused; e.preventDefault(); }
  });
  const zoom = opts.zoom ?? 1, yOff = opts.yOff ?? 0.22;
  let lastR = [1, 0, 0, 0, 1, 0, 0, 0, 1], lastF = 1, lastAsp = 1;
  window.projectWorld = p => {
    const qx = lastR[0] * p[0] + lastR[3] * p[1] + lastR[6] * p[2];
    const qy = lastR[1] * p[0] + lastR[4] * p[1] + lastR[7] * p[2];
    const qz = lastR[2] * p[0] + lastR[5] * p[1] + lastR[8] * p[2];
    const w = 6.0 - qz;
    return { x: (qx * lastF / lastAsp / w * 0.5 + 0.5) * W, y: (0.5 - (qy + yOff) * lastF / w * 0.5) * H };
  };
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!paused) t += dt;
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    const ay = Math.sin(t * 0.23) * 0.10 + mouse.x * 0.28, ax = Math.sin(t * 0.17 + 1) * 0.04 + mouse.y * 0.16;
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    const asp = cv.width / cv.height;
    lastR = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
    lastAsp = asp; lastF = Math.min(6 / 2.0, 6 * asp / 1.8) * zoom;
    gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.uniformMatrix3fv(U.uR, false, lastR);
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uAsp, asp); gl.uniform1f(U.uYOff, yOff);
    gl.uniform1f(U.uF, lastF);
    gl.uniform1f(U.uPs, Math.max(1.6, Math.min(cv.height, cv.width * 1.2) / 900 * 2.5));
    gl.uniform1f(U.uHair, 1.0 + 0.45 * Math.sin(t * 0.55));
    gl.disable(gl.BLEND); gl.depthMask(true); gl.uniform1f(U.uAlpha, 1); gl.uniform1f(U.uBias, 0);
    bind(B.pts); gl.drawArrays(gl.POINTS, 0, B.pts.n);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.uniform1f(U.uAlpha, 0.2); bind(B.conn); gl.drawArrays(gl.LINES, 0, B.conn.n);
    gl.uniform1f(U.uAlpha, 0.7); gl.uniform1f(U.uBias, 0.004); bind(B.hair); gl.drawArrays(gl.LINES, 0, B.hair.n);
    if (opts.onFrame) opts.onFrame();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
