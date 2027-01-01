'use strict';
/* The four custom materials: ground, buildings, foliage and lettering. */
{
const K = window.K;
K.makeMaterials = () => { const T = window.THREE, M = K.mat = {};
  K.U.tNoise.value = K.texNoise();
  const asph = K.texAsphalt(), pave = K.texPave(), grass = K.texGrass();
  K.GU = { tAsph: { value: asph }, tPave: { value: pave }, tGrass: { value: grass }, tRefl: { value: null }, uReflM: { value: new T.Matrix4() }, uReflOn: { value: 0 },
    uLane: { value: new T.Vector4(3, 3.4, 4, .4) }, uOpt: { value: new T.Vector4(0, 0, 35, 4) }, uJ: { value: new T.Vector4(-1e4, -1e4, -1e4, -1e4) }, uRain: { value: 0 }, uHL: { value: new T.Vector4() } };

  /* ---------- ground: uv is (sideways metres, metres along the road), aK says what the surface is ---------- */
  M.ground = K.patch(new T.MeshStandardMaterial({ roughness: 1, metalness: 0 }), { key: 'ground', uniforms: K.GU,
    vHead: 'attribute float aK; varying vec2 vDS; varying float vK; varying vec3 vWP; varying vec3 vWN;\n',
    vBody: [['#include <begin_vertex>', '#include <begin_vertex>\n vDS = uv; vK = aK; vWP = (modelMatrix * vec4(position, 1.)).xyz; vWN = normal;']],
    fHead: `varying vec2 vDS; varying float vK; varying vec3 vWP; varying vec3 vWN;
uniform sampler2D tAsph, tPave, tGrass, tRefl; uniform mat4 uReflM; uniform float uReflOn, uRain; uniform vec4 uLane, uOpt, uJ;
float gRough, gPud, gRefl; vec3 gBump, gGlow;
float band(float x, float c, float w){ float a = fwidth(x) * .75 + 1e-4; return smoothstep(w * .5 + a, w * .5 - a, abs(x - c)) * min(1., w / (a * 1.3)); }
float lum(vec3 c){ return dot(c, vec3(.33)); }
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
  if (k == 0 || k == 8) { gc = roadColor(ds, k == 0); gRefl = 1.; if (near > 0.) gBump = bumpOf(tAsph, ds / 6.1, .55) * near; }
  else if (k == 10) { vec3 sv = vec3(ds.x, ds.y, 0.); float n1 = texture2D(tNoise, ds / 31.).r; gc = texture2D(tAsph, ds / 6.1).rgb * (.6 + .4 * n1); float wh = band(ds.x, 0., .13) * smoothstep(.45, .4, fract(ds.y / 7.)) + band(abs(ds.x), 6.7, .14); gc = mix(gc, vec3(.7), clamp(wh, 0., 1.) * .8); gRefl = 1.; gRough = .88; }
  else if (k == 1) { gc = texture2D(tPave, ds / 3.2).rgb * (.62 + .4 * texture2D(tNoise, ds / 23.).r); float tac = smoothstep(.2, .18, abs(abs(ds.x) - (uLane.x + uLane.y * uLane.z + uLane.w + 1.7))); gc = mix(gc, vec3(.72, .5, .08) * (.7 + .5 * texture2D(tNoise, ds * 1.7).b), tac); gRefl = .35; gRough = .84; if (near > 0.) gBump = bumpOf(tPave, ds / 3.2, .8) * near; }
  else if (k == 3) { float a = step(.5, fract(ds.y / 2.)); gc = mix(vec3(.03), vec3(.78), a) * (.66 + .5 * texture2D(tNoise, ds * vec2(1., .23)).b); gRough = .7; }
  else if (k == 4) { float n1 = texture2D(tNoise, ds / 19.).r, n2 = texture2D(tNoise, ds * vec2(.4, .06)).g; gc = vec3(.36, .35, .33) * (.56 + .4 * n1 + .28 * n2); gc *= 1. - .25 * band(fract(ds.y / 6.), .5, .006); gRefl = .25; gRough = .88; }
  else if (k == 6) { vec2 q = ds / 11. + uTime * vec2(.012, .02); gc = vec3(.055, .062, .045); gRough = .07; gBump = vec3(texture2D(tNoise, q).r - .5, 0., texture2D(tNoise, q * 1.3 + .4).g - .5) * .12 + vec3(texture2D(tNoise, q * 5. - uTime * .03).b - .5, 0., texture2D(tNoise, q * 4.3 + uTime * .02).b - .5) * .05; }
  else if (k == 7) { gc = mix(vec3(.3, .19, .11), vec3(.4, .31, .21), texture2D(tNoise, ds / 13.).r) * (.7 + .5 * texture2D(tNoise, ds / 1.9).b); gBump = bumpOf(tGrass, ds / 5., .6) * near; }
  else if (k == 11) { gc = vec3(.58, .6, .62) * (.8 + .3 * texture2D(tNoise, ds * .6).b); gRough = .4; gMet = .8; }
  else { float n1 = texture2D(tNoise, vWP.xz / 61.).r, n2 = texture2D(tNoise, vWP.zx / 17.).g; gc = texture2D(tGrass, vWP.xz / 7.).rgb; gc = mix(gc, texture2D(tGrass, vWP.zx / 23.).rgb, .45) * (.55 + .5 * n1 + .25 * n2); gc = mix(vec3(lum(gc)), gc, .74) * vec3(1.04, .93, .9); gc = mix(gc, vec3(.27, .22, .13), smoothstep(.66, .86, n2) * .6); gBump = bumpOf(tGrass, vWP.xz / 7., 1.1) * near;
    if (k == 5) { float rw = vWP.y * 5.2 + (texture2D(tNoise, vWP.xz / 90.).r - .5) * 9. + dot(vWP.xz, vec2(.5, .3)); float fw = fwidth(rw), q = sin(rw), vis = smoothstep(3., .8, fw); vec3 tea = mix(vec3(.045, .1, .022), vec3(.1, .175, .035), n1) * (.75 + .5 * texture2D(tNoise, vWP.xz / 2.3).b); float gap = smoothstep(-.55, -.95, q) * vis; gc = mix(tea * mix(.86, .72 + .4 * smoothstep(-.9, .7, q), vis), vec3(.1, .07, .035), gap * .85); gBump = vec3(-cos(rw) * .5, 0., -cos(rw) * .3) * .5 * vis + gBump * .5; } }
  float pn = texture2D(tNoise, ds / vec2(7., 19.)).r * .65 + texture2D(tNoise, ds / 3.7).g * .35; float flatN = smoothstep(.96, .995, vWN.y);
  gPud = smoothstep(.5, .66, pn) * uWet * gRefl * flatN; gc *= mix(1., .52, uWet * (k == 6 ? 0. : .85)); gRough = mix(gRough, mix(.34, .05, gPud), uWet * max(gRefl, .3) * (k == 6 ? 0. : 1.));
  if (uRain > 0. && gPud > .1 && near > 0.) { vec2 q = vDS * 2.6; vec2 id = floor(q), f = fract(q) - .5; float t0 = fract(uTime * 1.7 + h12(id)), rr = length(f) - t0 * .5; gBump += vec3(f.x, 0., f.y) * sin(rr * 42.) * exp(-abs(rr) * 24.) * (1. - t0) * .9 * gPud * near * uRain; }
  if (k == 0 || k == 8 || k == 1 || k == 3) gGlow = gc * uLampCol * (lampAt(vDS) * 3.1 + .3) * uNight;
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
  if (vF.z > .01) { vec2 cell = vF.xy, g = vM / cell, id = floor(g), f = fract(g), fw = fwidth(g) + 1e-4; float gl = vF.z; vec2 mg = vec2(1. - gl) * vec2(.5, .62); vec2 a = smoothstep(mg - fw, mg + fw, f) * smoothstep(mg - fw, mg + fw, 1. - f); float win = mix(a.x * a.y, (1. - 2. * mg.x) * (1. - 2. * mg.y), smoothstep(.45, 1.1, max(fw.x, fw.y)));
    float hs = h12(id + vF.w * 91.7), hf = h12(vec2(id.y, vF.w * 37.)); vec3 T = normalize(cross(vec3(0., 1., 0.), vWN)); float far = smoothstep(.5, 1.4, max(fw.x, fw.y));
    bool curtain = gl > .85; vec3 glass = curtain ? wall * (.8 + .35 * hs * (1. - far)) : mix(vec3(.03, .04, .05), vec3(.09, .11, .13), hs);
    vec3 frame = curtain ? wall * .3 + .035 : wall * (.72 + .3 * n1 + .16 * n2) * (1. - .22 * smoothstep(.5, .9, n2)); float span = curtain ? smoothstep(.2, .16, f.y) * (1. - far) : 0.; glass = mix(glass, glass * .45, span);
    wall = mix(frame, glass, win); bR = mix(curtain ? .4 : .85, .07 + .07 * hs, win); bM = mix(curtain ? .5 : 0., curtain ? .82 : .25, win); bN = (T * (hs - .5) + vec3(0., 1., 0.) * (h12(id.yx + 3.1) - .5)) * .035 * win * (1. - far);
    float p = uNight * (curtain ? .1 + .38 * step(.6, hf) : .3), lit = step(1. - p, hs * .999); if (uNight > .01) { vec3 V = normalize(vWP - cameraPosition); vec3 warm = mix(vec3(1., .66, .34), vec3(.82, .92, 1.), curtain ? step(.3, hf) : step(.72, h12(id + 9.))); vec3 rm = far < .9 ? room(V, f, cell, T, vWN, hs) : vec3(.7); bE = win * mix(lit, p * .75, far) * warm * mix(rm, vec3(.7), far) * (.3 + .7 * h12(id + 5.)) * uNight * .42; }
  } else if (vF.z < -.5) { vec2 g = vM / vec2(.34, .3); g.x += .5 * mod(floor(g.y), 2.); vec2 f = fract(g); float fd = smoothstep(.9, .3, max(fwidth(g.x), fwidth(g.y))); float h = h12(floor(g) + vF.w); wall *= mix(.85, (.62 + .5 * h) * (.5 + .55 * smoothstep(0., .5, f.y)) * (.8 + .25 * sin(f.x * 3.14)), fd) * (.7 + .5 * n1); bN = vec3(0., (f.y - .5) * .5, 0.) * fd;
  } else { wall *= .72 + .3 * n1 + .14 * n3; wall *= 1. - .3 * smoothstep(.45, .85, n2) * step(abs(vWN.y), .5) * step(vR.y, .3); }
  float ao = smoothstep(0., 3.5, vM.y + .6); if (abs(vWN.y) < .5) wall *= mix(.62, 1., ao);
  if (vF.y < -.5) bE = vColor * (-vF.y) * mix(.35, 1., uNight);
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
    fHead: 'varying float vL; varying float vAo;\n',
    fBody: [['#include <map_fragment>', 'vec4 lt = vL > .5 ? texture2D(map, vMapUv) : vec4(1.); diffuseColor *= lt; if (vL > .5) diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.33))), diffuseColor.rgb, .78) * .86; diffuseColor.rgb *= vAo;'], ['#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'],
      ['#include <emissivemap_fragment>', 'if (vL > .5) { float back = pow(max(dot(-normalize(vViewPosition), uSunV), 0.), 2.); totalEmissiveRadiance += diffuseColor.rgb * uSunCol * vec3(.95, 1., .45) * back * .24 + diffuseColor.rgb * uLampCol * uNight * .22; }']] });
  M.leafDepth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: leaf, alphaTest: .4, side: T.DoubleSide });
  M.leafDepth.onBeforeCompile = sh => { sh.vertexShader = 'attribute float aL; varying float vL;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = aL;'); sh.fragmentShader = 'varying float vL;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'if (vL > .5) diffuseColor *= texture2D(map, vMapUv);'); };

  /* ---------- lettering: aR.x is how brightly it glows after dark ---------- */
  M.sign = K.patch(new T.MeshStandardMaterial({ map: K.texSigns(), roughness: .55, side: T.DoubleSide }), { key: 'sign', vHead: 'attribute vec2 aR; varying vec2 vR;\n', vBody: [['#include <begin_vertex>', '#include <begin_vertex>\n vR = aR;']], fHead: 'varying vec2 vR;\n', fBody: [['#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vR.x * mix(vR.y, 1., uNight);']] });
  M.wire = new T.LineBasicMaterial({ color: 0x14130f, transparent: true, opacity: .8 });
};
}
