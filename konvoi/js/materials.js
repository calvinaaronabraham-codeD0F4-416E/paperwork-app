'use strict';
/* The four custom materials: ground, buildings, foliage and lettering. */
{
const K = window.K;
K.makeMaterials = V => { const T = window.THREE, M = K.mat = {};
  const asph = K.texAsphalt(), pave = K.texPave(), grass = K.texGrass(), D = K.bakeDerau(V.renderer); K.U.tNoise.value = D.noise; K.petaCat = D.muka(3, 512);
  K.GU = { tAsph: { value: asph }, tPave: { value: pave }, tGrass: { value: grass }, tRefl: { value: null }, uReflM: { value: new T.Matrix4() }, uReflOn: { value: 0 },
    uLane: { value: new T.Vector4(3, 3.4, 4, .4) }, uOpt: { value: new T.Vector4(0, 0, 35, 4) }, uJ: { value: new T.Vector4(-1e4, -1e4, -1e4, -1e4) }, uRain: { value: 0 }, uSlab: { value: 0 }, uHL: { value: new T.Vector4() },
    /* lean, roughness and openness of each surface; the caustics; and the height of still water, for wet banks */ tAsphM: { value: D.muka(0, 1024, asph) }, tPaveM: { value: D.muka(1, 512, pave) }, tDasar: { value: D.muka(2, 512) }, tCaus: { value: null }, uAir: { value: -1e4 } };

  /* ---------- ground: uv is (sideways metres, metres along the road), aK says what the surface is ---------- */
  M.ground = K.patch(new T.MeshStandardMaterial({ roughness: 1, metalness: 0 }), { key: 'ground', uniforms: K.GU,
    vHead: 'attribute float aK; varying vec2 vDS; varying float vK; varying vec3 vWP; varying vec3 vWN;\n',
    vBody: [['#include <begin_vertex>', '#include <begin_vertex>\n vDS = uv; vK = aK; vWP = (modelMatrix * vec4(position, 1.)).xyz; vWN = normal;']],
    fHead: `varying vec2 vDS; varying float vK; varying vec3 vWP; varying vec3 vWN;
uniform sampler2D tAsph, tPave, tGrass, tRefl, tAsphM, tPaveM, tDasar, tCaus; uniform mat4 uReflM; uniform float uReflOn, uRain, uSlab, uAir; uniform vec4 uLane, uOpt, uJ;
float gRough, gPud, gRefl; vec3 gBump, gGlow;
float band(float x, float c, float w){ float a = fwidth(x) * .75 + 1e-4; return smoothstep(w * .5 + a, w * .5 - a, abs(x - c)) * min(1., w / (a * 1.3)); }
float lum(vec3 c){ return dot(c, vec3(.33)); }
/* lean, roughness (around 0) and openness of a surface at this spot */
vec4 muka(sampler2D t, vec2 uv, float k){ vec4 m = texture2D(t, uv); return vec4((m.xy - .5) * k, m.z - .78, m.w); }
vec3 bumpOf(sampler2D t, vec2 uv, float k){ vec2 e = vec2(1. / 512., 0.); float a = lum(texture2D(t, uv).rgb), b = lum(texture2D(t, uv + e.xy).rgb), c = lum(texture2D(t, uv + e.yx).rgb); return vec3(a - b, 0., a - c) * k; }
float jDist(float s){ vec4 q = abs(vec4(s) - uJ); return min(min(q.x, q.y), min(q.z, q.w)); }
float lampAt(vec2 ds){ float sp = uOpt.z, k = (floor(ds.y / sp + .5)) * sp, a = abs(ds.x) - uOpt.w, h = 8.5; float d1 = (ds.y - k) * (ds.y - k) + a * a; float o = sp - abs(ds.y - k); float d2 = o * o + a * a; return pow(h * h / (h * h + d1), 1.9) + pow(h * h / (h * h + d2), 1.9); }
vec3 roadColor(vec2 ds, bool marks){
  float n1 = texture2D(tNoise, ds / 47.).r, n2 = texture2D(tNoise, ds * vec2(.21, .013)).g, n3 = texture2D(tNoise, ds / 5.3).b;
  vec3 c = texture2D(tAsph, ds / 6.1).rgb; c = mix(c, vec3(.105), .5); c *= mix(vec3(1.), texture2D(tAsph, ds.yx / 17.3 + .37).rgb * 8., .22); c *= .92 + .34 * n1 + .22 * n2;
  gRough = .86 + .1 * n3; float m = uLane.x, w = uLane.y, n = uLane.z, ad = abs(ds.x), x = ad - m, jd = jDist(ds.y);
  float lx = fract(x / w) * w, tr = exp(-pow((abs(lx - w * .5) - .78) / .3, 2.)) * step(0., x) * step(x, n * w); c *= 1. - .16 * tr; gRough -= .09 * tr; float oil = exp(-pow((lx - w * .5) / .34, 2.)); c *= 1. - .13 * oil * n2;
  float patchy = step(.79, texture2D(tNoise, floor(ds / vec2(w, 9.)) * .137).r); c *= 1. - .2 * patchy * step(x, n * w);
  if (marks) {
    float keep = smoothstep(10.9, 11.1, jd), worn = smoothstep(.12, .5, n3 * .7 + n1 * .5), y = 0., wh = 0.;
    for (float i = 1.; i < 5.; i++) { if (i >= n) break; float dash = smoothstep(0., .06, fract(ds.y / 9.) - .02) * smoothstep(.42, .36, fract(ds.y / 9.)); float solid = (uOpt.x > .5 && i < 1.5) ? 1. : mix(dash, 1., smoothstep(46., 40., jd) * step(17., jd)); wh += band(x, i * w, .13) * solid; }
    wh += band(x, n * w - .02, .15);
    if (m > .01) { float e = band(x, .22, .15); if (uOpt.y > .5) y += e; else wh += e; } else { y += (band(ds.x, -.13, .11) + band(ds.x, .13, .11) * smoothstep(.42, .36, fract(ds.y / 9.))); }
    if (uOpt.x > .5) { float bus = smoothstep(.25, .3, x) * smoothstep(w - .12, w - .17, x) * keep; c = mix(c, c * vec3(1.75, .62, .5), bus * .8 * worn); }
    float side = sign(-ds.x), rel = 1e4; for (int i = 0; i < 4; i++) { float q = ds.y - uJ[i]; if (abs(q) < abs(rel)) rel = q; }
    float inRoad = step(.3, x) * step(x, n * w), zeb = step(12.2, abs(rel)) * step(abs(rel), 15.4); wh = mix(wh, 0., zeb); wh += zeb * inRoad * smoothstep(.06, .0, abs(fract(x / 1.) - .5) - .25);
    wh += inRoad * band(ds.y * 1., 0., 0.) + inRoad * band(-rel * side, 17.2, .42);
    wh *= keep; y *= keep;
    if (jd < 11.) { vec2 g = vec2(ds.x + rel, ds.x - rel) / 3.1; float e = m + n * w; float in1 = step(ad, e) * step(abs(rel), 8.); y += in1 * max(band(fract(g.x), .5, .05), band(fract(g.y), .5, .05)) * .9 + step(ad, e) * band(abs(rel), 8., .16); }
    c = mix(c, vec3(.74, .74, .7) * (.72 + .3 * n3), clamp(wh, 0., 1.) * worn * .93); c = mix(c, vec3(.78, .5, .05) * (.75 + .3 * n3), clamp(y, 0., 1.) * worn * .93); gRough = mix(gRough, .62, clamp(wh + y, 0., 1.) * .7); }
  return c; }
`,
    fBody: [['#include <map_fragment>', `
  vec3 gc; gRough = .95; gPud = 0.; gRefl = 0.; gBump = vec3(0.); gGlow = vec3(0.); float gMet = 0.; vec2 ds = vDS; float dist = length(vViewPosition), near = smoothstep(60., 8., dist); int k = int(vK + .5);
  if (k == 0 || k == 8) { gc = roadColor(ds, k == 0 && uSlab < .5); if (uSlab > .5) { /* cast concrete slabs, stained brown by red soil */ float n1 = texture2D(tNoise, ds / 26.).r, n2 = texture2D(tNoise, ds * vec2(.5, .07)).g, h = h12(vec2(floor(ds.y / 5.), step(0., ds.x))); gc = vec3(.168, .127, .108) * (.62 + .42 * n1 + .22 * n2 + .12 * h) * (.72 + lum(gc) * 2.6); float jn = max(band(fract(ds.y / 5.) * 5., 2.5, .045), band(ds.x, 0., .03)); gc *= 1. - .72 * jn; gRough = .9; } gRefl = 1.; vec4 m = muka(tAsphM, ds / 6.1, .75); gBump = vec3(m.x, 0., m.y) * near; gRough = clamp(gRough + m.z * .95, .3, 1.); gc *= .84 + .2 * m.w; }
  else if (k == 10) { vec3 sv = vec3(ds.x, ds.y, 0.); float n1 = texture2D(tNoise, ds / 31.).r; gc = texture2D(tAsph, ds / 6.1).rgb * (.6 + .4 * n1); float wh = band(ds.x, 0., .13) * smoothstep(.45, .4, fract(ds.y / 7.)) + band(abs(ds.x), 6.7, .14); gc = mix(gc, vec3(.7), clamp(wh, 0., 1.) * .8); gRefl = 1.; vec4 m = muka(tAsphM, ds / 6.1, .75); gBump = vec3(m.x, 0., m.y) * near; gRough = clamp(.88 + m.z * .95, .3, 1.); gc *= .84 + .2 * m.w; }
  else if (k == 1) { gc = texture2D(tPave, ds / 3.2).rgb * (.62 + .4 * texture2D(tNoise, ds / 23.).r); float tac = smoothstep(.2, .18, abs(abs(ds.x) - (uLane.x + uLane.y * uLane.z + uLane.w + 1.7))); gc = mix(gc, vec3(.72, .5, .08) * (.7 + .5 * texture2D(tNoise, ds * 1.7).b), tac); gRefl = .35; vec4 m = muka(tPaveM, ds / 3.2, 1.3); gBump = vec3(m.x, 0., m.y) * near; gRough = clamp(.84 + m.z, .35, 1.); gc *= .66 + .4 * m.w; }
  else if (k == 12 || k == 13) { /* brick pavers: square ones on the pavement, long ones laid in a zigzag on the drives */ vec2 g = k == 12 ? ds / vec2(.44, .44) : vec2(ds.x + ds.y, ds.x - ds.y) / vec2(.5, .17); g.x += k == 12 ? 0. : .5 * mod(floor(g.y), 2.); vec2 id = floor(g), f = fract(g), fw = fwidth(g) + 1e-4; float fd = smoothstep(.9, .3, max(fw.x, fw.y)), h = h12(id), n1 = texture2D(tNoise, ds / 17.).r, n3 = texture2D(tNoise, ds / 2.1).b; vec2 e = smoothstep(vec2(.03) - fw, vec2(.05) + fw, f) * smoothstep(vec2(.03) - fw, vec2(.05) + fw, 1. - f); vec3 c0 = k == 12 ? vec3(.4, .318, .25) : vec3(.33, .262, .212); gc = c0 * (.66 + .5 * mix(.5, h, fd) + .28 * n1) * (.84 + .3 * n3) * mix(.88, mix(.42, 1., e.x * e.y), fd); gRefl = .35; vec4 m = muka(tAsphM, ds / 1.9 + id * .37, .9); gBump = vec3(m.x, 0., m.y) * near; gRough = clamp(.86 + m.z * .8 + .12 * (h - .5), .35, 1.); gc *= .72 + .36 * m.w; }
  else if (k == 3) { float a = step(.5, fract(ds.y / 2.)); gc = mix(vec3(.03), vec3(.78), a) * (.66 + .5 * texture2D(tNoise, ds * vec2(1., .23)).b); gRough = .7; }
  else if (k == 4) { float n1 = texture2D(tNoise, ds / 19.).r, n2 = texture2D(tNoise, ds * vec2(.4, .06)).g; gc = vec3(.36, .35, .33) * (.56 + .4 * n1 + .28 * n2); gc *= 1. - .25 * band(fract(ds.y / 6.), .5, .006); gRefl = .25; vec4 m = muka(tAsphM, ds / 8.7, .8); gBump = vec3(m.x, 0., m.y) * near; gRough = clamp(.86 + m.z * .7 + .2 * (n2 - .5), .4, 1.); gc *= .78 + .27 * m.w;
    /* the wall of the canal: wet and green near the water, with light from the ripples playing over it */
    if (uAir > -1e3) { float hw = vWP.y - uAir; if (hw < 2.8) { float bas = smoothstep(.5 + n1 * .35, .06, hw); gc = mix(gc, gc * vec3(.42, .5, .34), bas); gRough = mix(gRough, .22, bas * .8); float kk = min(texture2D(tCaus, vec2(vDS.y, vWP.y * 1.6) / 5.2 + uTime * .013).r, texture2D(tCaus, vec2(vDS.y * .7 + vWP.y, vWP.y * 1.3) / 5.2 - uTime * .011).r); gGlow = gc * uSunCol * max(kk - .7, 0.) * .2 * smoothstep(0., .1, hw) * smoothstep(2.8, .2, hw) * uSunW.y * (1. - uWet) * (1. - uNight); } } }
  else if (k == 14) { /* the bed under the water: mud, silt and round stones */ vec4 m = texture2D(tDasar, vWP.xz / 3.4), m2 = texture2D(tDasar, vWP.zx / 8.3 + .3); float n1 = texture2D(tNoise, vWP.xz / 21.).r, st = smoothstep(.3, .62, m.w); gBump = vec3(m.x - .5, 0., m.y - .5) * 2.4 * near + vec3(m2.x - .5, 0., m2.y - .5); gc = mix(vec3(.2, .155, .095) * (.7 + .6 * n1), mix(vec3(.31, .28, .22), vec3(.2, .22, .2), smoothstep(.35, .65, texture2D(tNoise, vWP.xz / 2.7).g)), st) * (.5 + .7 * m.w) * (.75 + .5 * m2.w); gRough = clamp(m.z, .4, 1.); }
  else if (k == 7) { gc = mix(vec3(.3, .19, .11), vec3(.4, .31, .21), texture2D(tNoise, ds / 13.).r) * (.7 + .5 * texture2D(tNoise, ds / 1.9).b); gBump = bumpOf(tGrass, ds / 5., .6) * near; }
  else if (k == 11) { gc = vec3(.58, .6, .62) * (.8 + .3 * texture2D(tNoise, ds * .6).b); gRough = .4; gMet = .8; }
  else { float n1 = texture2D(tNoise, vWP.xz / 61.).r, n2 = texture2D(tNoise, vWP.zx / 17.).g; gc = texture2D(tGrass, vWP.xz / 7.).rgb; gc = mix(gc, texture2D(tGrass, vWP.zx / 23.).rgb, .45) * (.55 + .5 * n1 + .25 * n2); gc = mix(vec3(lum(gc)), gc, .74) * vec3(1.04, .93, .9); gc = mix(gc, vec3(.27, .22, .13), smoothstep(.66, .86, n2) * .6); gBump = bumpOf(tGrass, vWP.xz / 7., 1.1) * near;
    if (k == 5) { float rw = vWP.y * 5.2 + (texture2D(tNoise, vWP.xz / 90.).r - .5) * 9. + dot(vWP.xz, vec2(.5, .3)); float fw = fwidth(rw), q = sin(rw), vis = smoothstep(3., .8, fw); vec3 tea = mix(vec3(.045, .1, .022), vec3(.1, .175, .035), n1) * (.75 + .5 * texture2D(tNoise, vWP.xz / 2.3).b); float gap = smoothstep(-.55, -.95, q) * vis; gc = mix(tea * mix(.86, .72 + .4 * smoothstep(-.9, .7, q), vis), vec3(.1, .07, .035), gap * .85); gBump = vec3(-cos(rw) * .5, 0., -cos(rw) * .3) * .5 * vis + gBump * .5; } }
  float pn = texture2D(tNoise, ds / vec2(7., 19.)).r * .65 + texture2D(tNoise, ds / 3.7).g * .35; float flatN = smoothstep(.96, .995, vWN.y);
  gPud = smoothstep(.5, .66, pn) * uWet * gRefl * flatN; /* a film of water fills the grain */ gBump *= 1. - .62 * uWet * gRefl; gc *= mix(1., .52, uWet * (k == 14 ? 0. : .85)); gRough = mix(gRough, mix(.34, .05, gPud), uWet * max(gRefl, .3) * (k == 14 ? 0. : 1.));
  if (uRain > 0. && gPud > .1 && near > 0.) { vec2 q = vDS * 2.6; vec2 id = floor(q), f = fract(q) - .5; float t0 = fract(uTime * 1.7 + h12(id)), rr = length(f) - t0 * .5; gBump += vec3(f.x, 0., f.y) * sin(rr * 42.) * exp(-abs(rr) * 24.) * (1. - t0) * .9 * gPud * near * uRain; }
  if (k == 0 || k == 8 || k == 1 || k == 3 || k == 12) gGlow = gc * uLampCol * (pow(lampAt(vDS), 1.35) * 2.9 + .16) * uNight;
  gBump *= 1. - .8 * gPud; diffuseColor.rgb = gc;`],
      ['#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;'], ['#include <metalnessmap_fragment>', 'float metalnessFactor = gMet;'],
      ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(gBump, 0.)).xyz);'],
      ['#include <emissivemap_fragment>', `totalEmissiveRadiance += gGlow;
  if (uReflOn > .5 && gRefl > .5 && uWet > .05) { vec4 rp = uReflM * vec4(vWP, 1.); vec2 ruv = rp.xy / rp.w + gBump.xz * .22 + (texture2D(tNoise, vDS / 2.1).rg - .5) * .012 * (1. - gPud); float cosv = abs(dot(normalize(vViewPosition), normal)); float fr = .03 + .97 * pow(1. - cosv, 4.2);
    float blur = mix(3.6, .4, gPud); vec3 rc = vec3(0.); for (int i = -2; i <= 2; i++) rc += textureLod(tRefl, ruv + vec2(0., float(i) * .006 * (1.2 - gPud)), blur).rgb; rc /= 5.; totalEmissiveRadiance += min(rc, vec3(6.)) * (fr + .05) * uWet * mix(.7, 1.1, gPud); }`]] });

  /* ---------- buildings: aF = window cell width, height, glass share, seed ---------- */
  M.build = K.patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }), { key: 'build',
    vHead: 'attribute vec4 aF; attribute vec2 aR; varying vec2 vM; varying vec4 vF; varying vec2 vR; varying vec3 vWP; varying vec3 vWN;\n',
    vBody: [['#include <begin_vertex>', '#include <begin_vertex>\n vM = uv; vF = aF; vR = aR; vWP = (modelMatrix * vec4(position, 1.)).xyz; vWN = normal;']],
    fHead: `varying vec2 vM; varying vec4 vF; varying vec2 vR; varying vec3 vWP; varying vec3 vWN; float bR, bM; vec3 bE, bN;
vec3 room(vec3 V, vec2 f, vec2 cell, vec3 T, vec3 N, float id){ vec3 d = vec3(dot(V, T), V.y, max(-dot(V, N), .05)); vec2 p = f * cell; float D = 4.5; float tx = (d.x > 0. ? cell.x * 2. - p.x : -p.x - cell.x) / (abs(d.x) < 1e-3 ? 1e-3 : d.x), ty = (d.y > 0. ? cell.y - p.y : -p.y) / (abs(d.y) < 1e-3 ? 1e-3 : d.y), tz = D / d.z; float t = min(tx, min(ty, tz)); vec3 h = vec3(p, 0.) + d * t;
  float l = t == ty ? (d.y > 0. ? 1.5 + 2.2 * step(.55, fract(h.z * .55)) * step(.3, fract(h.x * .8)) : .32) : (t == tz ? .62 + .3 * step(.5, fract(h.x * .7 + id)) * step(h.y, cell.y * .45) : .5); return vec3(l * (1. - .1 * h.z)); }
`,
    fBody: [['#include <color_fragment>', `
  vec3 wall = vColor; bR = vR.x; bM = vR.y; bE = vec3(0.); bN = vec3(0.); float n1 = texture2D(tNoise, vM / 23. + vF.w).r, n2 = texture2D(tNoise, vM * vec2(.35, .025) + vF.w).g, n3 = texture2D(tNoise, vM / 2.3).b;
  if (vF.z < -2.5) { /* an open shop: shelves full of goods, darker towards the back */ vec2 g = vM / vec2(.27, .34); float row = floor(g.y); g.x = g.x * (.6 + .7 * h12(vec2(row, vF.w * 23.))) + h12(vec2(row, vF.w * 53.)) * 3.; vec2 id = floor(g), f = fract(g); float fd = smoothstep(1., .35, max(fwidth(g.x), fwidth(g.y))), h = h12(id + vF.w * 17.), h2 = h12(id.yx + vF.w * 31.); vec3 box = .5 + .5 * cos(6.283 * (h * 1.3 + vec3(0., .33, .6))); box = mix(vec3(dot(box, vec3(.33))), box, .55); box = h12(id * 1.7 + 4.) < .45 ? vec3(.52, .36, .2) * (.7 + .5 * h2) : mix(box, vec3(.8, .77, .7), .4 * h2); float pack = step(.07, f.x) * step(f.x, .93) * smoothstep(.0, .03, f.y) * step(f.y, .45 + .42 * h2), shelf = step(.94, f.y); vec3 c = mix(vec3(.05), box * (.42 + .4 * h2) * (.75 + .5 * f.y), pack); c = mix(c, vec3(.3, .25, .18), shelf); wall = mix(vec3(.2, .17, .14), c, fd) * mix(.22, 1., clamp(vColor.r * 2., 0., 1.)) * (.75 + .25 * smoothstep(2.6, .4, vM.y)); bR = .6; bE = wall * mix(.1, 1.1, uNight);
  } else if (vF.z < -1.5) { /* a rolling steel door */ float y = vM.y * 11., fd = smoothstep(1.3, .4, fwidth(y)), f = fract(y); wall *= mix(.8, .55 + .55 * smoothstep(0., .45, f) * smoothstep(1., .75, f), fd) * (.82 + .3 * n1); wall = mix(wall, vec3(.2, .11, .06), smoothstep(.62, .9, n3 * .55 + n2 * .5) * smoothstep(1.6, .0, vM.y) * .7); float ed = abs(fract(vM.x / 4.6) - .5); wall *= mix(.5, 1., smoothstep(.495, .48, ed)); bR = .48; bM = .35; bN = vec3(0., cos(f * 6.283) * .32, 0.) * fd;
  } else if (vF.z > .01) { vec2 cell = vF.xy, g = vM / cell, id = floor(g), f = fract(g), fw = fwidth(g) + 1e-4; float gl = vF.z; vec2 mg = vec2(1. - gl) * vec2(.5, .62); vec2 a = smoothstep(mg - fw, mg + fw, f) * smoothstep(mg - fw, mg + fw, 1. - f); float win = mix(a.x * a.y, (1. - 2. * mg.x) * (1. - 2. * mg.y), smoothstep(.45, 1.1, max(fw.x, fw.y)));
    float hs = h12(id + vF.w * 91.7), hf = h12(vec2(id.y, vF.w * 37.)); vec3 T = normalize(cross(vec3(0., 1., 0.), vWN)); float far = smoothstep(.5, 1.4, max(fw.x, fw.y));
    bool curtain = gl > .85; vec3 glass = curtain ? wall * (.8 + .35 * hs * (1. - far)) : mix(vec3(.03, .04, .05), vec3(.09, .11, .13), hs);
    if (!curtain) { /* a real window sits back in the wall: shade under its head, a frame, a bar down the middle, and now and then a curtain */ vec2 w = (f - mg) / (1. - 2. * mg); float nr = 1. - far, fx = .05 / (cell.x * gl), fy = .05 / (cell.y * (1. - 2. * mg.y)); float cur = step(.45, hs) * smoothstep(.02, .0, min(w.x, 1. - w.x) - .1 - .32 * hf) * step(.08, w.y); glass = mix(glass, mix(vec3(.5, .46, .38), vec3(.3, .36, .42), h12(id + 2.)) * (.55 + .25 * sin(w.x * 70.)), cur * .6 * nr); glass *= mix(1., .3 + .7 * smoothstep(1., .72, w.y), nr); float fr = max(max(step(w.x, fx), step(1. - fx, w.x)), max(max(step(w.y, fy), step(1. - fy, w.y)), step(abs(w.x - .5), fx * .6))); glass = mix(glass, mix(vec3(.62, .6, .55), vec3(.16, .13, .1), step(.55, h12(vec2(vF.w * 7., 3.)))), fr * nr * .92);
      /* the sill catches light, and rain has drawn streaks below it */ float be = mg.y - f.y, ins = smoothstep(mg.x - .03, mg.x, f.x) * smoothstep(mg.x - .03, mg.x, 1. - f.x); wall *= 1. + .3 * ins * step(0., be) * step(be, .035) * nr; wall *= 1. - .3 * ins * step(.035, be) * smoothstep(mg.y, .03, be) * smoothstep(.35, .7, texture2D(tNoise, vec2(vM.x * .9, vM.y * .03) + vF.w).b) * nr; float ab = f.y - 1. + mg.y; wall *= 1. - .35 * ins * step(0., ab) * smoothstep(.05, 0., ab) * 0.; wall *= 1. - .22 * smoothstep(.025, .0, f.y) * nr; }
    vec3 frame = curtain ? wall * .3 + .035 : wall * (.72 + .3 * n1 + .16 * n2) * (1. - .22 * smoothstep(.5, .9, n2)); float span = curtain ? smoothstep(.2, .16, f.y) * (1. - far) : 0.; glass = mix(glass, glass * .45, span);
    wall = mix(frame, glass, win); bR = mix(curtain ? .4 : .85, .07 + .07 * hs, win); bM = mix(curtain ? .5 : 0., curtain ? .82 : .25, win); bN = (T * (hs - .5) + vec3(0., 1., 0.) * (h12(id.yx + 3.1) - .5)) * .035 * win * (1. - far);
    float p = uNight * (curtain ? .1 + .38 * step(.6, hf) : .3), lit = step(1. - p, hs * .999); if (uNight > .01) { vec3 V = normalize(vWP - cameraPosition); vec3 warm = mix(vec3(1., .66, .34), vec3(.82, .92, 1.), curtain ? step(.3, hf) : step(.72, h12(id + 9.))); vec3 rm = far < .9 ? room(V, f, cell, T, vWN, hs) : vec3(.7); bE = win * mix(lit, p * .75, far) * warm * mix(rm, vec3(.7), far) * (.3 + .7 * h12(id + 5.)) * uNight * .42; }
  } else if (vF.z < -.5) { vec2 g = vM / vec2(.34, .3); g.x += .5 * mod(floor(g.y), 2.); vec2 f = fract(g); float fd = smoothstep(.9, .3, max(fwidth(g.x), fwidth(g.y))); float h = h12(floor(g) + vF.w); wall *= mix(.85, (.62 + .5 * h) * (.5 + .55 * smoothstep(0., .5, f.y)) * (.8 + .25 * sin(f.x * 3.14)), fd) * (.7 + .5 * n1); bN = vec3(0., (f.y - .5) * .5, 0.) * fd;
  } else { wall *= .72 + .3 * n1 + .14 * n3; wall *= 1. - .3 * smoothstep(.45, .85, n2) * step(abs(vWN.y), .5) * step(vR.y, .3) * step(-.5, vF.w); }
  /* dirt and rain change how a wall shines from place to place */ if (vF.y > -.5) { bR = clamp(bR + (n2 - .5) * mix(.28, .05, step(bR, .3)) + (n3 - .5) * .16 * step(.3, bR), .05, 1.); float near = smoothstep(45., 10., length(vViewPosition)) * (vF.w < -.5 ? .12 : 1.); if (near > 0. && bM < .2 && bR > .5) { vec3 T = abs(vWN.y) > .7 ? vec3(1., 0., 0.) : normalize(cross(vec3(0., 1., 0.), vWN)); vec2 g = vec2(texture2D(tNoise, vM / 1.3 + vec2(.006, 0.)).b - texture2D(tNoise, vM / 1.3).b, texture2D(tNoise, vM / 1.3 + vec2(0., .006)).b - texture2D(tNoise, vM / 1.3).b); bN -= (T * g.x + vec3(0., 1., 0.) * g.y) * .9 * near; } }
  gPijar = max(bE.r, max(bE.g, bE.b));
  float ao = vF.w < -.5 ? 1. : smoothstep(0., 3.5, vM.y + .6); if (abs(vWN.y) < .5) wall *= mix(.62, 1., ao);
  if (vF.y < -.5) { bE = vColor * (-vF.y) * mix(.35, 1., uNight); gPijar = max(bE.r, max(bE.g, bE.b)); }
  if (uNight > .01 && vF.y > -.5 && vM.y < 14.) bE += wall * uLampCol * uNight * .6 * smoothstep(16., 1., vM.y) * (1. - .6 * abs(vWN.y));
  bR = mix(bR, bR * .55, uWet); wall *= mix(1., .8, uWet); diffuseColor.rgb *= wall;`],
      ['#include <roughnessmap_fragment>', 'float roughnessFactor = bR;'], ['#include <metalnessmap_fragment>', 'float metalnessFactor = bM;'],
      ['#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(bN, 0.)).xyz);'], ['#include <emissivemap_fragment>', 'totalEmissiveRadiance += bE;']] });

  /* ---------- foliage: aL is 1 for leaves and 0 for wood ---------- */
  const leaf = K.texLeaf(); M.leaf = K.patch(new T.MeshStandardMaterial({ map: leaf, vertexColors: true, roughness: .78, side: T.DoubleSide, alphaTest: .32, alphaToCoverage: true }), { key: 'leaf',
    vHead: 'attribute float aL; varying float vL; varying float vAo;\n',
    vBody: [['#include <begin_vertex>', `#include <begin_vertex>
  vL = aL; vec3 wp = vec3(0.);
  #ifdef USE_INSTANCING
   wp = instanceMatrix[3].xyz;
  #endif
  float sw = uWind * smoothstep(.5, 9., position.y); transformed.x += sin(uTime * 1.3 + wp.x * .3 + position.y * .4) * .16 * sw; transformed.z += cos(uTime * 1.05 + wp.z * .3 + position.x * .5) * .13 * sw; if (aL > .5) transformed += normal * sin(uTime * 3.1 + position.x * 3. + position.z * 2.) * .03 * uWind; vAo = aL > .5 ? clamp(.5 + .5 * normal.y + .22, .34, 1.) : .8;`]],
    fHead: 'varying float vL; varying float vAo;\n' + K.TEMBUS.head,
    fBody: [K.TEMBUS.body, ['#include <map_fragment>', 'if (vL > .5) { /* young leaves at the edge let more through */ gTembus = .5 + .75 * vAo * vAo; gDalam = vec3(.95, 1.28, .22); } vec4 lt = vL > .5 ? texture2D(map, vMapUv) : vec4(1.); diffuseColor *= lt; if (vL > .5) diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.33))), diffuseColor.rgb, .78) * .86; diffuseColor.rgb *= vAo;'], ['#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'],
      ['#include <emissivemap_fragment>', 'if (vL > .5) totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uNight * .22;']] });
  M.leafDepth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: leaf, alphaTest: .4, side: T.DoubleSide });
  M.leafDepth.onBeforeCompile = sh => { sh.vertexShader = 'attribute float aL; varying float vL;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = aL;'); sh.fragmentShader = 'varying float vL;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'if (vL > .5) diffuseColor *= texture2D(map, vMapUv);'); };

  /* ---------- lettering: aR.x is how brightly it glows after dark ---------- */
  M.sign = K.patch(new T.MeshStandardMaterial({ map: K.texSigns(), roughness: .55, side: T.DoubleSide }), { key: 'sign', vHead: 'attribute vec2 aR; varying vec2 vR;\n', vBody: [['#include <begin_vertex>', '#include <begin_vertex>\n vR = aR;']], fHead: 'varying vec2 vR;\n' + K.TEMBUS.head, fBody: [K.TEMBUS.body, ['#include <emissivemap_fragment>', 'vec3 nyala = diffuseColor.rgb * vR.x * mix(vR.y, 1., uNight); totalEmissiveRadiance += nyala; gPijar = max(nyala.r, max(nyala.g, nyala.b)); /* cloth banners glow when the sun is behind them */ gTembus = .8 * step(.1, vR.x) * step(vR.x, .14);']] });
  M.wire = new T.LineBasicMaterial({ color: 0x14130f, transparent: true, opacity: .8 });
};
}
