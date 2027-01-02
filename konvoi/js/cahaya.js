'use strict';
/* Light and water: noise and surface maps made on the graphics card, soft sun shadows, light that passes through skin and leaves,
   water with its own waves, and the curve that turns light into a picture. */
{
const K = window.K;
const RATA = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

/* paints one fragment shader over a whole texture */
K.pelukis = r => { const T = window.THREE, cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2)); q.frustumCulled = false; sc.add(q);
  return (mat, to) => { q.material = mat; const o = r.getRenderTarget(); r.setRenderTarget(to); r.render(sc, cam); r.setRenderTarget(o); }; };
const bahan = (fragmentShader, uniforms, more = {}) => new window.THREE.ShaderMaterial({ vertexShader: RATA, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: window.THREE.NoBlending, ...more });

/* ---------- procedural noise: gradient noise, its octaves, and cells. Everything repeats after n cells, so the maps tile. ---------- */
const DERAU = `
vec2 acak(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
vec2 arah(vec2 i, float n, float sd){ float a = acak(mod(i, n) + sd).x * 6.2832; return vec2(cos(a), sin(a)); }
float landai(vec2 p, float n, float sd){ vec2 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.), e = vec2(1., 0.);
  return mix(mix(dot(arah(i, n, sd), f), dot(arah(i + e.xy, n, sd), f - e.xy), u.x), mix(dot(arah(i + e.yx, n, sd), f - e.yx), dot(arah(i + e.xx, n, sd), f - e.xx), u.x), u.y); }
float fbm(vec2 uv, float n, float sd, float g){ float v = 0., a = 1., s = 0.; for (int i = 0; i < 5; i++) { v += a * landai(uv * n, n, sd); s += a; n *= 2.; a *= g; sd += 17.3; } return v / s; }
/* x: distance to the nearest cell centre, y: to the edge between cells, z: a number for the cell */
vec3 sel(vec2 uv, float n, float sd){ vec2 p = uv * n, i = floor(p), f = p - i; float a = 9., b = 9., c = 0.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(x, y), k = mod(i + g, n) + sd, o = g + .15 + .7 * acak(k) - f; float d = dot(o, o); if (d < a) { b = a; a = d; c = acak(k + 5.7).x; } else b = min(b, d); } a = sqrt(a); return vec3(a, sqrt(b) - a, c); }
`;
/* R, G: soft noise, bent by more noise. B: fine noise. A: cells */
const PETA_DERAU = `varying vec2 vUv; ${DERAU}
void main(){ vec2 w = vec2(fbm(vUv, 4., 3., .5), fbm(vUv, 4., 61., .5)) * .11; float a = fbm(vUv + w, 4., 11., .55), b = fbm(vUv - w.yx, 4., 131., .55), c = fbm(vUv, 32., 217., .6);
  gl_FragColor = clamp(vec4(.5 + a * 1.85, .5 + b * 1.6, .5 + c * 1.75, sel(vUv, 24., 7.).y), 0., 1.); }`;
/* Surface maps. RG: which way the surface leans. B: roughness. A: how far a spot lies open to the light.
   uMode 0 asphalt, 1 paving (both follow their colour texture, so stones and joints line up), 2 the bed of a river, 3 car lacquer */
