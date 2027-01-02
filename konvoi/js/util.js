'use strict';
/* Shared helpers: maths, random numbers, geometry batching and shader patching. Everything hangs off window.K. */
window.K = {};
{
const K = window.K;
K.clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
K.lerp = (a, b, t) => a + (b - a) * t;
K.smooth = (a, b, x) => { const t = K.clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
K.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
K.wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
K.rng = seed => { let a = seed >>> 0; const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.range = (a, b) => a + f() * (b - a); f.int = (a, b) => Math.floor(f.range(a, b + 1)); f.pick = l => l[Math.floor(f() * l.length)]; f.chance = p => f() < p; return f; };

/* Smooth curve through [x, y] points that never overshoots. */
/* adds methods and getters to a class that lives in another file */
K.lengkapi = (kelas, o) => Object.defineProperties(kelas.prototype, Object.getOwnPropertyDescriptors(o));
K.curve = pts => { const n = pts.length, m = [], d = [];
  for (let i = 0; i < n - 1; i++) d[i] = (pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]);
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return x => { if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[n - 1][0]) return pts[n - 1][1]; let i = 0; while (x > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1]; }; };

/* Uniforms shared by every patched material. */
K.U = { uTime: { value: 0 }, uWet: { value: 0 }, uNight: { value: 0 }, uSunV: { value: null }, uSunFog: { value: null }, uSunW: { value: null }, uSunCol: { value: null }, uLampCol: { value: null }, tNoise: { value: null }, uWind: { value: 1 }, uHaze: { value: 0 }, uSlow: { value: 1 } };
K.initUniforms = () => { const T = window.THREE, U = K.U; U.uSunV.value = new T.Vector3(0, 1, 0); U.uSunW.value = new T.Vector3(0, 1, 0); U.uSunFog.value = new T.Color(1, 1, 1); U.uSunCol.value = new T.Color(1, 1, 1); U.uLampCol.value = new T.Color(1, .84, .62); };

const COMMON = `
uniform float uTime, uWet, uNight, uWind, uHaze, uSlow; uniform vec3 uSunV, uSunFog, uSunW, uSunCol, uLampCol; uniform sampler2D tNoise;
float gPijar = 0.;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
`;
/* Adds sun-coloured haze to three.js fog, then applies the caller's replacements. */
K.patch = (mat, { uniforms = {}, vHead = '', vBody = [], fHead = '', fBody = [], key }) => {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, K.U, uniforms);
    const rep = (src, list) => { for (const [a, b] of list) { if (!src.includes(a)) console.warn('shader hook missing', a); src = src.replace(a, b); } return src; };
    sh.vertexShader = rep(COMMON + vHead + sh.vertexShader, vBody);
    sh.fragmentShader = rep(COMMON + fHead + sh.fragmentShader, [...fBody, /* how brightly this spot shines by itself, for the glow */ ['#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.a += min(gPijar, 8.);'], ['#include <fog_fragment>', `
#ifdef USE_FOG
  float fogFactor = 1. - exp(-fogDensity * vFogDepth);
  float sunAmt = pow(max(dot(normalize(-vViewPosition), uSunV), 0.), 6.);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(fogColor, uSunFog, sunAmt * .75), fogFactor);
#endif`]]);
  };
  mat.customProgramCacheKey = () => key; return mat; };

