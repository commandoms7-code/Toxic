/* ============================================================
   ✏️  هون فيك تغيّري — Edit only this block
   ============================================================ */
const CONFIG = {
  // Your own legally obtained song. Put the file in assets/music/ with this name.
  musicFile: 'assets/music/song.mp3',
  // Optional: record yourself saying "3... 2... 1... Happy New Year!" (one number per second).
  voiceFile: 'assets/music/voice.mp3',
  bpm: 0,           // 0 = detect the song's tempo automatically
  messages: [
    'يا حلوة إنتي، بلّشت سنة جديدة وأنا كل اللي بتمناه تضلّي فيها حدّي ❤️',
    'سنة جديدة وحلوة عليكي، يا رب كل أيامك تكون حلوة متلك.',
    'بتعرفي شو أحلى شي بالسنة الجديدة؟ إنك إنتي بعدك فيها.',
    'يا عيوني، بتمنالك سنة مليانة ضحكة وفرح ونجاح، وما تشوفي فيها إلا كل شي حلو.',
    'وإذا بدي اطلب أمنية وحدة لهالسنة، فهي إنو نضلّ نخلق ذكريات حلوة سوا.',
    'كل سنة وإنتي أحلى صدفة وأحلى شخص بحياتي.',
    'وبدي قلك شغلة… ديري بالك ع حالك، لأنك غالية عليّي أكتر ما بتتخيّلي.'
  ],
  letter: 'حبيبتي، سنة جديدة عم تبلّش، وبدي ياها تكون بداية لكل شي حلو بحياتك. بتمنالك تحققي كل أحلامك، وتضلّي مبسوطة ومرتاحة، وتضلّ ضحكتك ما تفارقك. شكراً لأنك جزء من أيامي. بحب وجودك بحياتي، وإن شاء الله هالسنة تكون أحلى من كل اللي قبلها. ❤️',
  final1: 'كل سنة وإنتي إلي، وكل سنة وأنا عم بحبك أكتر ❤️',
  final2: '2027 رح تكون أحلى… لأنك فيها.',
  floatingWords: ['بحبك', 'يا قلبي', 'حبيبتي', 'يا عيوني', 'يا روحي', 'إنتي وبس']
};

/* ============================================================ */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const fail = () => { $('loader').innerHTML = '<p class="fallback">' + CONFIG.final1 + '<br><br>' + CONFIG.letter + '</p>'; };
if (!window.THREE || !window.gsap || !window.GLYPHS) return fail();
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
const canvas = $('scene');
let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { return fail(); }

const mobile = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp;
const C = h => new T.Color(h);
const GOLD = C('#ffc861'), PINK = C('#ff4f9d'), VIOLET = C('#9b5cff'), CREAM = C('#fff0c4');
const PARTY = [GOLD, GOLD, CREAM, PINK, VIOLET, C('#4fc3ff'), C('#ff7a59')];
let dpr = Math.min(devicePixelRatio || 1, mobile ? 1.6 : 2);
let bloomOn = renderer.capabilities.isWebGL2;
renderer.setClearColor(0x000000, 1);

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(45, 1, .1, 500);
const uni = { uTime: { value: 0 }, uScale: { value: 1 }, uBeat: { value: 0 }, uPointer: { value: new T.Vector2(9, 9) }, uAspect: { value: 1 } };

/* ---------- textures & environment ---------- */
function makeCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return new T.CanvasTexture(c); }
const glowTex = makeCanvas(128, 128, g => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.2, 'rgba(255,255,255,.5)'); r.addColorStop(.55, 'rgba(255,255,255,.1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});
const additive = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
function glow(color, size, opacity) {
  const s = new T.Sprite(new T.SpriteMaterial(Object.assign({ map: glowTex, color, opacity }, additive)));
  s.scale.set(size, size, 1); return s;
}
{
  const env = new T.Scene();
  env.background = C('#08050c');
  [['#ffc861', 3, -7, 4, 4, 4, 9], ['#ff4f9d', 2, 8, 1, 1, 4, 9], ['#9b5cff', 1.8, 0, -2, -9, 12, 5], ['#fff4dd', 3, 2, 8, 5, 6, 3]].forEach(([c, k, x, y, z, w, h]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: C(c).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  });
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, .04).texture;
  pm.dispose();
  env.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } });
}
scene.add(new T.HemisphereLight(0x8d7cc0, 0x1a0a08, .55));
const key = new T.DirectionalLight(0xffedd0, .9); key.position.set(3, 7, 8); scene.add(key);
const lampPink = new T.PointLight(0xff3d93, 1.6, 22); lampPink.position.set(-6, 3, 2); scene.add(lampPink);
const lampViolet = new T.PointLight(0x8a4bff, 1.7, 22); lampViolet.position.set(6, 3, -1); scene.add(lampViolet);

/* ---------- point clouds: stars react to the finger ---------- */
const dotFrag = `varying vec3 vC; varying float vA;
  void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; gl_FragColor=vec4(vC,(smoothstep(1.,0.,d)*.5+smoothstep(.45,0.,d))*vA); }`;