const PETA_MUKA = `varying vec2 vUv; uniform sampler2D tSrc; uniform float uMode, uPx; ${DERAU}
float lum(vec2 u){ return dot(texture2D(tSrc, u).rgb, vec3(.33)); }
float tinggi(vec2 u){
  if (uMode < .5) { vec3 c = sel(u, 190., 3.); return lum(u) * 3.2 + (1. - smoothstep(.1, .75, c.x)) * .34 * (.4 + c.z) + fbm(u, 64., 9., .6) * .5; }
  if (uMode < 1.5) return lum(u) * 1.5 + fbm(u, 48., 5., .6) * .35;
  if (uMode < 2.5) { vec3 a = sel(u + fbm(u, 8., 2., .5) * .02, 14., 21.), b = sel(u, 46., 41.); float big = smoothstep(.02, .38, a.y) * step(.42, a.z) * (.55 + a.z * .6), small = smoothstep(.02, .4, b.y) * step(.3, b.z) * .3; return max(big, small) + fbm(u, 16., 31., .6) * .16; }
  return fbm(u, 90., 77., .45) * .5 + fbm(u, 24., 79., .5) * .5; }
void main(){ float e = uPx, h = tinggi(vUv), x = h - tinggi(vUv + vec2(e, 0.)), y = h - tinggi(vUv + vec2(0., e)); float k = uMode < .5 ? 1.3 : uMode < 1.5 ? 1.9 : uMode < 2.5 ? 3.2 : 1.6, ro = .5, open = 1.;
  if (uMode < .5) { ro = .93 - smoothstep(.3, .75, h) * .34 + fbm(vUv, 32., 15., .6) * .18; open = .62 + .38 * smoothstep(.1, .62, h); }
  else if (uMode < 1.5) { ro = .9 - smoothstep(.45, .7, h) * .22 + fbm(vUv, 16., 25., .6) * .25; open = .6 + .4 * smoothstep(.12, .4, h); }
  else if (uMode < 2.5) { ro = mix(.95, .55, smoothstep(.2, .6, h)); open = smoothstep(-.1, .55, h); }
  else { /* haze left by hands and cloths, and dust that settled in spots */ ro = .5 + fbm(vUv, 5., 91., .6) * .9 + fbm(vUv * vec2(1., 1.), 40., 93., .5) * .35; open = smoothstep(.05, .45, fbm(vUv, 12., 95., .65)); }
  gl_FragColor = clamp(vec4(.5 + x * k, .5 + y * k, ro, open), 0., 1.); }`;
K.bakeDerau = r => { const T = window.THREE, lukis = K.pelukis(r), rt = (n, rep = true) => { const t = new T.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }); t.texture.anisotropy = K.aniso || 4; return t; };
  const out = {}, n = rt(512); lukis(bahan(PETA_DERAU, {}), n); out.noise = n.texture;
  out.muka = (mode, size, src) => { const t = rt(size); const m = bahan(PETA_MUKA, { tSrc: { value: src || n.texture }, uMode: { value: mode }, uPx: { value: 1 / size } }); lukis(m, t); m.dispose(); return t.texture; }; return out; };

/* ---------- soft shadows ----------
   The sun is a disc, so a shadow is sharp where the thing touches the ground and blurs with distance from it. First look around for what stands in the
   light and how far away it is, then blur by that distance. shadowRadius carries two numbers: whole part = samples, fraction / 10 = the width of the sun. */
const BAYANG = `
  vec2 putar(float i, float n, float a){ float t = i * 2.39996 + a; return vec2(cos(t), sin(t)) * sqrt((i + .5) / n); }
  float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
    vec3 c = shadowCoord.xyz / shadowCoord.w, cx = dFdx(c), cy = dFdy(c); c.z += shadowBias; vec2 q = abs(c.xy - .5); float tepi = max(q.x, q.y), luar = step(.498, tepi) + step(1., c.z);
    /* the surface leans against the light: let the comparison lean with it, or wide blurs would shade flat ground */
    float det = cx.x * cy.y - cx.y * cy.x; vec2 g = abs(det) < 1e-18 ? vec2(0.) : vec2(cy.y * cx.z - cx.y * cy.z, cx.x * cy.z - cy.x * cx.z) / det; g *= min(1., .75 / max(length(g), 1e-5));
    /* four neighbouring pixels each take a quarter of one large pattern and then share what they found: smooth shade for a quarter of the work */
    vec2 pk = mod(floor(gl_FragCoord.xy), 2.), blok = floor(gl_FragCoord.xy * .5), bagi = .5 - pk; float j = pk.x + 2. * pk.y;
    float n = floor(shadowRadius), lebar = (shadowRadius - n) * .1 * 6.05, R = .0075, px = 1. / shadowMapSize.x, a = fract(52.9829189 * fract(dot(blok, vec2(.06711056, .00583715)))) * 6.2832, z = 0., m = 0., s = 1.;
    float cari = min(8., ceil(n * .62)); for (int i = 0; i < 8; i++) { if (float(i) >= cari) break; float k = (float(i) * 4. + j) * 31. / (cari * 4. - 1.); vec2 o = vec2(cos(k * 2.39996 + a), sin(k * 2.39996 + a)) * R * pow(k / 31., .8); float d = unpackRGBAToDepth(texture2D(shadowMap, c.xy + o)); if (d < c.z + dot(o, g) - .00003) { z += d; m += 1.; } }
    vec2 zm = vec2(z, m); zm += dFdx(zm) * bagi.x; zm += dFdy(zm) * bagi.y;
    if (zm.y > .1) { float w = clamp((c.z - zm.x / zm.y) * lebar, 1.35 * px, R); s = 0.; for (int i = 0; i < 24; i++) { if (float(i) >= n) break; vec2 o = putar(float(i) * 4. + j, n * 4., a) * w; s += step(c.z + dot(o, g), unpackRGBAToDepth(texture2D(shadowMap, c.xy + o))); } s /= n; }
    s += dFdx(s) * bagi.x; s += dFdy(s) * bagi.y; return luar > .5 ? 1. : mix(clamp(s, 0., 1.), 1., smoothstep(.46, .498, tepi)); }
`;
K.softShadow = () => { const C = window.THREE.ShaderChunk, s = C.shadowmap_pars_fragment; if (s.includes('putar(')) return; const a = s.indexOf('float getShadow('); let i = s.indexOf('{', a), d = 0; for (; i < s.length; i++) { if (s[i] === '{') d++; else if (s[i] === '}' && !--d) break; } if (a < 0 || i >= s.length) { console.warn('soft shadows: three.js has changed'); return; } C.shadowmap_pars_fragment = s.slice(0, a) + BAYANG + s.slice(i + 1); };