/* Collects many shapes into one mesh. Local axes: z is depth, x is width, y is up; at() places them in the world. */
K.Batch = class {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.f = []; this.r = []; this.i = []; this.at(0, 0, 0, 0); }
  at(x, y, z, yaw) { this.ox = x; this.oy = y; this.oz = z; this.cs = Math.cos(yaw); this.sn = Math.sin(yaw); return this; }
  v(x, y, z, nx, ny, nz, u, v, o) {
    this.p.push(this.ox + x * this.cs + z * this.sn, this.oy + y, this.oz - x * this.sn + z * this.cs);
    this.n.push(nx * this.cs + nz * this.sn, ny, -nx * this.sn + nz * this.cs);
    this.u.push(u, v); const c = o.c; this.c.push(c[0], c[1], c[2]); const f = o.f || [0, 0, 0, 0]; this.f.push(f[0], f[1], f[2], f[3]); this.r.push(o.r ?? .85, o.m ?? 0);
    return this.p.length / 3 - 1; }
  quad(a, b, c, d, o, uv) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const w = Math.hypot(ux, uy, uz), h = Math.hypot(vx, vy, vz), q = uv || [0, 0, w, h];
    const i = this.v(...a, nx, ny, nz, q[0], q[1], o); this.v(...b, nx, ny, nz, q[2], q[1], o); this.v(...c, nx, ny, nz, q[2], q[3], o); this.v(...d, nx, ny, nz, q[0], q[3], o);
    this.i.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  /* y is the base of the box. top: options for the roof face. */
  box(x, y, z, w, h, d, o, top) { const a = x - w / 2, b = x + w / 2, e = z - d / 2, g = z + d / 2, t = y + h, k = top || { c: o.c, r: o.r, m: o.m };
    this.quad([a, y, g], [b, y, g], [b, t, g], [a, t, g], o, [0, y, w, t]); this.quad([b, y, e], [a, y, e], [a, t, e], [b, t, e], o, [0, y, w, t]);
    this.quad([b, y, g], [b, y, e], [b, t, e], [b, t, g], o, [0, y, d, t]); this.quad([a, y, e], [a, y, g], [a, t, g], [a, t, e], o, [0, y, d, t]);
    this.quad([a, t, g], [b, t, g], [b, t, e], [a, t, e], k); if (y > .5) this.quad([a, y, e], [b, y, e], [b, y, g], [a, y, g], { c: o.c, r: o.r }); }
  gable(x, y, z, w, h, d, o, over = .5) { const a = x - w / 2 - over, b = x + w / 2 + over, e = z - d / 2 - over, g = z + d / 2 + over, t = y + h;
    this.quad([a, y, g], [b, y, g], [b, t, z], [a, t, z], o); this.quad([b, y, e], [a, y, e], [a, t, z], [b, t, z], o);
    this.quad([a, y, e], [a, y, g], [a, t, z], [a, t, z], o); this.quad([b, y, g], [b, y, e], [b, t, z], [b, t, z], o); this.quad([a, y, e], [b, y, e], [b, y, g], [a, y, g], { c: [.25, .2, .16] }); }
  hip(x, y, z, w, h, d, o, over = .7, k = .3) { const a = x - w / 2 - over, b = x + w / 2 + over, e = z - d / 2 - over, g = z + d / 2 + over, t = y + h, i = x - w * k / 2, j = x + w * k / 2;
    this.quad([a, y, g], [b, y, g], [j, t, z], [i, t, z], o); this.quad([b, y, e], [a, y, e], [i, t, z], [j, t, z], o);
    this.quad([a, y, e], [a, y, g], [i, t, z], [i, t, z], o); this.quad([b, y, g], [b, y, e], [j, t, z], [j, t, z], o); }
  /* profile: [[radius, y], ...] spun round the y axis */
  lathe(x, z, prof, seg, o) { for (let k = 0; k < prof.length - 1; k++) { const [r0, y0] = prof[k], [r1, y1] = prof[k + 1], sl = Math.hypot(r1 - r0, y1 - y0) || 1, ny = (r0 - r1) / sl, nr = (y1 - y0) / sl; const st = this.p.length / 3, len = 2 * Math.PI * Math.max(r0, r1);
      for (let i = 0; i <= seg; i++) { const a = i / seg * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a); this.v(x + s * r0, y0, z + c * r0, s * nr, ny, c * nr, i / seg * len, y0, o); this.v(x + s * r1, y1, z + c * r1, s * nr, ny, c * nr, i / seg * len, y1, o); }
      for (let i = 0; i < seg; i++) { const q = st + i * 2; this.i.push(q, q + 2, q + 3, q, q + 3, q + 1); } } }
  cyl(x, y, z, r, h, o, seg = 10) { this.lathe(x, z, [[r, y], [r, y + h], [0, y + h]], seg, o); }
  /* square beam between two points, in the current frame */
  beam(a, b, t, o) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1, fx = dx / l, fy = dy / l, fz = dz / l; let sx = fz, sy = 0, sz = -fx; const sl = Math.hypot(sx, sz); if (sl < .01) { sx = 1; sz = 0; } else { sx /= sl; sz /= sl; }
    const ux = fy * sz - fz * sy, uy = fz * sx - fx * sz, uz = fx * sy - fy * sx, P = (q, i, j) => [q[0] + (sx * i + ux * j) * t / 2, q[1] + (sy * i + uy * j) * t / 2, q[2] + (sz * i + uz * j) * t / 2];
    for (const [i, j, k, m] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) this.quad(P(a, i, j), P(b, i, j), P(b, k, m), P(a, k, m), o); }
  get empty() { return !this.i.length; }
  geo() { const T = window.THREE, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('aF', new T.Float32BufferAttribute(this.f, 4)); g.setAttribute('aR', new T.Float32BufferAttribute(this.r, 2)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
};
K.hex = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
}