const dotMat = vertexShader => new T.ShaderMaterial(Object.assign({ uniforms: uni, vertexShader, fragmentShader: dotFrag }, additive));
function cloud(count, place, mode) {
  const p = new Float32Array(count * 3), c = new Float32Array(count * 3), s = new Float32Array(count), r = new Float32Array(count);
  for (let i = 0; i < count; i++) { const o = place(i); p.set(o.p, i * 3); c.set([o.c.r, o.c.g, o.c.b], i * 3); s[i] = o.s; r[i] = Math.random(); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aC', new T.BufferAttribute(c, 3));
  g.setAttribute('aS', new T.BufferAttribute(s, 1)); g.setAttribute('aR', new T.BufferAttribute(r, 1));
  const move = mode === 'glitter' ? 'p.y=14.-mod((14.-p.y)+uTime*(.5+aR*1.1),17.); p.x+=sin(uTime*.7+aR*50.)*.4;' : '';
  const react = mode === 'stars' ? `vec2 n=gl_Position.xy/gl_Position.w-uPointer; n.x*=uAspect; float near=smoothstep(.35,0.,length(n));
      gl_Position.xy+=normalize(n+.0001)*near*.07*gl_Position.w; gl_PointSize*=1.+near*2.8; vA=min(1.,vA+near);` : '';
  const pts = new T.Points(g, dotMat(`attribute vec3 aC; attribute float aS,aR; uniform float uTime,uScale,uBeat,uAspect; uniform vec2 uPointer; varying vec3 vC; varying float vA;
    void main(){ vec3 p=position; ${move}
      vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
      gl_PointSize=aS*uScale*(1.+uBeat*.25)/max(1.,-mv.z); vC=aC; vA=.5+.5*sin(uTime*(1.+aR*3.)+aR*70.); ${react} }`));
  pts.frustumCulled = false;
  return pts;
}
scene.add(cloud(mobile ? 1800 : 3600, () => {
  const v = V().randomDirection().multiplyScalar(rand(70, 160)); v.y = Math.abs(v.y) * .9 - 8;
  return { p: [v.x, v.y, v.z], c: Math.random() < .7 ? CREAM : pick(PARTY), s: Math.random() < .04 ? rand(2.6, 4) : rand(.7, 1.7) };
}, 'stars'));
const nearStars = cloud(mobile ? 120 : 240, () => ({ p: [rand(-13, 13), rand(-3, 13), rand(-12, 1)], c: pick([GOLD, CREAM, PINK, VIOLET]), s: rand(1.2, 3.4) }), 'stars');
scene.add(nearStars);
const glitter = cloud(mobile ? 350 : 800, () => ({ p: [rand(-11, 11), rand(-3, 14), rand(-8, 6)], c: Math.random() < .8 ? GOLD : CREAM, s: rand(.7, 2.6) }), 'glitter');
glitter.visible = false; scene.add(glitter);

/* ---------- Beirut-night skyline, moon & dance floor ---------- */
const world = new T.Group(); scene.add(world);
{
  const tex = makeCanvas(1024, 256, (g, w, h) => {
    let x = 0;
    while (x < w) {
      const bw = rand(26, 62), bh = rand(50, 190);
      g.fillStyle = '#0b0714'; g.fillRect(x, h - bh, bw, bh);
      g.fillStyle = '#2a1a40'; g.fillRect(x, h - bh, bw, 2);
      for (let yy = h - bh + 10; yy < h - 8; yy += 13) for (let xx = x + 6; xx < x + bw - 6; xx += 11)
        if (Math.random() < .2) { g.fillStyle = pick(['#ffd27a', '#ffb347', '#ff7ab8', '#b58cff']); g.fillRect(xx, yy, 4, 6); }
      x += bw + rand(1, 5);
    }
  });
  const sky = new T.Mesh(new T.PlaneGeometry(110, 27), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  sky.position.set(0, 8, -48); world.add(sky);
  const moon = new T.Group();
  const disc = makeCanvas(256, 256, g => {
    g.fillStyle = '#ffe7ad'; g.beginPath(); g.arc(128, 128, 86, 0, 7); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(163, 106, 80, 0, 7); g.fill();
  });
  const m = new T.Sprite(new T.SpriteMaterial({ map: disc, transparent: true, depthWrite: false })); m.scale.set(8, 8, 1);
  moon.add(glow('#ffb84d', 17, .22), m); moon.position.set(-9, 30, -58); world.add(moon);
}
const floorUni = { uTime: uni.uTime, uBeat: uni.uBeat, uStep: { value: 0 } };
const floor = new T.Mesh(new T.CircleGeometry(5.4, 72), new T.ShaderMaterial({
  uniforms: floorUni, transparent: true,
  vertexShader: `varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec2 p; uniform float uTime,uBeat,uStep;
    void main(){ float r=length(p)/5.4, a=atan(p.y,p.x);
      float ring=floor(r*6.), seg=floor((a+3.14159)/6.28318*(6.+ring*4.));
      float h=fract(sin(ring*37.1+seg*91.7+uStep*13.3)*4375.5);
      vec3 c=h<.33?vec3(1.,.72,.25):h<.66?vec3(1.,.22,.58):vec3(.52,.28,1.);
      float lit=step(.62,fract(h*7.))*(.22+.5*uBeat);
      float edge=smoothstep(.0,.08,fract(r*6.))*smoothstep(1.,.92,fract(r*6.))*smoothstep(0.,.06,fract((a+3.14159)/6.28318*(6.+ring*4.)));
      vec3 col=vec3(.025,.015,.045)+c*lit*edge*(1.-r*.55);
      col+=vec3(1.,.76,.35)*smoothstep(.018,.0,abs(r-.975))*(1.+uBeat);
      col+=vec3(1.,.76,.35)*smoothstep(.008,.0,abs(r-.9))*.5;
      gl_FragColor=vec4(col,smoothstep(1.,.985,r)*.96); }`
}));
floor.rotation.x = -Math.PI / 2; world.add(floor);
const beams = [];
[['#ffc861', -5.5], ['#ff4f9d', -2], ['#9b5cff', 2], ['#ffc861', 5.5]].forEach(([c, x], i) => {
  const geo = new T.ConeGeometry(1.5, 13, 24, 1, true); geo.translate(0, -6.5, 0);
  const b = new T.Mesh(geo, new T.ShaderMaterial(Object.assign({
    uniforms: { c: { value: C(c) }, o: { value: 0 } }, side: T.DoubleSide,
    vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 c; uniform float o; varying vec2 v; void main(){ gl_FragColor=vec4(c,pow(v.y,2.2)*.19*o); }`
  }, additive)));
  b.position.set(x, 11, -5); b.userData.i = i; beams.push(b); world.add(b);
});

/* ---------- 3D heart geometry ---------- */
const heartXY = t => [Math.pow(Math.sin(t), 3), (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16];
function heartGeometry(seg, rings) {
  const pos = [], idx = [];
  for (let j = 0; j <= rings; j++) {
    const phi = -Math.PI / 2 + Math.PI * j / rings, c = Math.pow(Math.max(0, Math.cos(phi)), .72), s = Math.sin(phi);
    for (let i = 0; i < seg; i++) { const [x, y] = heartXY(i / seg * Math.PI * 2); pos.push(x * c, -.05 + (y + .05) * c, .46 * Math.sign(s) * Math.pow(Math.abs(s), .9)); }
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
    const a = j * seg + i, b = j * seg + (i + 1) % seg;
    idx.push(a, a + seg, b, b, a + seg, b + seg);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const heartHi = heartGeometry(mobile ? 90 : 130, mobile ? 36 : 54), heartLo = heartGeometry(28, 12);
const gloss = (color, emissive, k) => new T.MeshPhysicalMaterial({ color, emissive, emissiveIntensity: k, metalness: .3, roughness: .18, clearcoat: 1, clearcoatRoughness: .1, side: T.DoubleSide });
const heartRed = gloss(0xe8146a, 0x8a0636, .65), heartGold = gloss(0xffbe52, 0x7a4300, .6), heartVio = gloss(0x8f4dff, 0x2a0a80, .6);

/* ---------- golden 3D text ---------- */
const goldFace = new T.MeshStandardMaterial({ color: 0xffe09a, emissive: 0xb87a12, emissiveIntensity: .8, metalness: .92, roughness: .24, envMapIntensity: 1.5 });
const goldSide = new T.MeshStandardMaterial({ color: 0xc8791f, emissive: 0x3a1600, metalness: 1, roughness: .32 });
const glyphs = new Map();
function glyph(ch) {
  if (glyphs.has(ch)) return glyphs.get(ch);
  let geo = null; const e = GLYPHS[ch];
  if (e && e[1]) {
    const path = new T.ShapePath(), t = e[1].split(' '); let i = 0;
    const n = () => t[i++] * .001;
    while (i < t.length) {
      const c = t[i++];
      if (c === 'M') path.moveTo(n(), n());
      else if (c === 'L') path.lineTo(n(), n());
      else if (c === 'Q') path.quadraticCurveTo(n(), n(), n(), n());
      else if (c === 'C') path.bezierCurveTo(n(), n(), n(), n(), n(), n());
    }
    // Cinzel may be drawn in either direction: pick the winding that yields solid letters
    let shapes = path.toShapes(false);
    if (!shapes.length) shapes = path.toShapes(true);
    geo = new T.ExtrudeGeometry(shapes, { depth: .17, curveSegments: mobile ? 4 : 7, bevelEnabled: true, bevelThickness: .03, bevelSize: .014, bevelSegments: 3 });
  }
  glyphs.set(ch, geo); return geo;
}
function text3d(str) {
  const g = new T.Group(), letters = [], meshes = []; let x = 0;
  for (const ch of str) {
    const geo = glyph(ch);
    if (geo) { const h = new T.Group(), m = new T.Mesh(geo, [goldFace, goldSide]); m.position.set(x, -.36, -.09); h.add(m); g.add(h); letters.push(h); meshes.push(m); }
    x += (GLYPHS[ch] ? GLYPHS[ch][0] : 300) * .001 + .02;
  }
  meshes.forEach(m => m.position.x -= x / 2);
  g.userData = { letters, width: x };
  return g;
}
function title() {
  const root = new T.Group();
  const a = text3d('HAPPY'), b = text3d('NEW YEAR'), c = text3d('2027'), h = new T.Mesh(heartHi, heartRed);
  root.add(a, b, c, h);
  root.userData = { a, b, c, h, letters: [...a.userData.letters, ...b.userData.letters, ...c.userData.letters] };
  return root;
}
function arrangeTitle(t, stacked) {
  const { a, b, c, h } = t.userData;
  if (stacked) {
    a.position.set(0, 2.55, 0); a.scale.setScalar(1.45);
    b.position.set(0, 1.05, 0); b.scale.setScalar(1.02);
    c.position.set(0, -.9, 0); c.scale.setScalar(2.2);
    h.position.set(0, -2.6, 0);
  } else {
    a.position.set(-(b.userData.width + .45) / 2, 1.5, 0); a.scale.setScalar(1);
    b.position.set((a.userData.width + .45) / 2, 1.5, 0); b.scale.setScalar(1);
    c.position.set(-.45, -.45, 0); c.scale.setScalar(2);
    h.position.set(c.userData.width + .25, -.45, 0);
  }
  h.userData.s = .55;
}
const openTitle = title(); openTitle.visible = false; scene.add(openTitle);
const countGroup = new T.Group(); scene.add(countGroup);
const digits = ['3', '2', '1'].map(n => { const d = text3d(n); d.visible = false; countGroup.add(d); return d; });

/* ---------- the dancers: fully jointed 3D bears ---------- */
const sphere = new T.SphereGeometry(1, mobile ? 22 : 32, mobile ? 16 : 24);
const Y_DOWN = V(0, -1, 0);
function makeBear(o) {
  const fur = new T.MeshPhysicalMaterial({ color: o.fur, roughness: .78, sheen: 1, sheenColor: C(o.sheen), sheenRoughness: .45, emissive: o.fur, emissiveIntensity: .08, envMapIntensity: .5 });
  const soft = new T.MeshStandardMaterial({ color: o.belly, roughness: .85, emissive: o.belly, emissiveIntensity: .06 });
  const dark = new T.MeshPhysicalMaterial({ color: 0x140a08, roughness: .12, clearcoat: 1 });
  const blush = new T.MeshBasicMaterial({ color: 0xff6f9c, transparent: true, opacity: .55, depthWrite: false });
  const accent = gloss(o.accent, o.accent, .25);
  const ball = (mat, sx, sy, sz, x, y, z, parent) => { const m = new T.Mesh(sphere, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); parent.add(m); return m; };
  const capsule = (r, len, mat, parent) => { const g = new T.CapsuleGeometry(r, len, 6, 16); g.translate(0, -len / 2, 0); const m = new T.Mesh(g, mat); parent.add(m); return m; };

  const root = new T.Group(), body = new T.Group(), hips = new T.Group(), torso = new T.Group(), head = new T.Group();
  root.add(body); body.add(hips); hips.add(torso); torso.add(head);
  ball(fur, .5, .58, .43, 0, .36, 0, torso);
  ball(soft, .34, .4, .14, 0, .3, .33, torso);
  ball(fur, .44, .28, .39, 0, .06, 0, hips);
  ball(fur, .14, .14, .14, 0, .08, -.42, hips);

  head.position.set(0, .82, 0);
  ball(fur, .66, .59, .56, 0, .46, 0, head);
  [-1, 1].forEach(s => {
    ball(fur, .23, .23, .13, s * .49, .93, -.02, head);
    ball(soft, .13, .13, .06, s * .49, .93, .1, head);
    const eye = ball(dark, .07, .085, .05, s * .23, .55, .525, head);
    ball(new T.MeshBasicMaterial({ color: 0xffffff }), .24, .2, .3, .28, .34, .9, eye);
    const b = ball(blush, .11, .065, .03, s * .4, .35, .47, head); b.rotation.y = s * .6;
  });
  ball(soft, .29, .2, .19, 0, .31, .47, head);
  ball(dark, .09, .065, .06, 0, .39, .65, head);
  const smile = new T.Mesh(new T.TorusGeometry(.1, .018, 8, 24, Math.PI * .85), dark);
  smile.position.set(0, .31, .655); smile.rotation.z = Math.PI + Math.PI * .075; head.add(smile);

  if (o.hat) {
    const hat = new T.Group(); hat.position.set(.06, .98, .02); hat.rotation.z = -.16;
    const cone = new T.Mesh(new T.ConeGeometry(.27, .62, 28), heartGold); cone.position.y = .31; hat.add(cone);
    [.12, .3].forEach(y => { const r = new T.Mesh(new T.TorusGeometry(.27 * (1 - y / .62) + .008, .022, 8, 28), accent); r.rotation.x = Math.PI / 2; r.position.y = y; hat.add(r); });
    ball(accent, .09, .09, .09, 0, .65, 0, hat); head.add(hat);
  } else {
    const flower = new T.Group(); flower.position.set(.34, .94, .3);
    for (let i = 0; i < 6; i++) ball(accent, .11, .11, .06, Math.cos(i) * .12, Math.sin(i) * .12, 0, flower);
    ball(heartGold, .08, .08, .07, 0, 0, .05, flower); head.add(flower);
  }
  const tie = new T.Group(); tie.position.set(0, .8, .44);
  [-1, 1].forEach(s => { const c = new T.Mesh(new T.ConeGeometry(.13, .27, 20), accent); c.rotation.z = s * Math.PI / 2; c.position.x = s * .13; c.scale.z = .55; tie.add(c); });
  ball(heartGold, .07, .08, .07, 0, 0, .03, tie); torso.add(tie);

  const arms = [-1, 1].map(s => {
    const shoulder = new T.Group(); shoulder.position.set(s * .43, .66, .02); torso.add(shoulder);
    ball(fur, .17, .17, .17, 0, 0, 0, shoulder);
    capsule(.15, .3, fur, shoulder);
    const elbow = new T.Group(); elbow.position.y = -.33; shoulder.add(elbow);
    capsule(.135, .27, fur, elbow);
    ball(fur, .17, .18, .17, 0, -.33, 0, elbow);
    ball(soft, .09, .1, .04, 0, -.34, .15, elbow);
    return { s, shoulder, elbow };
  });
  const L1 = .4, L2 = .4;
  const legs = [-1, 1].map(s => {
    const thigh = new T.Group(), shin = new T.Group(), foot = new T.Group();
    capsule(.19, L1, fur, thigh); capsule(.17, L2 - .05, fur, shin);
    ball(fur, .22, .15, .31, 0, 0, .09, foot);
    ball(soft, .12, .09, .03, 0, .02, .39, foot);
    body.add(thigh, shin, foot);
    return { s, thigh, shin, foot };
  });
  const shadow = glow('#000000', 2.4, .6); shadow.material.blending = T.NormalBlending; shadow.scale.set(2.4, .7, 1); shadow.position.y = .06; root.add(shadow);

  const hipV = V(0, 0, 0), footV = V(0, 0, 0), dir = V(0, 0, 0), bend = V(0, 0, 0), knee = V(0, 0, 0), tmp = V(0, 0, 0), eu = new T.Euler();
  function apply(p) {
    hips.position.set(p.hx, .86 + p.hy, p.hz);
    hips.rotation.set(0, p.twist, p.lean * .4);
    torso.rotation.set(p.bend, p.twist * .5, p.lean * .6);
    head.rotation.set(p.nod, -p.twist * .7, p.tilt);
    arms.forEach((a, i) => {
      const q = i ? p.R : p.L; // [raise, forward, elbowRaise, elbowForward]
      a.shoulder.rotation.set(-q[1], 0, a.s * q[0]);
      a.elbow.rotation.set(-q[3], 0, a.s * q[2]);
    });
    // two-bone IK keeps the feet planted while the hips move
    legs.forEach((l, i) => {
      const f = i ? p.fR : p.fL;
      hipV.set(l.s * .24, 0, 0).applyEuler(eu.copy(hips.rotation)).add(hips.position);
      footV.set(l.s * .28 + f[0], .15 + f[1], f[2]);
      dir.subVectors(footV, hipV);
      const len = clamp(dir.length(), .12, L1 + L2 - .002); dir.normalize();
      const along = (L1 * L1 - L2 * L2 + len * len) / (2 * len), out = Math.sqrt(Math.max(0, L1 * L1 - along * along));
      bend.set(l.s * .25, 0, 1); bend.addScaledVector(dir, -bend.dot(dir)).normalize();
      knee.copy(hipV).addScaledVector(dir, along).addScaledVector(bend, out);
      footV.copy(hipV).addScaledVector(dir, len);
      l.thigh.position.copy(hipV); l.thigh.quaternion.setFromUnitVectors(Y_DOWN, tmp.subVectors(knee, hipV).normalize());
      l.shin.position.copy(knee); l.shin.quaternion.setFromUnitVectors(Y_DOWN, tmp.subVectors(footV, knee).normalize());
      l.foot.position.copy(footV); l.foot.rotation.set(f[3] || 0, l.s * .18, 0);
    });
    body.position.y = p.jump; body.rotation.y = p.spin;
    shadow.scale.set(2.4 - p.jump, .7 - p.jump * .3, 1);
  }
  return { root, apply };
}

/* choreography: every move is a function of the musical beat */
const pose = () => ({ hx: 0, hy: 0, hz: 0, twist: 0, lean: 0, bend: 0, nod: 0, tilt: 0, jump: 0, spin: 0, L: [.35, .1, .2, .2], R: [.35, .1, .2, .2], fL: [0, 0, 0, 0], fR: [0, 0, 0, 0] });
const PI = Math.PI, sin = Math.sin, abs = Math.abs;
const MOVES = [
  b => { const p = pose(), s = sin(PI * b); // groove
    p.hy = -.13 * abs(sin(PI * b)); p.hx = .17 * sin(PI * b / 2); p.lean = -.12 * sin(PI * b / 2); p.twist = .22 * s; p.tilt = .14 * sin(PI * b / 2); p.nod = .1 * abs(s);
    p.L = [.55, .7 + .55 * s, .2, 1.25]; p.R = [.55, .7 - .55 * s, .2, 1.25]; return p; },
  b => { const p = pose(), s = sin(PI * b / 2); // hands up sway
    p.hy = -.1 * abs(sin(PI * b)); p.hx = .24 * s; p.lean = -.22 * s; p.tilt = .2 * s; p.nod = -.08;
    p.L = [2.55 - .25 * s, .15, .25 + .5 * s, 0]; p.R = [2.55 + .25 * s, .15, .25 - .5 * s, 0];
    p.fL = [0, Math.max(0, -s) * .16, 0, 0]; p.fR = [0, Math.max(0, s) * .16, 0, 0]; return p; },
  b => { const p = pose(), k = Math.floor(b) % 4, f = b % 1, up = sin(PI * f); // دبكة
    p.hy = -.16 * abs(sin(PI * b)); p.lean = .08 * (k < 2 ? 1 : -1); p.hx = .08 * sin(PI * b / 2); p.twist = .18 * sin(PI * b / 2); p.bend = .06;
    p.L = [.95, -.25, -1.5, .35]; p.R = [1.55, .3, .9 + .35 * sin(PI * b * 2), 0];
    if (k === 1) p.fL = [-.05, up * .32, up * .52, -up * .5];
    else if (k === 3) p.fR = [.05, up * .5, up * .2, up * .35];
    else if (k === 2) p.fR = [0, up * .14, up * .3, 0];
    else p.fL = [0, up * .14, 0, 0];
    return p; },
  b => { const p = pose(), side = Math.floor(b / 2) % 2, s = sin(PI * b); // point to the sky
    p.hy = -.12 * abs(s); p.hx = side ? .18 : -.18; p.lean = side ? -.16 : .16; p.twist = side ? -.3 : .3; p.tilt = side ? .16 : -.16;
    const high = [2.45, .35, .1 + .15 * abs(s), 0], low = [.75, .2, -1.5, .3];
    p.L = side ? low : high; p.R = side ? high : low;
    p.fL = [side ? 0 : -.14, 0, 0, 0]; p.fR = [side ? .14 : 0, 0, 0, 0]; return p; },
  b => { const p = pose(), k = b % 8; // spin and jump
    const turn = clamp((k % 4) / 2, 0, 1), e = turn * turn * (3 - 2 * turn);
    p.spin = (k < 4 ? 1 : -1) * e * PI * 2;
    const j = (k % 4) > 2 ? sin(PI * ((k % 1))) : 0;
    p.jump = j * .42; p.hy = -.14 * abs(sin(PI * b)) * (1 - j);
    p.L = [1.5 + j, .1, .4, 0]; p.R = [1.5 + j, .1, .4, 0];
    p.fL = [0, j * .1, -j * .15, 0]; p.fR = [0, j * .1, j * .15, 0]; return p; }
];
function mirror(p) {
  const q = Object.assign({}, p, { hx: -p.hx, twist: -p.twist, lean: -p.lean, tilt: -p.tilt, spin: -p.spin, L: p.R, R: p.L });
  q.fL = [-p.fR[0], p.fR[1], p.fR[2], p.fR[3]]; q.fR = [-p.fL[0], p.fL[1], p.fL[2], p.fL[3]];
  return q;
}
function mixPose(a, b, t) {
  for (const k in a) {
    if (Array.isArray(a[k])) a[k] = a[k].map((v, i) => lerp(v, b[k][i], t));
    else a[k] = lerp(a[k], b[k], t);
  }
  return a;
}
const idlePose = t => { const p = pose(); p.hy = -.03 + .02 * sin(t * 2); p.tilt = .07 * sin(t * .8); p.R = [2.35, .2, .35 + .5 * sin(t * 4), 0]; return p; };

const boy = makeBear({ fur: 0xb9743c, sheen: '#ffd9a0', belly: 0xf3d2a4, accent: 0x7c3cff, hat: true });
const girl = makeBear({ fur: 0xf0b9b6, sheen: '#fff0f6', belly: 0xffe6e0, accent: 0xff2f86, hat: false });
const dancers = new T.Group(); dancers.add(boy.root, girl.root); dancers.visible = false; scene.add(dancers);
let energy = 0, hop = 0; // 0 = idle, 1 = dancing
function dance(beat, t) {
  const phrase = Math.floor(beat / 8), within = beat - phrase * 8;
  const order = [0, 1, 2, 3, 2, 4];
  const make = (flip) => {
    let p = MOVES[order[phrase % order.length]](beat);
    if (within < 1 && phrase > 0) p = mixPose(MOVES[order[(phrase - 1) % order.length]](beat), p, within);
    if (flip) p = mirror(p);
    if (energy < .999) p = mixPose(idlePose(t + (flip ? 1 : 0)), p, energy);
    p.jump += hop;
    return p;
  };
  boy.apply(make(false)); girl.apply(make(true));
}

/* ---------- party decorations ---------- */
const party = new T.Group(); party.visible = false; scene.add(party);
const balloons = [];
[[-3.4, 3.6, -1.8], [-1.25, 4.5, -2.6], [1.25, 4.5, -2.6], [3.4, 3.6, -1.8]].forEach((p, i) => {
  const d = text3d('2027'[i]); d.position.set(...p); d.scale.setScalar(1.55); d.userData.base = p; party.add(d); balloons.push(d);
});
const heartCount = mobile ? 38 : 70;
const hearts = new T.InstancedMesh(heartLo, gloss(0xffffff, 0x50102c, .8), heartCount);
hearts.frustumCulled = false; hearts.visible = false; scene.add(hearts);
const heartData = Array.from({ length: heartCount }, (_, i) => {
  hearts.setColorAt(i, pick([PINK, PINK, VIOLET, GOLD]));
  const near = i % 7 === 0;
  return { x: (Math.random() < .5 ? -1 : 1) * rand(near ? 3.6 : 2, near ? 6 : 12), y: rand(-2, 13), z: near ? rand(-1, 2) : rand(-14, -3), s: rand(.12, .36), v: rand(.3, .9), p: rand(0, 6) };
});
const dummy = new T.Object3D();
function updateHearts(t, dt, beat) {
  heartData.forEach((h, i) => {
    h.y += h.v * dt; if (h.y > 13) h.y = -2;
    dummy.position.set(h.x + sin(t * .7 + h.p) * .5, h.y, h.z);
    dummy.rotation.set(0, sin(t + h.p) * 1.2, sin(t * .8 + h.p) * .3);
    dummy.scale.setScalar(h.s * (1 + beat * .22)); dummy.updateMatrix(); hearts.setMatrixAt(i, dummy.matrix);
  });
  hearts.instanceMatrix.needsUpdate = true;
}
/* confetti: thousands of spinning flakes animated on the GPU */
const confetti = (() => {
  const n = mobile ? 380 : 800, g = new T.InstancedBufferGeometry(), base = new T.PlaneGeometry(.13, .08);
  g.index = base.index; g.setAttribute('position', base.attributes.position);
  const off = new Float32Array(n * 4), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { off.set([rand(-10, 10), rand(0, 16), rand(-8, 5), Math.random()], i * 4); const c = pick(PARTY); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('aOff', new T.InstancedBufferAttribute(off, 4)); g.setAttribute('aCol', new T.InstancedBufferAttribute(col, 3));
  g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: uni, side: T.DoubleSide,
    vertexShader: `attribute vec4 aOff; attribute vec3 aCol; uniform float uTime; varying vec3 c;
      void main(){ float a=uTime*(2.+aOff.w*4.)+aOff.w*40., b=a*.7; vec3 p=position;
        p=vec3(p.x, p.y*cos(a), p.y*sin(a)); p=vec3(p.x*cos(b)-p.y*sin(b), p.x*sin(b)+p.y*cos(b), p.z);
        vec3 o=aOff.xyz; o.y=mod(o.y-uTime*(.9+aOff.w*1.1),16.)-1.5; o.x+=sin(uTime+aOff.w*30.)*.6;
        c=aCol*(.55+.75*abs(cos(a)));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p+o,1.); }`,
    fragmentShader: `varying vec3 c; void main(){ gl_FragColor=vec4(c,1.); }`
  }));
  m.frustumCulled = false; m.visible = false; scene.add(m); return m;
})();

/* ---------- fireworks ---------- */
const MAX = mobile ? 9000 : 18000;
const attr = {}, fwGeo = new T.BufferGeometry();
[['position', 3], ['aV', 3], ['aC', 3], ['aD', 4]].forEach(([n, s]) => {
  attr[n] = new T.BufferAttribute(new Float32Array(MAX * s), s).setUsage(T.DynamicDrawUsage); fwGeo.setAttribute(n, attr[n]);
});
const fw = new T.Points(fwGeo, dotMat(`attribute vec3 aV,aC; attribute vec4 aD; uniform float uTime,uScale; varying vec3 vC; varying float vA;
  void main(){ float age=uTime-aD.x, life=aD.y;
    if(life<=0.||age<0.||age>life){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; vA=0.; vC=vec3(0.); return; }
    float k=age/life; vec3 p=position+aV*(1.-exp(-1.6*age))/1.6; p.y-=.5*aD.w*age*age;
    vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
    gl_PointSize=aD.z*(1.-k*.5)*uScale/max(1.,-mv.z);
    vC=mix(vec3(1.),aC,smoothstep(0.,.16,k));
    vA=(1.-k*k)*(k>.6?.55+.45*sin(age*38.+aD.x*97.+aV.x*11.):1.); }`));
fw.frustumCulled = false; scene.add(fw);
let head = 0, dirty = false;
function emit(x, y, z, vx, vy, vz, c, life, size, grav, delay) {
  const i = head; head = (head + 1) % MAX;
  attr.position.setXYZ(i, x, y, z); attr.aV.setXYZ(i, vx, vy, vz); attr.aC.setXYZ(i, c.r, c.g, c.b);
  attr.aD.setXYZW(i, uni.uTime.value + (delay || 0), life, size, grav); dirty = true;
}
// a spark plus fading copies behind it gives a realistic streak
function streak(p, v, c, life, size, grav, tail) {
  for (let k = 0; k < tail; k++) emit(p.x, p.y, p.z, v.x, v.y, v.z, c, life * (1 - k * .06), size * (1 - k / (tail + 1)), grav, k * .045);
}
function sparkle(p, n, speed) { for (let i = 0; i < n; i++) { const v = V().randomDirection().multiplyScalar(rand(.2, 1) * speed); emit(p.x, p.y, p.z, v.x, v.y, v.z, pick(PARTY), rand(.6, 1.6), rand(2.5, 6), 1.4); } }
const flash = glow('#ffffff', 1, 0); scene.add(flash);
function explode(at, type, size) {
  const c = pick(PARTY), c2 = pick(PARTY), q = mobile ? .7 : 1;
  if (type === 'heart') {
    const n = Math.round(200 * q);
    for (let i = 0; i < n; i++) { const [x, y] = heartXY(i / n * PI * 2), k = size * 1.6 * (i % 5 ? 1 : .6); streak(at, V(x * k, y * k, rand(-.2, .2)), i % 5 ? PINK : GOLD, rand(2, 2.5), 6.5, .2, 2); }
  } else if (type === 'willow') {
    for (let i = 0; i < 90 * q; i++) streak(at, V().randomDirection().multiplyScalar(size * 1.4 * rand(.6, 1)), GOLD, rand(2.8, 3.8), 4.5, 1.25, 6);
  } else if (type === 'ring') {
    const tilt = new T.Euler(rand(-.7, .7), rand(-.7, .7), 0);
    for (let i = 0; i < 110 * q; i++) { const a = i / (110 * q) * PI * 2; streak(at, V(Math.cos(a), sin(a), 0).applyEuler(tilt).multiplyScalar(size * 1.6), c, rand(1.6, 2), 6, .5, 3); }
    for (let i = 0; i < 60 * q; i++) streak(at, V().randomDirection().multiplyScalar(size * .6), c2, 1.6, 5, .6, 2);
  } else {
    for (let i = 0; i < 170 * q; i++) streak(at, V().randomDirection().multiplyScalar(size * 1.65 * (i % 4 ? rand(.88, 1) : rand(.3, .6))), i % 4 ? c : c2, rand(1.5, 2.4), 6, .85, 3);
  }
  flash.material.color.copy(c); flash.position.copy(at);
  gsap.fromTo(flash.material, { opacity: .7 }, { opacity: 0, duration: .8, overwrite: true });
  gsap.fromTo(flash.scale, { x: 2, y: 2 }, { x: 14, y: 14, duration: .8, overwrite: true });
  Sound.boom();
}
let rockets = [];
function launch(to, type, size) {
  if (rockets.length > 7) return;
  rockets.push({ from: V(to.x + rand(-2, 2), to.y - rand(8, 12), to.z), to: to.clone(), t: 0, dur: rand(.75, 1.1), type: type || pick(['peony', 'peony', 'willow', 'ring', 'heart']), size: size || rand(2.1, 3.3), p: V(0, 0, 0) });
}
function updateRockets(dt) {
  rockets = rockets.filter(r => {
    r.t += dt / r.dur;
    r.p.lerpVectors(r.from, r.to, 1 - Math.pow(1 - Math.min(1, r.t), 2.2));
    for (let i = 0; i < 2; i++) emit(r.p.x + rand(-.05, .05), r.p.y - i * .2, r.p.z, rand(-.3, .3), rand(-1.2, 0), 0, GOLD, rand(.25, .55), rand(2.5, 4.5), .6);
    if (r.t < 1) return true;
    explode(r.to, r.type, r.size); return false;
  });
}

/* ---------- love scene: heart, path, floating words, envelope ---------- */
const love = new T.Group(); love.visible = false; scene.add(love);
const bigHeart = new T.Group();
{
  const body = new T.Mesh(heartHi, heartRed);
  const rim = new T.Mesh(heartHi, new T.ShaderMaterial(Object.assign({ side: T.DoubleSide,
    vertexShader: `varying vec3 n,v; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 n,v; void main(){ float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.3); gl_FragColor=vec4(mix(vec3(1.,.3,.6),vec3(1.,.78,.35),f),f); }` }, additive)));
  rim.scale.setScalar(1.02);
  const h1 = glow('#ff2f86', 4.6, .45); h1.position.z = -.8;
  const h2 = glow('#ffb347', 7, .18); h2.position.z = -1.2;
  bigHeart.add(body, rim, h1, h2);
}
bigHeart.position.y = 2.7;
const ringMat = new T.MeshBasicMaterial({ color: 0xffc861 });
const orbits = [2.3, 2.75].map((r, i) => { const o = new T.Mesh(new T.TorusGeometry(r, .012, 6, 100), ringMat); o.position.y = 2.7; o.rotation.x = 1.25 + i * .3; love.add(o); return o; });
love.add(bigHeart);
const pathCurve = new T.CatmullRomCurve3([V(.5, .05, 9), V(-1.6, .05, 6), V(1.5, .05, 3), V(-.7, .2, 1), V(0, 1.5, 0)]);
{
  const n = mobile ? 700 : 1400, p = new Float32Array(n * 3), d = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) d.set([Math.random(), rand(-1, 1), Math.random()], i * 3);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aD', new T.BufferAttribute(d, 3));
  const pts = pathCurve.getSpacedPoints(23);
  const m = new T.ShaderMaterial(Object.assign({
    uniforms: Object.assign({ pts: { value: pts } }, uni), fragmentShader: dotFrag,
    vertexShader: `attribute vec3 aD; uniform vec3 pts[24]; uniform float uTime,uScale; varying vec3 vC; varying float vA;
      void main(){ float u=fract(aD.x+uTime*.045), f=u*22.999; int i=int(f);
        vec3 a=pts[i], b=pts[i+1]; vec3 p=mix(a,b,fract(f)); vec2 side=normalize(vec2(-(b.z-a.z),b.x-a.x)+.0001);
        p.xz+=side*aD.y*.75*(1.-u*.7); p.y+=aD.z*.12+sin(uTime*2.+aD.z*30.)*.05;
        vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
        gl_PointSize=(1.5+aD.z*3.)*uScale/max(1.,-mv.z);
        vC=mix(vec3(1.,.75,.3),vec3(1.,.35,.65),u); vA=smoothstep(0.,.08,u)*smoothstep(1.,.85,u)*(.6+.4*sin(uTime*3.+aD.x*90.)); }`
  }, additive));
  const path = new T.Points(g, m); path.frustumCulled = false; love.add(path);
}
const words = [];
function buildWords() {
  CONFIG.floatingWords.forEach((w, i) => {
    const tex = makeCanvas(512, 192, (g, cw, ch) => {
      g.font = '700 92px Ruqaa, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
      g.shadowColor = i % 2 ? '#ff4f9d' : '#ffb347'; g.shadowBlur = 26; g.fillStyle = '#fff4dc';
      g.fillText(w, cw / 2, ch / 2); g.fillText(w, cw / 2, ch / 2);
    });
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, opacity: .75, depthWrite: false }));
    s.scale.set(2.3, .86, 1); s.userData.a = i / CONFIG.floatingWords.length * PI * 2; love.add(s); words.push(s);
  });
}
const envelope = new T.Group(); envelope.visible = false; scene.add(envelope);
const envParts = {};
{
  const paperMat = c => new T.MeshStandardMaterial({ color: c, roughness: .6, metalness: .1, emissive: c, emissiveIntensity: .18, side: T.DoubleSide });
  const poly = (pts, mat, z) => { const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))); const m = new T.Mesh(new T.ShapeGeometry(s), mat); m.position.z = z; return m; };
  const w = 1.6, h = 1.05;
  envelope.add(poly([[-w, -h], [w, -h], [w, h], [-w, h]], paperMat(0xb98a45), -.04));
  const sheet = poly([[-w + .15, -h + .1], [w - .15, -h + .1], [w - .15, h - .1], [-w + .15, h - .1]], paperMat(0xfff3da), 0);
  envelope.add(sheet, poly([[-w, -h], [-w, h], [0, -.1]], paperMat(0xf0d9a8), .03), poly([[w, -h], [0, -.1], [w, h]], paperMat(0xf0d9a8), .03), poly([[-w, -h], [0, .05], [w, -h]], paperMat(0xf7e6bd), .05));
  const flap = new T.Group(); flap.position.set(0, h, .07);
  flap.add(poly([[-w, 0], [0, -h - .12], [w, 0]], paperMat(0xeacb8a), 0));
  const seal = new T.Mesh(heartLo, heartRed); seal.scale.setScalar(.3); seal.position.set(0, -h - .02, .09); flap.add(seal);
  envelope.add(flap);
  const edge = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(w * 2, h * 2)), new T.LineBasicMaterial({ color: 0xffd27a }));
  edge.position.z = .08; envelope.add(edge);
  const aura = glow('#ffb347', 7, .3); aura.position.z = -.6; envelope.add(aura);
  Object.assign(envParts, { flap, sheet, seal });
}

/* ---------- finale ---------- */
const finale = new T.Group(); finale.visible = false; scene.add(finale);
const finTitle = title(); finale.add(finTitle);
const finHearts = Array.from({ length: mobile ? 9 : 14 }, (_, i) => {
  const m = new T.Mesh(heartLo, [heartRed, heartGold, heartVio][i % 3]); m.userData.a = i; finale.add(m); return m;
});

/* ---------- sound: your song, or an original built-in melody ---------- */
const Sound = (() => {
  let ac, out, musicGain, fxGain, analyser, data, el = null, elRouted = false, mode = 'synth', playing = false, timer = 0, next = 0, step = 0, t0 = 0, noise, lastBoom = 0;
  let period = 60 / 104, offset = 0, volume = .75, fileReady = false, objectUrl = null;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (ac) return true;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch (e) { /* optional */ } }
    ac = new AC();
    out = ac.createGain(); out.gain.value = volume; out.connect(ac.destination);
    analyser = ac.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = .5; data = new Uint8Array(analyser.frequencyBinCount);
    musicGain = ac.createGain(); musicGain.connect(analyser); analyser.connect(out);
    fxGain = ac.createGain(); fxGain.gain.value = .5; fxGain.connect(out);
    return true;
  }
  function note(f, at, dur, vol, type) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    o.connect(g); g.connect(musicGain); o.start(at); o.stop(at + dur + .03); o.onended = () => { o.disconnect(); g.disconnect(); };
  }
  function kick(at) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(130, at); o.frequency.exponentialRampToValueAtTime(45, at + .16);
    g.gain.setValueAtTime(.3, at); g.gain.exponentialRampToValueAtTime(.001, at + .22); o.connect(g); g.connect(musicGain); o.start(at); o.stop(at + .25); o.onended = () => { o.disconnect(); g.disconnect(); };
  }
  // "Auld Lang Syne", the traditional New Year song (public domain), arranged here as a party music box.
  // [MIDI note, length in eighth notes]; starts with the one-beat pickup.
  const SONG = [[60,2],
    [65,3],[65,1],[65,2],[69,2], [67,3],[65,1],[67,2],[69,2], [65,3],[65,1],[69,2],[72,2], [74,6],[74,2],
    [72,3],[69,1],[69,2],[65,2], [67,3],[65,1],[67,2],[69,2], [65,3],[62,1],[62,2],[60,2], [65,6],[74,2],
    [72,3],[69,1],[69,2],[65,2], [67,3],[65,1],[67,2],[74,2], [72,3],[69,1],[69,2],[72,2], [74,6],[74,2],
    [72,3],[69,1],[69,2],[65,2], [67,3],[65,1],[67,2],[69,2], [65,3],[62,1],[62,2],[60,2], [65,6]];
  const AT = new Map(); let LOOP = 0;
  SONG.forEach(([m, len]) => { AT.set(LOOP, [m, len]); LOOP += len; });
  const F = [53, 57, 60], Bb = [58, 62, 65], C7 = [55, 58, 60], Dm = [57, 62, 65];
  const BARS = [F, C7, F, Bb, F, C7, Dm, F, F, C7, F, Bb, F, C7, Dm, F];
  function noiseBuf() {
    if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .03 ? 1 : .35); }
    return noise;
  }
  function clap(at) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf(); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = .8;
    g.gain.setValueAtTime(.2, at); g.gain.exponentialRampToValueAtTime(.001, at + .12);
    s.connect(f); f.connect(g); g.connect(musicGain); s.start(at, Math.random() * .5); s.stop(at + .14);
    s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
  }
  function schedule() {
    const e8 = period / 2;
    if (next < ac.currentTime - .2) { const skip = Math.ceil((ac.currentTime - next) / e8); next += skip * e8; step += skip; }
    while (next < ac.currentTime + .4) {
      const i = step % LOOP, n = AT.get(i);
      if (n) { const [m, len] = n, dur = len * e8 * 1.25 + .25; note(hz(m + 12), next, dur, .13, 'sine'); note(hz(m), next, dur, .05, 'triangle'); note(hz(m + 24), next, .35, .016, 'sine'); }
      if (step >= 2) { // the band joins on the first full bar
        const pos = (step - 2) % LOOP, ch = BARS[Math.floor(pos / 8)], b = pos % 8;
        if (b === 0 || b === 4) { kick(next); note(hz(ch[0] - 12 + (b ? 7 : 0)), next, period * 1.3, .15, 'sine'); }
        if (b === 2 || b === 6) { clap(next); ch.forEach(m => note(hz(m + 12), next, .24, .028, 'triangle')); }
      }
      next += e8; step++;
    }
  }
  /* estimate tempo and first beat of the user's song so the dance stays on time */
  async function analyse(buf) {
    try {
      const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const audio = await new Promise((res, rej) => { const p = new Off(1, 1, 44100).decodeAudioData(buf, res, rej); if (p) p.catch(rej); });
      const d = audio.getChannelData(0), hop = 1024, fps = audio.sampleRate / hop, len = Math.min(Math.floor(d.length / hop), Math.floor(fps * 90));
      const onset = new Float32Array(len); let prev = 0;
      for (let i = 0; i < len; i++) { let e = 0; for (let j = 0; j < hop; j += 2) { const v = d[i * hop + j]; e += v * v; } e = Math.sqrt(e); onset[i] = Math.max(0, e - prev); prev = e; }
      let best = 0, lag = fps * 60 / 100;
      for (let bpm = 70; bpm <= 160; bpm += .5) {
        const L = fps * 60 / bpm; let s = 0;
        for (let i = 0; i < len - L * 2 - 2; i++) { const a = i + L, k = Math.floor(a); s += onset[i] * (onset[k] + (onset[k + 1] - onset[k]) * (a - k)); }
        s *= Math.exp(-Math.pow(Math.log2(bpm / 108), 2) / 1.1);
        if (s > best) { best = s; lag = L; }
      }
      // refine tempo and phase together over the whole excerpt, so the dance does not drift
      const at = x => { const k = Math.floor(x); return k + 1 < len ? onset[k] + (onset[k + 1] - onset[k]) * (x - k) : 0; };
      const coarse = lag; let ph = 0, top = -1;
      for (let L = coarse * .965; L <= coarse * 1.035; L += coarse * .001) {
        for (let q = 0; q < L; q += .5) { let s = 0, n = 0; for (let x = q; x < len - 1; x += L) { s += at(x); n++; } s /= n; if (s > top) { top = s; ph = q; lag = L; } }
      }
      period = lag / fps; offset = ph / fps;
    } catch (e) { /* keep the default tempo */ }
    if (CONFIG.bpm > 0) period = 60 / CONFIG.bpm;
  }
  function useUrl(url) {
    if (el) { el.pause(); el.src = url; } else { el = new Audio(url); el.loop = true; el.preload = 'auto'; }
    fileReady = true;
  }
  async function preload() {
    if (!CONFIG.musicFile || location.protocol === 'file:') { if (CONFIG.musicFile) useUrl(CONFIG.musicFile); return; }
    try {
      const r = await fetch(CONFIG.musicFile);
      if (!r.ok) return;
      const blob = await r.blob(), buf = await blob.arrayBuffer();
      if (fileReady) return; // the visitor already chose their own
      objectUrl = URL.createObjectURL(blob); useUrl(objectUrl);
      analyse(buf);
    } catch (e) { /* no song added: the built-in melody plays */ }
  }
  function route() {
    if (elRouted || !el || location.protocol === 'file:') return;
    ac.createMediaElementSource(el).connect(musicGain); elRouted = true;
  }
  let voiceBuf = null, voiceBytes = null, voiceNode = null, announceUntil = 0;
  async function preloadVoice() {
    if (!CONFIG.voiceFile || location.protocol === 'file:') return;
    try { const r = await fetch(CONFIG.voiceFile); if (r.ok) voiceBytes = await r.arrayBuffer(); } catch (e) { /* no recording */ }
  }
  function say(text) {
    const synth = window.speechSynthesis; if (!synth || !window.SpeechSynthesisUtterance) return;
    const u = new SpeechSynthesisUtterance(text), voices = synth.getVoices().filter(v => /^en/i.test(v.lang));
    const best = ['Samantha', 'Google US English', 'Aria', 'Jenny', 'Karen', 'Daniel'].map(n => voices.find(v => v.name.includes(n))).find(Boolean) || voices[0];
    if (best) u.voice = best;
    u.lang = best ? best.lang : 'en-US'; u.rate = .95; u.pitch = 1.1; u.volume = Math.min(1, volume * 1.3);
    synth.cancel(); synth.speak(u);
  }
  function tick(f, at, dur, vol) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + dur); o.connect(g); g.connect(fxGain); o.start(at); o.stop(at + dur + .02); o.onended = () => { o.disconnect(); g.disconnect(); };
  }
  function cheer() {
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf(); s.loop = true; f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = .7;
    g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.5, t + .7); g.gain.exponentialRampToValueAtTime(.001, t + 3.4);
    s.connect(f); f.connect(g); g.connect(fxGain); s.start(t); s.stop(t + 3.5); s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
    [72, 76, 79, 84].forEach((m, i) => tick(hz(m), t + i * .1, 1.6, .12));
  }
  /* must first be called from a tap: browsers never allow sound before one */
  function countdown() {
    if (!init()) return;
    ac.resume(); announceUntil = ac.currentTime + 7;
    if (voiceNode) { try { voiceNode.stop(); } catch (e) { /* already ended */ } voiceNode = null; }
    if (voiceBuf) { voiceNode = ac.createBufferSource(); voiceNode.buffer = voiceBuf; voiceNode.connect(out); voiceNode.start(); }
  }
  function announce(word) {
    if (!ac) return;
    if (word === 'Happy New Year!') cheer(); else tick(880, ac.currentTime, .22, .18);
    if (!voiceBuf) say(word);
  }
  function unlockVoice() {
    if (!init() || !voiceBytes || voiceBuf) return Promise.resolve();
    ac.resume();
    return new Promise(res => { const p = ac.decodeAudioData(voiceBytes.slice(0), b => { voiceBuf = b; res(); }, res); if (p) p.catch(res); });
  }
  const label = () => { $('play').textContent = playing ? '❚❚' : '▶'; $('track').textContent = mode === 'file' ? 'غنيتنا' : 'سنة حلوة 🎶'; };
  function startSynth() { mode = 'synth'; period = 60 / (CONFIG.bpm || 112); next = ac.currentTime + .08; step = 0; t0 = next + period; clearInterval(timer); timer = setInterval(schedule, 100); schedule(); }
  function play() {
    if (!init()) return;
    ac.resume(); playing = true;
    if (fileReady) {
      mode = 'file'; clearInterval(timer); route(); if (!elRouted) el.volume = volume;
      el.play().catch(() => { fileReady = false; if (playing) { startSynth(); label(); } });
    } else if (mode !== 'synth' || !t0) startSynth();
    else { clearInterval(timer); timer = setInterval(schedule, 100); }
    label();
  }
  function pause() { if (!ac) return; playing = false; clearInterval(timer); if (el) el.pause(); ac.suspend(); label(); }
  return {
    preload, play, pause, preloadVoice, countdown, announce, unlockVoice,
    get recorded() { return !!voiceBuf; },
    restart() { if (el && fileReady) el.currentTime = 0; t0 = 0; play(); },
    toggle() { playing ? pause() : play(); },
    volume(v) { volume = v; if (out) out.gain.value = v; if (el && !elRouted) el.volume = v; },
    async choose(file) {
      if (!init()) return;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = URL.createObjectURL(file);
      pause(); useUrl(objectUrl); play();
      analyse(await file.arrayBuffer());
    },
    get playing() { return playing; },
    beat() { if (!playing) return null; return mode === 'file' ? Math.max(0, el.currentTime - offset) / period : Math.max(0, ac.currentTime - t0) / period; },
    level() { if (!playing) return 0; analyser.getByteFrequencyData(data); let s = 0; for (let i = 1; i < 12; i++) s += data[i]; return s / (11 * 255); },
    visibility(hidden) { if (!ac || !playing) return; if (hidden) { ac.suspend(); if (el) el.pause(); } else { ac.resume(); if (mode === 'file') el.play().catch(() => {}); } },
    chime() { if (!playing) return; [81, 85, 88, 93].forEach((m, i) => { const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + i * .08; o.frequency.value = hz(m); g.gain.setValueAtTime(.08, at); g.gain.exponentialRampToValueAtTime(.001, at + 1); o.connect(g); g.connect(fxGain); o.start(at); o.stop(at + 1.05); o.onended = () => { o.disconnect(); g.disconnect(); }; }); },
    boom() {
      if (!ac || (!playing && ac.currentTime > announceUntil) || ac.currentTime - lastBoom < .12) return; lastBoom = ac.currentTime;
      noiseBuf();
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
      s.buffer = noise; f.type = 'lowpass'; f.frequency.setValueAtTime(1400, t); f.frequency.exponentialRampToValueAtTime(120, t + .8);
      g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .95);
      s.connect(f); f.connect(g); g.connect(fxGain); s.start(t); s.stop(t + 1); s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
    }
  };
})();
$('play').addEventListener('click', () => Sound.toggle());
$('volume').addEventListener('input', e => Sound.volume(+e.target.value));
$('file').addEventListener('change', e => { const f = e.target.files[0]; if (f) Sound.choose(f); e.target.value = ''; });
document.addEventListener('visibilitychange', () => Sound.visibility(document.hidden));

/* ---------- bloom ---------- */
const quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadScene = new T.Scene();
const quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadScene.add(quad);
const post = (fs, uniforms) => new T.ShaderMaterial({ uniforms, fragmentShader: fs, depthTest: false, depthWrite: false, vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }` });
const mBright = post(`uniform sampler2D t; varying vec2 v; void main(){ vec3 c=texture2D(t,v).rgb; gl_FragColor=vec4(c*smoothstep(.55,1.,max(c.r,max(c.g,c.b))),1.); }`, { t: { value: null } });
const mBlur = post(`uniform sampler2D t; uniform vec2 d; varying vec2 v; void main(){ vec3 c=texture2D(t,v).rgb*.227;
  c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316; c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.07; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, d: { value: new T.Vector2() } });
const mMix = post(`uniform sampler2D t,a,b; varying vec2 v; void main(){ vec3 c=texture2D(t,v).rgb+texture2D(a,v).rgb*.45+texture2D(b,v).rgb*.6;
  c*=1.-.4*smoothstep(.4,.9,length(v-.5)); gl_FragColor=vec4(c,1.); }`, { t: { value: null }, a: { value: null }, b: { value: null } });
let rt = null;
function targets() {
  if (rt) Object.values(rt).forEach(r => r.dispose()); rt = null;
  if (!bloomOn) return;
  const w = Math.floor(W * dpr), h = Math.floor(H * dpr);
  const mk = (d, o) => new T.WebGLRenderTarget(Math.max(1, w >> d), Math.max(1, h >> d), o || { depthBuffer: false });
  rt = { main: mk(0, { samples: mobile ? 2 : 4 }), a: mk(2), a2: mk(2), b: mk(3), b2: mk(3) };
}
const pass = (m, t) => { quad.material = m; renderer.setRenderTarget(t); renderer.render(quadScene, quadCam); };
function blur(src, tmp, dst) {
  mBlur.uniforms.t.value = src.texture; mBlur.uniforms.d.value.set(1.3 / tmp.width, 0); pass(mBlur, tmp);
  mBlur.uniforms.t.value = tmp.texture; mBlur.uniforms.d.value.set(0, 1.3 / tmp.height); pass(mBlur, dst);
}
function render() {
  if (!rt) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
  renderer.setRenderTarget(rt.main); renderer.render(scene, camera);
  mBright.uniforms.t.value = rt.main.texture; pass(mBright, rt.a);
  blur(rt.a, rt.a2, rt.a); blur(rt.a, rt.b2, rt.b);
  mMix.uniforms.t.value = rt.main.texture; mMix.uniforms.a.value = rt.a.texture; mMix.uniforms.b.value = rt.b.texture; pass(mMix, null);
}

/* ---------- camera framing for every screen ---------- */
let W = 1, H = 1, portrait = true, stage = 'load';
const cam = { x: 0, y: 3, z: 20, lx: 0, ly: 2, zoom: 1 };
const frameT = { y: 2, z: 20 };
// fit world box (halfW, bottom..top) into the screen area left free by the UI (pixels)
function fit(halfW, top, bottom, uiTop, uiBottom) {
  const tan = Math.tan(T.MathUtils.degToRad(camera.fov / 2)), free = Math.max(.4, 1 - (uiTop + uiBottom) / H);
  frameT.z = Math.max((top - bottom) / 2 / free / tan, halfW / (tan * camera.aspect));
  frameT.y = (top + bottom) / 2 + (uiTop - uiBottom) * frameT.z * tan / H;
}
function frame() {
  const short = H < 560;
  const pair = portrait ? 1.02 : 1.45;
  boy.root.position.set(-pair, 0, 0); girl.root.position.set(pair, 0, 0);
  boy.root.rotation.y = .12; girl.root.rotation.y = -.12;
  dancers.position.set(0, 0, 0); dancers.scale.setScalar(1);
  if (stage === 'count') fit(2, 2.6, -2.6, 0, 0);
  else if (stage === 'open') fit(portrait ? 3.1 : 6, portrait ? 3.4 : 2.1, portrait ? -3.2 : -1.6, short ? 8 : 20, short ? 70 : 130);
  else if (stage === 'party') fit(portrait ? 2.55 : 4.7, portrait ? 5.4 : 5.2, -.3, 60, short ? 62 : 115);
  else if (stage === 'love') {
    fit(portrait ? 2.9 : 5, 4.1, .2, short ? H * .35 : H * .38, short ? 60 : 150);
    envelope.position.set(0, 2.2, 1.2);
  } else if (stage === 'final') {
    const s = portrait ? .72 : .8;
    dancers.scale.setScalar(s);
    finTitle.position.set(0, portrait ? 4.15 : 3.5, -.5); finTitle.scale.setScalar(portrait ? .84 : 1);
    fit(portrait ? 2.7 : 5, portrait ? 6.8 : 5.7, -.25, 56, short ? 125 : 198);
  }
}
function setStage(s) {
  stage = s;
  openTitle.visible = s === 'open';
  countGroup.visible = s === 'count';
  world.visible = s === 'party' || s === 'love' || s === 'final';
  dancers.visible = s === 'party' || s === 'final';
  party.visible = hearts.visible = s === 'party' || s === 'final';
  if (s === 'love') hearts.visible = true;
  confetti.visible = s === 'party' || s === 'final';
  glitter.visible = s !== 'count' && s !== 'load';
  love.visible = s === 'love';
  finale.visible = s === 'final';
  envelope.visible = false;
  balloons.forEach(b => b.visible = s === 'party');
  frame();
}

function resize() {
  W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
  portrait = W / H < .9;
  renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.updateProjectionMatrix();
  uni.uAspect.value = camera.aspect;
  uni.uScale.value = H * dpr / 80 * (H > W ? 3.4 : 4);
  arrangeTitle(openTitle, portrait); arrangeTitle(finTitle, false);
  if (portrait) { const { a, b, c, h } = finTitle.userData; a.position.set(0, 1.55, 0); b.position.set(0, .4, 0); b.scale.setScalar(.95); a.scale.setScalar(1.3); c.position.set(-.4, -1.15, 0); c.scale.setScalar(1.6); h.position.set(c.userData.width * .8 + .15, -1.15, 0); h.userData.s = .42; }
  targets(); frame();
}
addEventListener('resize', resize);

/* ---------- the story ---------- */
let anims = [], sky = 0, skyEvery = 1, msgIndex = 0, msgTimer = null, busy = false;
const tl = o => { const t = gsap.timeline(o); anims.push(t); return t; };
const later = (s, f) => { const c = gsap.delayedCall(s, f); anims.push(c); return c; };
const killAll = () => { anims.forEach(a => a.kill()); anims = []; msgTimer = null; };
function show(id) {
  document.querySelectorAll('.screen').forEach(s => gsap.to(s, { autoAlpha: s.id === id ? 1 : 0, duration: s.id === id ? .7 : .3, overwrite: true }));
}
function go(fn) {
  if (busy) return; busy = true;
  gsap.to('#veil', { opacity: 1, duration: .5, onComplete() {
    killAll(); rockets = []; attr.aD.array.fill(0); dirty = true; sky = 1;
    fn(); busy = false;
    gsap.to('#veil', { opacity: 0, duration: .9 });
  } });
}
function skyPoint() {
  const tan = Math.tan(T.MathUtils.degToRad(camera.fov / 2)), z = rand(-9, -4), h = tan * (frameT.z - z), w = h * camera.aspect;
  return V(rand(-.8, .8) * w, frameT.y + rand(.05, .75) * h, z);
}
function popLetters(t, letters, at, gap) {
  letters.forEach((l, i) => {
    t.fromTo(l.scale, { x: .001, y: .001, z: .001 }, { x: 1, y: 1, z: 1, duration: 1.1, ease: 'elastic.out(1,.55)' }, at + i * gap)
      .fromTo(l.rotation, { y: -PI * 1.5 }, { y: 0, duration: 1.2, ease: 'power3.out' }, at + i * gap);
  });
}

function sceneCount() {
  setStage('count'); show(null); skyEvery = 0;
  const bottom = $('s-open').querySelector('.bottom');
  gsap.set(bottom, { autoAlpha: 0, y: 30 });
  const t = tl();
  Sound.countdown();
  digits.forEach((d, i) => {
    t.call(() => { Sound.announce(String(3 - i)); digits.forEach(x => x.visible = x === d); sparkle(V(0, 0, -.5), mobile ? 90 : 160, 6); }, null, i)
      .fromTo(d.scale, { x: 5.5, y: 5.5, z: 5.5 }, { x: 3.2, y: 3.2, z: 3.2, duration: .5, ease: 'power3.out' }, i + .01)
      .fromTo(d.rotation, { y: -1.4 }, { y: .25, duration: .95, ease: 'power2.out' }, i + .01)
      .to(d.scale, { x: .01, y: .01, z: .01, duration: .28, ease: 'power2.in' }, .72 + i);
  });
  t.call(() => {
    Sound.announce('Happy New Year!');
    setStage('open'); show('s-open');
    cam.z = frameT.z * 1.7; cam.y = frameT.y;
    skyEvery = .75; sky = 0;
    const tt = tl();
    popLetters(tt, openTitle.userData.letters, 0, .09);
    tt.fromTo(openTitle.userData.h.scale, { x: 0, y: 0, z: 0 }, { x: .55, y: .55, z: .55, duration: 1.2, ease: 'elastic.out(1,.5)' }, 1.4)
      .to(bottom, { autoAlpha: 1, y: 0, duration: .8 }, 1.6);
    explode(V(0, 1.5, -3), 'willow', 3.5);
  }, null, 3);
}

function sceneParty() {
  setStage('party'); show('s-party'); skyEvery = 1.05; sky = .2;
  cam.z = frameT.z * 1.8; cam.y = frameT.y + 3; cam.x = -5;
  const t = tl();
  t.to(cam, { x: 0, duration: 4, ease: 'power2.out' }, 0);
  t.fromTo(boy.root.position, { y: 7 }, { y: 0, duration: 1.3, ease: 'bounce.out' }, .2)
    .fromTo(girl.root.position, { y: 8 }, { y: 0, duration: 1.3, ease: 'bounce.out' }, .5);
  balloons.forEach((b, i) => t.fromTo(b.scale, { x: 0, y: 0, z: 0 }, { x: 1.55, y: 1.55, z: 1.55, duration: 1, ease: 'back.out(2)' }, 1.4 + i * .2));
  const btn = $('s-party').querySelector('.bottom');
  t.fromTo(btn, { autoAlpha: 0 }, { autoAlpha: 1, duration: .8 }, 3);
}

function showMessage(i) {
  msgIndex = i;
  const p = $('msg');
  [...$('dots').children].forEach((d, k) => d.classList.toggle('on', k === i));
  const fill = () => {
    p.textContent = '';
    CONFIG.messages[i].split(' ').forEach(w => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; p.append(s, ' '); });
    gsap.set(p, { opacity: 1, y: 0, filter: 'none' });
    tl().fromTo(p.children, { opacity: 0, y: 22, scale: .8, filter: 'blur(8px)' }, { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: .7, stagger: .13, ease: 'power3.out' });
    sparkle(V(0, 2.7, 1), 50, 5); Sound.chime();
    if (msgTimer) msgTimer.kill();
    const last = i === CONFIG.messages.length - 1;
    msgTimer = later(3.2 + CONFIG.messages[i].length * .075, () => last ? offerLetter() : showMessage(i + 1));
  };
  if (p.textContent) anims.push(gsap.to(p, { opacity: 0, y: -24, filter: 'blur(8px)', duration: .4, onComplete: fill }));
  else fill();
}
function offerLetter() {
  if (msgTimer) msgTimer.kill();
  if (envelope.visible || stage !== 'love') return;
  envelope.visible = true;
  anims.push(gsap.to($('msg'), { opacity: 0, duration: .5, onComplete: () => { $('msg').textContent = 'في رسالة صغيرة ناطرتك… كبسي عليها 💌'; gsap.fromTo($('msg'), { opacity: 0 }, { opacity: 1, duration: .8 }); } }));
  love.visible = false;
  $('next').hidden = true; $('dots').hidden = true; $('openLetter').hidden = false;
  envParts.flap.rotation.x = 0; envParts.sheet.position.y = 0;
  tl().fromTo(envelope.scale, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1, duration: 1.3, ease: 'elastic.out(1,.6)' })
    .fromTo(envelope.rotation, { y: -PI * 2 }, { y: 0, duration: 1.4, ease: 'power3.out' }, 0);
  explode(V(0, 2.5, -3), 'heart', 2.6);
}
function sceneLove() {
  setStage('love'); show('s-love'); skyEvery = 0;
  $('msg').textContent = ''; $('next').hidden = false; $('dots').hidden = false; $('openLetter').hidden = true;
  cam.z = frameT.z * 1.5; cam.y = frameT.y + 1.5; cam.x = 0;
  tl().fromTo(bigHeart.scale, { x: 0, y: 0, z: 0 }, { x: 1.25, y: 1.25, z: 1.25, duration: 1.8, ease: 'elastic.out(1,.55)' }, .3);
  later(1, () => showMessage(0));
}
let opening = false;
function openEnvelope() {
  if (opening || !envelope.visible || stage !== 'love') return;
  opening = true; Sound.chime();
  gsap.to($('s-love'), { autoAlpha: 0, duration: .5 });
  const t = tl();
  t.to(envParts.flap.rotation, { x: -PI * .93, duration: .9, ease: 'power2.inOut' })
    .to(envParts.sheet.position, { y: 1.55, z: .12, duration: .9, ease: 'power2.out' })
    .call(() => sparkle(V(0, 3.4, 1.5), 160, 6))
    .to(cam, { zoom: .62, duration: 1, ease: 'power2.in' }, '-=.3')
    .call(sceneLetter);
}
function sceneLetter() {
  show('s-letter'); opening = false; envelope.visible = false;
  const box = $('letterText'); box.textContent = '';
  CONFIG.letter.split(' ').forEach(w => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; box.append(s, ' '); });
  $('paper').scrollTop = 0;
  const btn = $('s-letter').querySelector('.bottom');
  tl().fromTo('#paper', { y: 120, scale: .7, rotation: -5, opacity: 0 }, { y: 0, scale: 1, rotation: 0, opacity: 1, duration: 1.1, ease: 'back.out(1.3)' })
    .fromTo(box.children, { opacity: 0, filter: 'blur(5px)' }, { opacity: 1, filter: 'blur(0px)', duration: .7, stagger: .12 }, .8)
    .fromTo(btn, { autoAlpha: 0 }, { autoAlpha: 1, duration: .8 }, '-=1');
}

function sceneFinal() {
  setStage('final'); show('s-final'); opening = false;
  skyEvery = .42; sky = 0; cam.zoom = 1; cam.x = 6; cam.z = frameT.z * 2; cam.y = frameT.y + 5;
  $('final1').textContent = CONFIG.final1.replace(/ (\S+) (\S+)$/, '\u00a0$1\u00a0$2'); $('final2').textContent = CONFIG.final2;
  const bottom = $('s-final').querySelector('.bottom');
  gsap.set(bottom.children, { opacity: 0, y: 24 });
  const t = tl();
  t.to(cam, { x: 0, duration: 7, ease: 'power2.inOut' }, 0);
  popLetters(t, finTitle.userData.letters, 1.2, .1);
  t.fromTo(finTitle.userData.h.scale, { x: 0, y: 0, z: 0 }, { x: () => finTitle.userData.h.userData.s, y: () => finTitle.userData.h.userData.s, z: () => finTitle.userData.h.userData.s, duration: 1, ease: 'elastic.out(1,.5)' }, 2.8)
    .call(() => { [-5, 0, 5].forEach((x, i) => explode(V(x * (portrait ? .5 : 1), 6 + (i === 1 ? 2 : 0), -6), i === 1 ? 'heart' : 'willow', 3.6)); Sound.chime(); }, null, 3.2)
    .to(bottom.children, { opacity: 1, y: 0, duration: 1.2, stagger: .9 }, 4);
  // recurring grand salvos
  const salvo = () => { for (let i = 0; i < 3; i++) later(i * .18, () => launch(skyPoint(), i === 1 ? 'heart' : 'willow', 3.4)); later(6, salvo); };
  later(7, salvo);
}

$('gate').addEventListener('click', async () => {
  if (stage !== 'gate') return;
  stage = 'starting';
  const ready = Sound.unlockVoice(); // both calls happen inside the tap
  if (window.speechSynthesis) speechSynthesis.getVoices();
  if (CONFIG.voiceFile) await Promise.race([ready, new Promise(r => setTimeout(r, 600))]);
  sceneCount();
});
$('start').addEventListener('click', () => {
  Sound.restart(); $('player').hidden = false;
  explode(V(0, 0, -2), 'peony', 4);
  go(sceneParty);
});
$('toLove').addEventListener('click', () => go(sceneLove));
$('next').addEventListener('click', () => {
  if (stage !== 'love' || envelope.visible) return;
  if (msgIndex < CONFIG.messages.length - 1) showMessage(msgIndex + 1); else offerLetter();
});
$('openLetter').addEventListener('click', openEnvelope);
$('toFinal').addEventListener('click', () => go(sceneFinal));
$('replay').addEventListener('click', () => { if (busy) return; Sound.pause(); Sound.countdown(); go(() => { cam.zoom = 1; cam.x = 0; sceneCount(); }); });

/* ---------- touch & mouse ---------- */
const ray = new T.Raycaster(), ndc = new T.Vector2(), plane = new T.Plane(V(0, 0, 1), 0), hit = V(0, 0, 0);
let down = null, orbitX = 0, lastTrail = 0;
const track = e => { uni.uPointer.value.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1); ndc.copy(uni.uPointer.value); ray.setFromCamera(ndc, camera); };
canvas.addEventListener('pointerdown', e => { track(e); down = { x: e.clientX, y: e.clientY, l: e.clientX, moved: false }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => {
  track(e);
  if (down) {
    orbitX = clamp(orbitX - (e.clientX - down.l) / W * 1.6, -.7, .7); down.l = e.clientX;
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) down.moved = true;
  }
  if (performance.now() - lastTrail > 35 && stage !== 'count') {
    lastTrail = performance.now();
    if (ray.ray.intersectPlane(plane, hit)) emit(hit.x, hit.y, hit.z, rand(-.8, .8), rand(-.2, 1), 0, pick([GOLD, CREAM, PINK]), .9, rand(2, 4.5), 1);
  }
});
canvas.addEventListener('pointercancel', () => down = null);
canvas.addEventListener('pointerleave', () => { if (!down) uni.uPointer.value.set(9, 9); });
canvas.addEventListener('pointerup', e => {
  const tap = down && !down.moved; down = null;
  if (e.pointerType !== 'mouse') gsap.delayedCall(.6, () => uni.uPointer.value.set(9, 9));
  if (!tap) return;
  track(e);
  if (stage === 'love' && envelope.visible && ray.intersectObject(envelope, true).some(h => h.object.isMesh)) return openEnvelope();
  if ((stage === 'party' || stage === 'final') && ray.intersectObject(dancers, true).some(h => h.object.isMesh)) {
    gsap.to({ t: 0 }, { t: 1, duration: .8, onUpdate() { hop = sin(this.progress() * PI) * .7; }, onComplete() { hop = 0; } });
    sparkle(ray.ray.at(camera.position.length() - 1, V(0, 0, 0)), 70, 5); Sound.chime(); return;
  }
  if (!ray.ray.intersectPlane(plane, hit)) return;
  if (stage === 'open' || stage === 'party' || stage === 'final') launch(V(hit.x, hit.y, -3));
  else sparkle(hit, 45, 4);
});

/* ---------- loop ---------- */
let last = performance.now(), time = 0, slow = 0, frames = 0, idleBeat = 0, lastStep = -1;
function loop(now) {
  requestAnimationFrame(loop);
  const raw = (now - last) / 1000, dt = Math.min(raw, .05); last = now; time += dt;
  uni.uTime.value = time;
  if (raw < .5) { slow += raw; if (++frames === 90) { if (slow / frames > .028) { if (dpr > 1.1) { dpr = Math.max(1, dpr - .3); resize(); } else if (bloomOn) { bloomOn = false; resize(); } } slow = frames = 0; } }

  // the music drives the dance, the floor, the hearts and the lights
  const musical = Sound.beat(), level = Sound.level();
  energy = clamp(energy + (musical === null ? -dt : dt) * 1.6, 0, 1);
  if (musical !== null) idleBeat = musical;
  const beat = idleBeat;
  const pulse = energy * clamp(Math.pow(1 - (beat % 1), 3) * .7 + level * .6, 0, 1);
  uni.uBeat.value = pulse;
  floorUni.uStep.value = Math.floor(beat);
  if (Math.floor(beat / 8) !== lastStep && energy > .9) { lastStep = Math.floor(beat / 8); if (stage === 'party' || stage === 'final') { launch(skyPoint()); launch(skyPoint()); } }

  cam.lx = 0;
  const k = 1 - Math.pow(.02, dt);
  cam.y += (frameT.y - cam.y) * k; cam.z += (frameT.z - cam.z) * k * .8;
  if (!down) orbitX *= Math.pow(.4, dt);
  const sway = (stage === 'party' ? sin(time * .23) * .2 : stage === 'final' ? sin(time * .2) * .12 : sin(time * .2) * .05) + orbitX + uni.uPointer.value.x * (Math.abs(uni.uPointer.value.x) > 2 ? 0 : .06);
  const dist = cam.z * cam.zoom;
  camera.position.set(cam.x + sin(sway) * dist, cam.y + (stage === 'count' || stage === 'open' ? sin(time * .4) * .2 : dist * .07), Math.cos(sway) * dist);
  camera.lookAt(0, cam.y, 0);

  if (skyEvery && (sky -= dt) <= 0) { launch(skyPoint()); sky = skyEvery * rand(.7, 1.3); }
  if (dancers.visible) dance(beat, time);
  if (world.visible) beams.forEach(b => {
    b.material.uniforms.o.value = stage === 'love' ? .25 : .7 + pulse * .6;
    b.rotation.z = sin(time * .7 + b.userData.i * 1.7) * .5; b.rotation.x = sin(time * .5 + b.userData.i) * .2;
  });
  lampPink.intensity = 1.3 + pulse * 1.4; lampViolet.intensity = 1.4 + (1 - pulse) * .6;
  if (hearts.visible) updateHearts(time, dt, pulse);
  if (party.visible) balloons.forEach((b, i) => {
    const p = b.userData.base, x = portrait ? p[0] * .56 : p[0];
    b.position.set(x, p[1] + (portrait ? .1 : 0) + sin(time * 1.3 + i * 1.6) * .18 + pulse * .12, p[2]);
    b.rotation.y = sin(time + i) * .45; b.rotation.z = sin(time * .8 + i) * .1;
  });
  if (stage === 'open') { openTitle.rotation.y = sin(time * .55) * .18; openTitle.userData.h.rotation.y = time * 1.4; }
  if (love.visible) {
    const beatScale = 1 + pow8(time * 4.4) * .07 + pow8(time * 4.4 - .9) * .045;
    bigHeart.children[0].scale.setScalar(beatScale); bigHeart.children[1].scale.setScalar(beatScale * 1.02);
    bigHeart.rotation.y = sin(time * .6) * .65;
    orbits.forEach((o, i) => o.rotation.z = time * (i ? -.3 : .4));
    words.forEach(s => {
      const a = s.userData.a + time * .17, rx = portrait ? 2.5 : 4.6;
      s.position.set(Math.cos(a) * rx, 2.2 + sin(a * 2.3) * .5 + sin(a) * -1.1, sin(a) * 2);
      s.material.opacity = .45 + .4 * (sin(a) + 1) / 2;
    });
    if (Math.random() < dt * 12) emit(rand(-1.6, 1.6), 2.7 + rand(-1.3, 1.3), rand(-.5, 1), 0, rand(.2, 1), 0, pick([GOLD, PINK]), rand(1.5, 2.5), rand(2, 4), -.1);
  }
  if (envelope.visible) { envelope.position.y = 2.2 + sin(time * 1.5) * .1; envParts.seal.scale.setScalar(.3 * (1 + pow8(time * 4.4) * .2)); if (!opening) envelope.rotation.x = sin(time) * .06; }
  if (finale.visible) {
    finTitle.rotation.y = sin(time * .5) * .14;
    finTitle.userData.h.rotation.y = time * 1.4;
    finHearts.forEach((h, i) => {
      const a = i / finHearts.length * PI * 2 + time * .25, rx = portrait ? 3 : 6;
      h.position.set(Math.cos(a) * rx, 1.6 + sin(a * 3 + time) * .8 + sin(a) * .8, sin(a) * 2 - 5);
      h.scale.setScalar((.24 + (i % 3) * .08) * (1 + pulse * .3)); h.rotation.y = time + i;
    });
    if (Math.random() < dt * 40) emit(rand(-7, 7), rand(7, 10), rand(-4, 2), 0, rand(-1, 0), 0, GOLD, rand(2.5, 4), rand(2, 4), .25);
  }
  updateRockets(dt);
  if (dirty) { for (const n in attr) attr[n].needsUpdate = true; dirty = false; }
  render();
}
const pow8 = x => Math.pow(Math.max(0, sin(x)), 8);
canvas.addEventListener('webglcontextlost', e => e.preventDefault());
canvas.addEventListener('webglcontextrestored', () => location.reload());

/* ---------- boot ---------- */
async function boot() {
  const step = v => new Promise(r => { $('bar').style.transform = `scaleX(${v})`; setTimeout(r, 50); });
  CONFIG.messages.forEach(() => $('dots').appendChild(document.createElement('i')));
  await step(.15);
  if (document.fonts) await Promise.race([Promise.all(['400 30px Ruqaa', '700 30px Ruqaa', '500 20px Messiri', '700 20px Messiri'].map(f => document.fonts.load(f, 'حبيبي'))).catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
  await step(.45);
  buildWords(); resize();
  await step(.7);
  Sound.preload();
  Sound.preloadVoice();
  const all = [openTitle, countGroup, world, dancers, party, hearts, confetti, love, envelope, finale, ...digits];
  all.forEach(o => o.visible = true);
  dance(0, 0); renderer.compile(scene, camera);
  all.forEach(o => o.visible = false);
  await step(1);
  gsap.to('#loader', { autoAlpha: 0, duration: .7 });
  requestAnimationFrame(loop);
  cam.z = 14; cam.y = 0;
  setStage('gate'); show('s-gate');
}
boot().catch(e => { console.error(e); fail(); });
})();