/* ---------- light that goes in on one side and comes out on another ----------
   gTembus: how thin it is (0 = stone). gDalam: the colour light takes inside. gLunak: how far light creeps round the edge of the shade, per colour. */
K.TEMBUS = { head: 'float gTembus = 0.; vec3 gDalam = vec3(1.), gLunak = vec3(0.);\n',
  body: ['#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void RE_Direct_Tembus( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  if (gTembus > 0. || gLunak.x > 0.) { float nl = dot(geometryNormal, directLight.direction); vec3 w = clamp((nl + gLunak) / ((1. + gLunak) * (1. + gLunak)), 0., 1.) - clamp(nl, 0., 1.) * step(.001, gLunak);
    float lurus = pow(clamp(dot(geometryViewDir, -normalize(directLight.direction + geometryNormal * .3)), 0., 1.), 5.);
    reflectedLight.directDiffuse += directLight.color * RECIPROCAL_PI * material.diffuseColor * (max(w, vec3(0.)) * step(.001, gLunak) + gDalam * gTembus * (.55 * clamp(-nl, 0., 1.) + 1.5 * lurus)); } }
#undef RE_Direct
#define RE_Direct RE_Direct_Tembus
`] };

/* ---------- from light to picture ---------- */
/* The film curve of the Academy Color Encoding System, as fitted by Stephen Hill: bright colours lose their colour the way film does, instead of turning flat. */
K.ACES = `vec3 aces(vec3 v){ v = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * v; vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .4329510) + .238081; return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * (a / b), 0., 1.); }`;
/* Only things that shine may bleed light into the picture. Every material writes how brightly it glows into alpha, above 1. White paint in the sun no longer glows. */
K.pijar = pass => { pass.materialHighPassFilter.dispose(); pass.materialHighPassFilter = new window.THREE.ShaderMaterial({ uniforms: pass.highPassUniforms, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'varying vec2 vUv; uniform sampler2D tDiffuse; void main(){ vec4 t = max(texture2D(tDiffuse, vUv), 0.); vec3 c = min(t.rgb, vec3(14.)); float e = smoothstep(.12, 1.3, t.a - 1.), l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * max(e, .6 * max(0., l - 2.4) / max(l, .001)), 1.); }' }); };

/* ---------- water ----------
   Every frame: 1. waves into a small tiling map; 2. a fine net is bent by those waves as sunlight would be, and where the net bunches up the light is bright:
   those are the caustics; 3. the finished picture is copied, and the surface is drawn over it, bending what lies below and mirroring what stands above. */
const UBIN = 5.2;
const GELOMBANG = `varying vec2 vUv; uniform float uT; void main(){ vec3 s = vec3(0.); float a = 1., f = 2.; for (int i = 0; i < 14; i++) { float q = float(i), an = q * 2.399 + .7; vec2 k = floor(vec2(cos(an), sin(an)) * f + .5); float l = length(k); if (l < .5) continue; float w = sqrt(9.8 * 6.2832 * l / ${UBIN.toFixed(1)}) * .62, p = 6.2832 * dot(k, vUv) + w * uT + q * 1.9; a = .034 / pow(l, 1.32); s += vec3(a * sin(p), a * cos(p) * 6.2832 * k / ${UBIN.toFixed(1)}); f *= 1.17; } gl_FragColor = vec4(s, 1.); }`;
const AIR_V = 'varying vec3 vWP, vWN; varying vec2 vDS; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vWP = w.xyz; vWN = normal; vDS = uv; gl_Position = projectionMatrix * viewMatrix * w; }';
const AIR_F = `varying vec3 vWP, vWN; varying vec2 vDS; uniform sampler2D tCol, tDep, tWave, tCaus, tRefl, tShad, tNoise; uniform mat4 uVP, uIVP, uReflM, uShM; uniform vec2 uRes, uArus; uniform float uReflOn, uTime, uNight, uRain, uRiak, uBusa, uFogD, uShOn; uniform vec3 uCam, uSunW, uSunCol, uZen, uHor, uFog, uSunFog, uSig, uScat, uLampCol; uniform vec4 uCelup;
#include <packing>
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 dunia(vec2 u){ vec4 p = uIVP * vec4(u * 2. - 1., texture2D(tDep, u).x * 2. - 1., 1.); return p.xyz / p.w; }
/* is this point in the sun? */
float cerah(vec3 p, float b){ if (uShOn < .5) return 1.; vec3 c = (uShM * vec4(p, 1.)).xyz; vec2 q = abs(c.xy - .5); if (max(q.x, q.y) > .497 || c.z > 1.) return 1.; float s = 0.; for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 2 ? -1. : 1., i < 2 ? -1. : 1.) * .00045; s += step(c.z - b, unpackRGBAToDepth(texture2D(tShad, c.xy + o))); } return s * .25; }
float kaustik(vec2 p, float lod){ float a = textureLod(tCaus, p / ${UBIN.toFixed(1)}, lod).r, b = textureLod(tCaus, mat2(.8, .6, -.6, .8) * p / ${(UBIN * 1.43).toFixed(2)} + .37, lod).r; return min(a, b) * .9 + a * b * .35; }
vec2 cincin(vec2 p, float sd){ vec2 id = floor(p), f = p - id - .5; float h = h12(id + sd), t = fract(uTime * 1.3 + h), r = length(f) - t * .48; return f / max(length(f), .02) * sin(r * 46.) * exp(-abs(r) * 22.) * (1. - t) * step(.35, h); }
void main(){ vec3 V = vWP - uCam; float dist = length(V); V /= dist; vec2 uv = gl_FragCoord.xy / uRes, p = vWP.xz - uArus; float near = exp(-dist * .012);
  /* the same waves at three sizes, turned so the pattern does not repeat; gusts make some stretches rougher than others */
  float gust = .35 + 1.1 * texture2D(tNoise, vWP.xz / 64. + uTime * .006).r, amp = uRiak * gust; vec2 s = texture2D(tWave, p / ${UBIN.toFixed(1)}).yz; mat2 m1 = mat2(.8, .6, -.6, .8), m2 = mat2(.28, -.96, .96, .28); s += (texture2D(tWave, m1 * p / 14.3 + .31).yz * m1) * .8 + (texture2D(tWave, m2 * p / 1.9).yz * m2) * .42 * near; s *= amp;
  if (uRain > 0.) s += (cincin(vWP.xz * 2.3, 0.) + cincin(vWP.xz * 3.7 + .5, 9.)) * .5 * near * uRain;
  if (uCelup.w > 0.) { vec2 e = vWP.xz - uCelup.xy; float r = length(e), t = uCelup.z; s += e / max(r, .3) * sin(r * 3.2 - t * 8.5) * .32 * uCelup.w * exp(-r * .16) * smoothstep(t * 3.4 + 1., t * 3.4 - 1.5, r) * smoothstep(1., 2.5, r); }
  vec3 N = normalize(vWN + vec3(-s.x, 0., -s.y)), R = reflect(V, N); R.y = abs(R.y);
  /* below: follow the bent ray to the bed and fetch what stands there */
  vec3 lurus = dunia(uv), T = refract(V, N, .7504); float h0 = max(vWP.y - lurus.y, 0.); vec3 q = vWP + T * min(h0 / max(-T.y, .25), 6.); vec4 c = uVP * vec4(q, 1.); vec2 u2 = c.xy / c.w * .5 + .5, sisi = smoothstep(vec2(-.02), vec2(.07), u2) * smoothstep(vec2(-.02), vec2(.07), 1. - u2); /* near the rim of the picture there is nothing to fetch: bend less */ u2 = clamp(mix(uv, u2, smoothstep(0., .25, h0) * sisi.x * sisi.y), vec2(.001), vec2(.999)); vec3 B = dunia(u2); if (B.y > vWP.y + .02) { u2 = uv; B = lurus; }
  float h = max(vWP.y - B.y, 0.), jauh = length(B - vWP); vec3 dasar = texture2D(tCol, u2).rgb; if (dist < 40.) { vec2 k = (u2 - uv) * .016; dasar.r = texture2D(tCol, u2 - k).r; dasar.b = texture2D(tCol, u2 + k).b; }
  vec3 L = refract(-uSunW, vec3(0., 1., 0.), .7504); float sinar = cerah(B, .0006), atas = cerah(vWP, .0006);
  float kc = kaustik(B.xz - L.xz / L.y * (B.y - vWP.y) - uArus, h * .9 + dist * .022) - 1.; dasar *= 1. + kc * 1.25 * sinar * smoothstep(0., .3, h) * exp(-h * .55) * (1. - .85 * uRain) * (1. - uNight) * exp(-dist * .008);
  /* silt drifts in clouds: clear here, thick there */ float lumpur = .5 + 1.1 * smoothstep(.28, .8, texture2D(tNoise, (p + s * .4) / 31.).r * .65 + texture2D(tNoise, p / 11.3 + .6).g * .35); vec3 lewat = exp(-uSig * lumpur * (jauh + h * .7)), dalam = uScat * (.7 + .34 * lumpur) * (uHor * .55 + uZen * .5 + uSunCol * max(uSunW.y, 0.) * .3 * atas + uLampCol * uNight * .03); vec3 bawah = dasar * lewat + dalam * (1. - lewat);
  /* above: the mirrored scene where there is one, else the sky with a dark line of trees along the horizon */
  vec3 langit = mix(uHor, uZen, 1. - exp(-R.y * 3.6)); langit = mix(langit, langit * vec3(.3, .33, .28), smoothstep(.16, .03, R.y) * .75); vec3 pantul = langit;
  if (uReflOn > 0.) { vec4 rp = uReflM * vec4(vWP, 1.); vec2 ru = rp.xy / rp.w + vec2(s.x + s.y * .3, s.y) * (.06 + .5 / (1. + dist * .12)) * .32; pantul = mix(langit, min(textureLod(tRefl, clamp(ru, .002, .998), 1. + 2.2 * smoothstep(.02, .16, length(s))).rgb, vec3(9.)), uReflOn); }
  float cv = clamp(-dot(V, N), 0., 1.), F = .02 + .98 * pow(1. - cv, 5.) / (1. + 9. * amp * amp); vec3 H = normalize(uSunW - V); float ro = .012 + .05 * amp + dist * .0002, nh = clamp(dot(N, H), 0., 1.), d = nh * nh * (ro - 1.) + 1.; float kilau = ro / (3.1416 * d * d) * .25 * (.02 + .98 * pow(1. - clamp(dot(H, -V), 0., 1.), 5.));
  vec3 col = mix(bawah, pantul, F) + uSunCol * min(kilau, 26.) * atas * (1. - uRain);
  /* foam: a thin line where the water meets something, and white water in the mountain river */
  vec2 fp = p * 1.1 + s * .6; float bn = texture2D(tNoise, fp / 3.1).b * .6 + texture2D(tNoise, fp / 9.7 + .2).r * .55, tepi = smoothstep(.34, 0., h0) * smoothstep(.42, .62, bn + .12), deras = uBusa * smoothstep(.8, 1.12, bn + .34 * texture2D(tNoise, vec2(vDS.x / 7., (vDS.y + uArus.y * 0.) / 19.)).g + .2 * smoothstep(1., .1, h0)); float busa = clamp(tepi * .55 + deras, 0., 1.) * exp(-dist * .004);
  col = mix(col, (uHor * .6 + uZen * .35 + uSunCol * max(uSunW.y, .1) * .26 * atas + uLampCol * uNight * .05) * .82, busa * .8);
  float fg = 1. - exp(-uFogD * dist), sa = pow(max(dot(V, uSunW), 0.), 6.); col = mix(col, mix(uFog, uSunFog, sa * .75), fg); gl_FragColor = vec4(col, 1. + min(kilau * atas * (1. - uRain), 3.) * .12); }`;

/* what each kind of water looks like: how fast light of each colour is swallowed per metre, the colour it gives back, wave height, foam, and flow in m/s */
K.AIR = { kota: { sig: [.86, .56, .78], scat: [.085, .1, .058], riak: .6, busa: 0, arus: .3, lihat: 520 }, tol: { sig: [.92, .6, .7], scat: [.082, .1, .072], riak: .8, busa: 0, arus: 0 }, puncak: { sig: [.5, .2, .17], scat: [.05, .1, .095], riak: 1.25, busa: .8, arus: 1.7 } };
K.makeAir = (V, skyU) => { const T = window.THREE, r = V.renderer, U = K.U, lukis = K.pelukis(r), half = { type: T.HalfFloatType, depthBuffer: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter };
  const wave = new T.WebGLRenderTarget(256, 256, half), caus = new T.WebGLRenderTarget(384, 384, half), tw = { value: 0 }, gel = bahan(GELOMBANG, { uT: tw });
  /* the net of light: one unit is one tile, drawn a little too large so that bent edges from the next tile fall inside */
  const jg = [110, 190].map(n => new T.PlaneGeometry(1.5, 1.5, n, n)), jala = new T.ShaderMaterial({ uniforms: { tWave: { value: wave.texture }, uDalam: { value: .98 } }, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true,
    vertexShader: `uniform sampler2D tWave; uniform float uDalam; varying vec2 vA; void main(){ vec2 a = position.xy + .5, s = textureLod(tWave, a, 0.).yz; vA = a; gl_Position = vec4((a + s * uDalam / ${UBIN.toFixed(1)}) * 2. - 1., 0., 1.); }`, fragmentShader: 'varying vec2 vA; void main(){ vec2 a = dFdx(vA), b = dFdy(vA); float i = min(abs(a.x * b.y - a.y * b.x) * 384. * 384., 9.); gl_FragColor = vec4(i, i, i, 1.); }' }), js = new T.Scene(), jm = new T.Mesh(jg[1], jala), jc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); jm.frustumCulled = false; js.add(jm);
  const A = { uniforms: { tCol: { value: null }, tDep: { value: null }, tWave: { value: wave.texture }, tCaus: { value: caus.texture }, tRefl: { value: null }, tShad: { value: null }, tNoise: U.tNoise, uVP: { value: new T.Matrix4() }, uIVP: { value: new T.Matrix4() }, uReflM: { value: new T.Matrix4() }, uShM: { value: new T.Matrix4() }, uRes: { value: new T.Vector2() }, uArus: { value: new T.Vector2() }, uReflOn: { value: 0 }, uTime: U.uTime, uNight: U.uNight, uRain: { value: 0 }, uRiak: { value: 1 }, uBusa: { value: 0 }, uFogD: { value: 0 }, uShOn: { value: 0 }, uCam: { value: new T.Vector3() }, uSunW: U.uSunW, uSunCol: U.uSunCol, uZen: skyU.uZen, uHor: skyU.uHor, uFog: { value: null }, uSunFog: U.uSunFog, uSig: { value: new T.Vector3(1, 1, 1) }, uScat: { value: new T.Vector3() }, uLampCol: U.uLampCol, uCelup: { value: new T.Vector4() } } };
  const u = A.uniforms; K.mat.air = new T.ShaderMaterial({ uniforms: u, vertexShader: AIR_V, fragmentShader: AIR_F, blending: T.NoBlending });
  const salin = bahan('varying vec2 vUv; uniform sampler2D tCol, tDep; void main(){ gl_FragColor = texture2D(tCol, vUv); gl_FragDepth = texture2D(tDep, vUv).x; }', { tCol: u.tCol, tDep: u.tDep }, { depthTest: true, depthWrite: true, depthFunc: T.AlwaysDepth });
  const fr = new T.Frustum(), pv = new T.Matrix4(); A.on = false; A.dekat = null;
  A.jenis = (id, rain) => { const q = K.AIR[id] || K.AIR.kota, k = rain ? 1.5 : 1; u.uSig.value.set(...q.sig).multiplyScalar(k); u.uScat.value.set(...q.scat); if (rain) u.uScat.value.lerp(new T.Vector3(.115, .092, .058), .55); u.uRiak.value = q.riak * (rain ? 1.25 : 1); u.uBusa.value = q.busa; u.uRain.value = rain ? 1 : 0; A.arus = q.arus; /* a narrow canal further away than this is a few pixels: not worth the work */ A.lihat = q.lihat || 1e9; };
  /* which water can be seen from here, and which stretch of it is closest */
  A.cari = (W, cam) => { A.on = false; A.dekat = null; A.jarak = 1e9; if (!W || !W.air.length) return; pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pv); let b = 1e9; for (const m of W.air) { if (!m.parent.visible) continue; const s = m.geometry.boundingSphere; if (!fr.intersectsSphere(s)) continue; A.on = true; const d = s.center.distanceTo(cam.position); A.jarak = Math.min(A.jarak, d - s.radius); if (d < b) { b = d; A.dekat = m; } } if (A.jarak > A.lihat) A.on = false; };
  /* waves and caustics for this moment */
  A.gerak = (dt, h) => { u.uArus.value.x += Math.sin(h) * -A.arus * dt; u.uArus.value.y += Math.cos(h) * -A.arus * dt; if (!A.on) return; tw.value = U.uTime.value; jm.geometry = jg[+(V.q.refl > 0)]; lukis(gel, wave); const o = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false; r.setRenderTarget(caus); r.setClearColor(0, 0); r.clear(); r.render(js, jc); r.setRenderTarget(o); r.autoClear = ac; };
  /* a step of the picture chain: the finished scene comes in, and goes out with the water and everything see-through on top */
  A.pass = { enabled: false, needsSwap: true, clear: false, renderToScreen: false, setSize() {}, dispose() {}, render(rr, out, inp) { const cam = V.camera, sh = V.sun.shadow, ac = rr.autoClear, au = rr.shadowMap.autoUpdate, mw = V.scene.matrixWorldAutoUpdate; V.kedalaman = inp.depthTexture; u.tCol.value = inp.texture; u.tDep.value = inp.depthTexture; u.uRes.value.set(inp.width, inp.height); u.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.uIVP.value.copy(u.uVP.value).invert(); u.uCam.value.copy(cam.position); u.uFog.value = V.scene.fog.color; u.uFogD.value = V.scene.fog.density; u.uShOn.value = sh.map ? 1 : 0; if (sh.map) { u.tShad.value = sh.map.texture; u.uShM.value.copy(sh.matrix); }
    lukis(salin, out); rr.autoClear = false; rr.shadowMap.autoUpdate = false; V.scene.matrixWorldAutoUpdate = false; rr.setRenderTarget(out); cam.layers.set(1); cam.layers.enable(2); rr.render(V.scene, cam); cam.layers.set(0); cam.layers.enable(2); rr.autoClear = ac; rr.shadowMap.autoUpdate = au; V.scene.matrixWorldAutoUpdate = mw; } };
  K.GU.tCaus.value = caus.texture; return A; };
}
