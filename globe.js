/* Eventra 3D Engine: High-performance InstancedMesh WebGL Globe + Lazy 3D Tilted Map */
(()=>{
const MASK="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8AFb///wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///+x/////76fAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gD/p////////AAAAAAAAAACxBwAAAAHgAAAAAAAAAAAAAAAAAAAAAAAAAAA///uAf//////+AAAABrvwAAAAAAAAAAH8AAAAAAAAAAAAAAAAAAAAAAAAeHznn/h////////4AAAABXsAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAEcIA5MfAI///////8AAAAAPFAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAABoCGc8X/AH///////4AAAAAAAAAAAAAB4AAAAB9+AAAAAAAAAAAAAAAAAAAAAD/wMzz8AAAP/////2AAAAAAAAAAAAD4AAAA////AAAB/oAAAAAAAAAAAAAACAwACAcAAAAP/////+AAAAAAAAAAAAMAAAAX///6AAAAAAAAAAAAAAAAAAAAP+Ac8+M/gAAD////+8AAAAAAAAAAAA4AAAH///+O+HAAHAAAAAAAAAAAAAAAf/+4/Y/94AAD////+wAAAAAAAAAAABwAHhH///////8AHwAAAAAwAAAAAAAAON/8E4//9AADf////gAAAAAAAAAAABwAPZ+///////4nv/gAAAAAAAH8gAAAAAP+A8f//8AA3///ogAAAAAABtgAAAAAfv/////////////8AAAAAB///+B/2H/+DnDxf8AAz////AAAAAAA//wAAAA8Pv//////////////9H8wAP////////QsDPzwD8AAf///wAAAAAAG///wIBe/3+/////////////////+AD////////+//fz4Y/wA7//4AAAAAAAD///+I////v//////////////////4EP///////////5gD/8A///gAAAAAAAf//5+P///8//////////////////7w/////////////qAD+QAP/wABr8AAAAf8f+D///////////////////////AwAf///////////zwx/AAP/wAAP8AAAB/4/+f//////////////////////4AMAf//////////+DBAbwAH/AAADAAAAN/j/////////////////////////+AAH///////////4AwgHQAD/AAAAAAAAf/H///////////////////////n/6AAP///////////wAA/AAAB+AAAAAAAB/+H//////////////////////jP+AAAH/9z////////gAA/wAAAMAAAAAACB//D7////////////////////+A/YAAAA/xAD///////gAA/wQAAAAAAAAAAB9/Ab///////////////////+ODgAAAAAB0AAX//////4AA/94AAAAAAAAAYA5+C///////////////////4AAHQAAAAABcAAP//////8AAf/+AAAAAAAAB8AA+i///////////////////wAAfgAAAAAMAAAC///////wAf/+AAAAAAAAAYAOeH///////////////////AAA/gAAAABQAAADf//////8Af//AAAAAAAAAcAPQH//////////////////8AAA/AAAAAEAAAAAP///////z///4AAAAAAADuAEDv//////////////////+AAA+AAAAAAAAAABP///////x///8AAAAAAAPHAf/////////////////////4AA8AAAAAAAAAAAn///////x///8AAAAAAAPPx//////////////////////6AA4AAAAAAAAAAAD///////////6AAAAAAAAPH//////////////////////6AAwAAAAAAAAAAAC///////////kAAAAAAAAQP//////////////////////zAAAAAAAAAAAAAABv////////+MMAAAAAAAAC///////////////////////7AAAAAAAAAAAAAAAL////////7wPgAAAAAAAf///////////////////////yAAAAAAAAAAAAAAAP/////////gCgAAAAAAAD///////////////////////iAAAAAAAAAAAAAAAP/////////pAAAAAAAAAD/////vP////////////////BAAAAAAAAAAAAAAAP/////////+AAAAAAAAAB//v//GP///////////////+AAAAAAAAAAAAAAAAP////////8wAAAAAAAAAB//P/+EP///////////////8CAAAAAAAAAAAAAAAP////////wgAAAAAAAADj/jz/+AD///////////////4HgAAAAAAAAAAAAAAP////////gAAAAAAAAAH/4Fw/4AA//////////////+ACAAAAAAAAAAAAAAAP////////gAAAAAAAAAH/wAcP8PA//////////////8AAAAAAAAAAAAAAAAAP///////8AAAAAAAAAAH/gMHfV///////////////v4AMAAAAAAAAAAAAAAAP///////8AAAAAAAAAAH/IMCOH//////////////+ZwAMAAAAAAAAAAAAAAAH///////oAAAAAAAQAAH/AACGP//////////////8BwAMAAAAAAAAAAAAAAAH///////wAAAAAAAAAAH+AAYDH//////////////+g4AYAAAAAAAAAAAAAAAD///////wAAAAAAAAAAAgf+AABs//////////////g4D4AAAAAAAAAAAAAAAB///////wAAAAAAAAAAAh/+AAAA//////////////A4fwAAAAAAAAAAAAAAAB///////gAAAAAAAAAAB//8AAAA//////////////Ah2AAAAAAAAAAAAAAAAAP/////+AAAAAAAAAAAD//+AAAB//////////////gjwAAAAAAAAAAAAAAAAAH/////4AAAAAAAAAAQH///4GAB//////////////gBAAAAAAAAAAAAAAAAAAG/////4AAAAAAAAAAAP///8PwD//////////////gCAAAAAAAAAAAAAAAAAACf////4AAAAAAAAAAAP////v////////////////gAAAAAAAAAAAAAAAAAAABv//xAYAAAAAAAAAAAP//////3//H///////////gAAAAAAAAAAAAAAAAAAAAv//AAYAAAAAAAAAAAf/////////H///////////wAAAAAAAAAAAAAAAAAAAB3/+AAcAAAAAAAAAAB///////8//h///////////gAAAAAAAAAAAAAAAAAAAAZ/+AAMAAAAAAAAAAD///////8//wH//////////AAAAAAAAAAAAAAAAAAAAAJ/+AAEAAAAAAAAAAH///////+f/wB/f////////AAAAAAAAAAAAAAAAAAAAAI/8AAAAAAAAAAAAAH///////+f/44Af///////8QAAAAAAAAAAAAAAAAAAAACf8AAAAAAAAAAAAAP///////+H//+AP///////4gAAAAAAAAAAAAAAAAAAAAAP8AAvAAAAAAAAAAP////////H///AD///////ggAAAAAAAAAAAAAAAAAAAAAH8AQBggAAAAAAAAf////////n//+ADf/4P//YAAAAAAAAAAAAAAAAAAAAAAAH+A4AYAAAAAAAAAP////////j//+AAf/4H/+IAAAAAAAAAAAAAAAgAAAAAAAH/B4ABwAAAAAAAAP////////h//8AAf/gD/8YAAAAAAAAAAAAAAAAAAAAAAAD/lwAD8AAAAAAAAP////////x//4AAf/AD/8QAAAAAAAAAAAAAAAAAAAAAAAAf/wAAAAAAAAAAAP////////4//gAAf+AB/+AAwAAAAAAAAAAAAAAAAAAAAAAH/wAAAAAAAAAAAP////////4f+AAAf8AD//AAwAAAAAAAAAAAAAAAAAAAAAAAH/AAAAAAAAAAAf////////8/8AAAPwAAP/gAgAAAAAAAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAf////////+fgAAAPwAAP/gAwAAAAAAAAAAAAAAAAAAAAAAAA/AAAAAAAAAAAf/////////eAAAAHwAAP/gAsAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAf/////////gBAAAHwAAM/gAKAAAAAAAAAAAAAAAAAAAAAAAADABIAAAAAAAAH/////////gIAAADwAAEfgALAAAAAAAAAAAAAAAAAAAAAAAADgPfIAAAAAAAH/////////34AAADwAAIPABIAAAAAAAAAAAAAAAAAAAAAAAAAyPf+AAAAAAAD//////////4AAADoAAIEACBAAAAAAAAAAAAAAAAAAAAAAAAA8///AAAAAAAB//////////wAAABIAAMAAEHAAAAAAAAAAAAAAAAAAAAAAAAAE///gAAAAAAB//////////wAAAAMAAEAAADgIAAAAAAAAAAAAAAAAAAAAAAAAf//wAAAAAAAf/////////gAAAAMAADAAMDAAAAAAAAAAAAAAAAAAAAAAAAAA////gAAAAAAP/B///////gAAAAAABDgAeAAAAAAAAAAAAAAAAAAAAAAAAAAAf///wAAAAAACAA3//////AAAAAAAAxgA+AAAAAAAAAAAAAAAAAAAAAAAAAAAf///4AAAAAAAAAD/////+AAAAAAAAZgB8BAAAAAAAAAAAAAAAAAAAAAAAAAB////4AAAAAAAAAD/////8AAAAAAAAMwH8AIAAAAAAAAAAAAAAAAAAAAAAAAB////8AAAAAAAAAD/////wAAAAAAAAHQf8AIAAAAAAAAAAAAAAAAAAAAAAAAD////4AAAAAAAAAH/////gAAAAAAAAHgf8cIAAAAAAAAAAAAAAAAAAAAAAAAD/////AAAAAAAAAH/////AAAAAAAAAD4f8ASgAAAAAAAAAAAAAAAAAAAAAAAH////+4AAAAAAAAH/////AAAAAAAAABwP50QwAAAAAAAAAAAAAAAAAAAAAAAH/////+AAAAAAAAD////+AAAAAAAAAB8P5wAL4AgAAAAAAAAAAAAAAAAAAAAD//////4AAAAAAAB////8AAAAAAAAAA8AxQif/AAAAAAAAAAAAAAAAAAAAAAH//////8AAAAAAAA////4AAAAAAAAAAcAAQAD/gAAAAAAAAAAAAAAAAAAAAAH///////gAAAAAAA////4AAAAAAAAAAMABAAI/ywAAAAAAAAAAAAAAAAAAAAD///////gAAAAAAA////4AAAAAAAAAADgAAAIf8BAAAAAAAAAAAAAAAAAAAAD///////gAAAAAAAf///4AAAAAAAAAAB+AABA/4AAAAAAAAAAAAAAAAAAAAAB///////gAAAAAAAf///4AAAAAAAAAAAAfsgAOMAAAAAAAAAAAAAAAAAAAAAA///////AAAAAAAAf///8AAAAAAAAAAAABCAAAGgAAAAAAAAAAAAAAAAAAAAA///////AAAAAAAAP///+AAAAAAAAAAAAAAAAAAgBAAAAAAAAAAAAAAAAAAAAf/////+AAAAAAAAP///8AAAAAAAAAAAAAACgCAEAAAAAAAAAAAAAAAAAAAAAf/////8AAAAAAAAf///8AQAAAAAAAAAAAAB+CAAAAAAAQAAAAAAAAAAAAAAAP/////4AAAAAAAAf///+AQAAAAAAAAAAAAD8DAAAAAAAAAAAAAAAAAAAAAAAP/////4AAAAAAAA////+AwAAAAAAAAAAAA38DgAAAAAAAAAAAAAAAAAAAAAAH/////4AAAAAAAA////+BwAAAAAAAAAAAD/8HgAAAAAAAAAAAAAAAAAAAAAAB/////4AAAAAAAA////8PwAAAAAAAAAAAH//XgAABABAAAAAgAAAAAAAAAAAAf////4AAAAAAAA////wPgAAAAAAAAAAAP//3wAAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAA////gPgAAAAAAAAAAAP///wAAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAAf//+APgAAAAAAAAAAAf///8AAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAAf//+APgEAAAAAAAAAD////+AAIAAAAAAAAAIAAAAAAAAAAP////gAAAAAAAAP//+AfAAAAAAAAAAAf////+AAEAAAAAAAAAAAAAAAAAAAAP////AAAAAAAAAP///AfAAAAAAAAAAA//////AAAAAAAAAAAAAAAAAAAAAAAP///4AAAAAAAAAP//+APAAAAAAAAAAA//////gAAAAAAAAAAAAAAAAAAAAAAf///gAAAAAAAAAH//+AOAAAAAAAAAAB//////wAAAAAAAAAAAAAAAAAAAAAAf//+AAAAAAAAAAH//4AEAAAAAAAAAAA//////4AAAAAAAAAAAAAAAAAAAAAAf//+AAAAAAAAAAH//4AAAAAAAAAAAAB//////4AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAH//4AAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAAf//+AAAAAAAAAAD//wAAAAAAAAAAAAAf/////8AAAAAAAAAAAAAAAAAAAAAAf//8AAAAAAAAAAB//gAAAAAAAAAAAAAf/////4AAAAAAAAAAAAAAAAAAAAAA///8AAAAAAAAAAB//gAAAAAAAAAAAAAf/////4AAAAAAAAAAAAAAAAAAAAAA///wAAAAAAAAAAA//AAAAAAAAAAAAAAP/////4AAAAAAAAAAAAAAAAAAAAAAf//wAAAAAAAAAAA/+AAAAAAAAAAAAAAP/AP//wAAAAAAAAAAAAAAAAAAAAAA//vgAAAAAAAAAAA/4AAAAAAAAAAAAAAP8AG//gAAAAAAAAAAAAAAAAAAAAAA//3AAAAAAAAAAAAQAAAAAAAAAAAAAAAOAAF//gAAAAAAAAAAAAAAAAAAAAAB//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//AAABAAAAAAAAAAAAAAAAAAB//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/AAAAgAAAAAAAAAAAAAAAAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/AAAAQAAAAAAAAAAAAAAAAAD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABYAAAAcAAAAAAAAAAAAAAAAAB/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAADQAAAAAAAAAAAAAAAAAD/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAHAAAAAAAAAAAAAAAAAAB/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAOAAAAAAAAAAAAAAAAAAF/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAH+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAAAAAAAAAAAH+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/AAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAP4AAAAAAL+HgBj/AAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAADf/gAAB//////////AAAAAAAAAAAAAAAAAAAAAAAABoAAAAAAAAAAAAAAAAB////8A////////////mAAAAAAAAAAAAAAAAAAAAAB38AAAAAAAAAAAAAAAGD////4D/////////////4AAAAAAAAAAAAAAAAAAAAAb+AAAAAAAAAAAM/gB//////4//////////////+gAAAAAAAAAAAAAAAAAAAD/8AAAAAAAA7+///////////5////////////////4AAAAAAAAAAAAAAHQABh5+AAAAAAAA//////////////////////////////gAAAAAAAAABgAAAP/+Gl/8AAAAAAAf/////////////////////////////+AAAAAAAAAAiARsAv/////+AAAAAAA//////////////////////////////sAAAAAAAAX////////////wAAAAAAF//////////////////////////////gAAAAAAAX///////////PwAAAAAAf///////////////////////////////gAAAAAD+P///////////8AAAAAAP////////////////////////////////zgAAAAAP///////////fgCAAD8A/////////////////////////////////+AAAAD4B///////////7wwAAD+AB///////////////////////////////+AAAAAAAA////////////wAAA/wAH///////////////////////////////+AAAAAAAP//////////////AAAA/////////////////////////////////+AAAAAAAH//////////////4D/n//////////////////////////////////8AAAAAH//////////////////////////////////////////////////////8A/wAP////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////";

const $ = s => document.querySelector(s);
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;

let ok = !!window.THREE;
if (ok) {
  try {
    const c = document.createElement("canvas");
    ok = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch (e) { ok = false; }
}
if (!ok) {
  window.__fail = 1;
  const d = document.createElement("div");
  d.id = "fb";
  d.setAttribute("role", "alert");
  d.innerHTML = "<div><h2>Eventra could not start the 3D view</h2><p></p><button>Reload</button></div>";
  d.querySelector("p").textContent = navigator.onLine
    ? "Your device may not support WebGL, or the 3D library failed to load."
    : "You are offline and the 3D library is not cached yet. Reconnect and reload.";
  d.querySelector("button").onclick = () => location.reload();
  document.body.appendChild(d);
  document.body.classList.remove("ld");
  const l = $("#ld");
  if (l) l.remove();
  return;
}

/* ---------- Helper Math ---------- */
const D = Math.PI / 180;
const P = (lat, lon, r = 1) => {
  const f = (90 - lat) * D, t = (lon + 180) * D;
  return new THREE.Vector3(-r * Math.sin(f) * Math.cos(t), r * Math.cos(f), r * Math.sin(f) * Math.sin(t));
};
const wide = () => innerWidth > 820;
const zBase = () => wide() ? 3.15 : 4.55;

/* ---------- Scene & Renderer ---------- */
const cv = $("#g");
const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: wide(), alpha: true, powerPreference: "high-performance" });
const targetDpr = () => wide() ? Math.min(devicePixelRatio, 1.75) : Math.min(devicePixelRatio, 1.25);
ren.setPixelRatio(targetDpr());

const scn = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(44, 1, 0.1, 120);
const G = new THREE.Group();
scn.add(G);

let zt = zBase();
cam.position.z = zt * 2.2;

/* ---------- 1. Custom GLSL Procedural Earth Core ---------- */
const earthMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uLight: { value: new THREE.Vector3(0.65, 0.45, 0.85).normalize() },
    uLightTheme: { value: 0.0 }
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vPos;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vPos = position;
      vNormal = normalize(normalMatrix * normal);
      vWorldNormal = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uLight;
    uniform float uLightTheme;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    varying vec3 vPos;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }

    void main() {
      vec3 viewDir = normalize(-vNormal * 0.0 + vec3(0.0, 0.0, 1.0));
      float ndl = max(0.0, dot(normalize(vNormal), normalize(uLight)));
      float fresnel = pow(1.0 - max(0.0, dot(normalize(vNormal), vec3(0.0, 0.0, 1.0))), 3.2);

      // Subtle bathymetry ripple & latitude scan
      float n = noise(vUv * vec2(18.0, 9.0) + vec2(uTime * 0.015, 0.0));
      float sweep = smoothstep(0.96, 1.0, sin(vPos.y * 14.0 - uTime * 1.4));

      vec3 deepDark = mix(vec3(0.025, 0.035, 0.095), vec3(0.04, 0.08, 0.22), ndl * 0.8 + n * 0.25);
      vec3 deepLight = mix(vec3(0.05, 0.11, 0.26), vec3(0.11, 0.22, 0.48), ndl * 0.8 + n * 0.25);
      vec3 base = mix(deepDark, deepLight, uLightTheme);

      // Specular ocean glint
      vec3 halfV = normalize(normalize(uLight) + vec3(0.0, 0.0, 1.0));
      float spec = pow(max(0.0, dot(normalize(vNormal), halfV)), 28.0);
      base += vec3(0.22, 0.74, 0.98) * spec * 0.35;

      // Holographic rim & subtle meridian pulse
      base += vec3(0.22, 0.74, 0.98) * fresnel * 0.55;
      base += vec3(0.55, 0.36, 0.96) * fresnel * 0.35;
      base += vec3(0.37, 0.95, 0.82) * sweep * 0.09;

      gl_FragColor = vec4(base, 1.0);
    }
  `
});
const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(0.984, 72, 72), earthMat);
G.add(earthMesh);

/* ---------- 2. Dual Atmospheric Scattering Halo ---------- */
const atmInner = new THREE.Mesh(
  new THREE.SphereGeometry(1.12, 64, 64),
  new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: "varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec3 n;void main(){float i=pow(max(0.0,0.68-dot(n,vec3(0,0,1))),3.6);gl_FragColor=mix(vec4(0.22,0.74,0.98,1.0),vec4(0.55,0.36,0.96,1.0),0.45)*i*0.95;}"
  })
);
scn.add(atmInner);

const atmOuter = new THREE.Mesh(
  new THREE.SphereGeometry(1.24, 48, 48),
  new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: "varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec3 n;void main(){float i=pow(max(0.0,0.52-dot(n,vec3(0,0,1))),5.0);gl_FragColor=vec4(0.37,0.95,0.82,1.0)*i*0.35;}"
  })
);
scn.add(atmOuter);

/* ---------- 3. Graticule & Orbital Telemetry Rings ---------- */
{
  const gm = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.11 });
  for (let la = -60; la <= 60; la += 30) {
    const v = [];
    for (let lo = 0; lo <= 360; lo += 5) v.push(P(la, lo - 180, 1.001));
    G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(v), gm));
  }
  for (let lo = -180; lo < 180; lo += 30) {
    const v = [];
    for (let la = -90; la <= 90; la += 5) v.push(P(la, lo, 1.001));
    G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(v), gm));
  }
}

const orbitGroup = new THREE.Group();
scn.add(orbitGroup);
function makeOrbitRing(radius, tiltX, tiltZ, color, opacity) {
  const pts = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity })
  );
  line.rotation.set(tiltX, 0, tiltZ);
  // Satellite node riding the ring
  const sat = new THREE.Mesh(
    new THREE.SphereGeometry(0.015, 10, 10),
    new THREE.MeshBasicMaterial({ color })
  );
  line.add(sat);
  orbitGroup.add(line);
  return { line, sat, radius };
}
const orb1 = makeOrbitRing(1.29, 0.42, 0.22, 0x38bdf8, 0.22);
const orb2 = makeOrbitRing(1.37, -0.35, -0.48, 0x8b5cf6, 0.16);

/* ---------- 4. Bioluminescent Shimmering Continent Matrix ---------- */
const bin = atob(MASK), pts = [], cl = [], seedArr = [];
for (let r = 0; r < 180; r++) {
  for (let c = 0; c < 360; c++) {
    const i = r * 360 + c;
    if ((bin.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1) {
      // Sample denser near coastlines / alternate grid for crisp 3D matrix
      if ((r + c) % 2 && ((r % 3) || (c % 3))) continue;
      const p = P(89.5 - r, -179.5 + c, 1.0015);
      pts.push(p.x, p.y, p.z);
      const q2 = 0.55 + 0.45 * Math.abs((Math.sin(r * 12.9898 + c * 78.233) * 43758.5453) % 1);
      cl.push(0.24 * q2 + 0.12, 0.58 * q2 + 0.22, 0.98 * q2);
      seedArr.push(q2 * 6.283);
    }
  }
}
const pg = new THREE.BufferGeometry();
pg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
pg.setAttribute("color", new THREE.Float32BufferAttribute(cl, 3));
pg.setAttribute("aSeed", new THREE.Float32BufferAttribute(seedArr, 1));
const landMat = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uDpr: { value: Math.min(devicePixelRatio, 2) } },
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  vertexShader: `
    attribute float aSeed;
    uniform float uTime;
    uniform float uDpr;
    varying vec3 vColor;
    varying float vPulse;
    void main() {
      vColor = color;
      vPulse = 0.72 + 0.28 * sin(uTime * 1.8 + aSeed);
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = (6.8 * uDpr) / -mv.z;
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: `
    varying vec3 vColor;
    varying float vPulse;
    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;
      float alpha = smoothstep(0.5, 0.08, d) * vPulse;
      gl_FragColor = vec4(vColor, alpha);
    }
  `
});
G.add(new THREE.Points(pg, landMat));

/* ---------- 5. Twinkling Parallax Deep-Space Starfield ---------- */
const st = [], stCol = [], stSeed = [];
for (let i = 0; i < 1100; i++) {
  const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
    .normalize().multiplyScalar(22 + Math.random() * 34);
  st.push(v.x, v.y, v.z);
  const tint = Math.random();
  if (tint > 0.8) stCol.push(0.45, 0.85, 1.0);
  else if (tint > 0.6) stCol.push(0.75, 0.62, 1.0);
  else stCol.push(0.88, 0.92, 1.0);
  stSeed.push(Math.random() * 6.28);
}
const sg = new THREE.BufferGeometry();
sg.setAttribute("position", new THREE.Float32BufferAttribute(st, 3));
sg.setAttribute("color", new THREE.Float32BufferAttribute(stCol, 3));
sg.setAttribute("aSeed", new THREE.Float32BufferAttribute(stSeed, 1));
const starMat = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uDpr: { value: Math.min(devicePixelRatio, 2) } },
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  vertexShader: `
    attribute float aSeed;
    uniform float uTime;
    uniform float uDpr;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      vColor = color;
      vAlpha = 0.4 + 0.6 * (0.5 + 0.5 * sin(uTime * 1.4 + aSeed));
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = (18.0 * uDpr) / -mv.z;
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: `
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;
      gl_FragColor = vec4(vColor, smoothstep(0.5, 0.0, d) * vAlpha);
    }
  `
});
const stars = new THREE.Points(sg, starMat);
scn.add(stars);

/* ---------- 6. High-Performance InstancedMesh Event Beacons ---------- */
let EV_LIST = [];
let SCORE_FN = () => 80;
let VERDICT_FN = () => ["Trusted", "var(--ok)"];
let VIS_MASK = []; // boolean per event (filter highlight)
let SEL_IDX = null;
let HOV_IDX = null;
let ON_CHOOSE = () => {};
let ON_HOVER = () => {};

let pillarsMesh = null, headsMesh = null, ringsMesh = null;
let beaconMeta = []; // { dir, pos, colorHex, baseH }
const dummy = new THREE.Object3D();
const upVec = new THREE.Vector3(0, 1, 0);
const zVec = new THREE.Vector3(0, 0, 1);
const tmpQ = new THREE.Quaternion();
const tmpCol = new THREE.Color();

const scanRing = new THREE.Mesh(
  new THREE.RingGeometry(0.02, 0.028, 48),
  new THREE.MeshBasicMaterial({ color: 0x5ef2d0, transparent: true, side: THREE.DoubleSide, depthWrite: false })
);
scanRing.visible = false;
G.add(scanRing);

/* Holographic Target Reticle & Selected Constellation Arcs */
const reticleGroup = new THREE.Group();
reticleGroup.visible = false;
const retOuter = new THREE.Mesh(
  new THREE.RingGeometry(0.042, 0.047, 32, 1, 0, Math.PI * 1.4),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
);
const retInner = new THREE.Mesh(
  new THREE.RingGeometry(0.028, 0.032, 32, 1, 0, Math.PI * 1.2),
  new THREE.MeshBasicMaterial({ color: 0x5ef2d0, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
);
reticleGroup.add(retOuter, retInner);
G.add(reticleGroup);

const constellationGroup = new THREE.Group();
G.add(constellationGroup);
function clearConstellation() {
  while (constellationGroup.children.length) {
    const c = constellationGroup.children.pop();
    if (c.geometry) c.geometry.dispose();
  }
}
function buildConstellation(idx) {
  clearConstellation();
  const src = EV_LIST[idx];
  if (!src) return;
  const pSrc = P(src.lat, src.lon, 1.006);
  const peers = EV_LIST
    .map((e, j) => ({ e, j, d: j === idx ? 999 : pSrc.distanceTo(P(e.lat, e.lon, 1.006)) }))
    .filter(x => x.j !== idx && SCORE_FN(x.e) >= 84 && x.d > 0.08)
    .sort((a, b) => a.d - b.d)
    .slice(0, 4);
  for (const peer of peers) {
    const pDst = P(peer.e.lat, peer.e.lon, 1.006);
    const mid = pSrc.clone().add(pDst).normalize().multiplyScalar(1.03 + peer.d * 0.34);
    const cur = new THREE.QuadraticBezierCurve3(pSrc, mid, pDst);
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(cur.getPoints(36)),
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.68 })
    );
    constellationGroup.add(line);
  }
}

let arcs = [];
let arcPulseMesh = null;

function colorHexFor(e) {
  const s = SCORE_FN(e);
  return s >= 85 ? 0x5ef2d0 : s >= 70 ? 0xffc857 : 0xff7a7a;
}

function rebuildBeacons(events, scoreFn, verdictFn) {
  EV_LIST = events;
  SCORE_FN = scoreFn;
  VERDICT_FN = verdictFn;
  VIS_MASK = events.map(() => true);

  if (pillarsMesh) { G.remove(pillarsMesh); pillarsMesh.geometry.dispose(); }
  if (headsMesh) { G.remove(headsMesh); headsMesh.geometry.dispose(); }
  if (ringsMesh) { G.remove(ringsMesh); ringsMesh.geometry.dispose(); }
  arcs.forEach(a => G.remove(a.line));
  arcs = [];
  if (arcPulseMesh) { G.remove(arcPulseMesh); arcPulseMesh.geometry.dispose(); arcPulseMesh = null; }

  const count = events.length;
  if (!count) return;

  const pGeo = new THREE.CylinderGeometry(0.0042, 0.0018, 1, 8);
  pGeo.translate(0, 0.5, 0); // base at origin, extends along +Y
  const pMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.92 });
  pillarsMesh = new THREE.InstancedMesh(pGeo, pMat, count);

  const hGeo = new THREE.SphereGeometry(0.014, 12, 12);
  const hMat = new THREE.MeshBasicMaterial();
  headsMesh = new THREE.InstancedMesh(hGeo, hMat, count);

  const rGeo = new THREE.RingGeometry(0.017, 0.023, 32);
  const rMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
  ringsMesh = new THREE.InstancedMesh(rGeo, rMat, count);

  beaconMeta = events.map((e, i) => {
    const pos = P(e.lat, e.lon, 1.0);
    const dir = pos.clone().normalize();
    const s = SCORE_FN(e);
    const baseH = 0.025 + ((s - 60) / 40) * 0.055 + (e.est === 2 ? 0.025 : 0);
    const hex = colorHexFor(e);
    tmpCol.setHex(hex);
    pillarsMesh.setColorAt(i, tmpCol);
    headsMesh.setColorAt(i, tmpCol);
    ringsMesh.setColorAt(i, tmpCol);
    const pQuat = new THREE.Quaternion().setFromUnitVectors(upVec, dir);
    const rQuat = new THREE.Quaternion().setFromUnitVectors(zVec, dir);
    return { pos, dir, baseH, hex, pQuat, rQuat };
  });

  pillarsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  headsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  ringsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  G.add(pillarsMesh);
  G.add(headsMesh);
  G.add(ringsMesh);

  // Build animated connection arcs between top trusted hubs
  const top = events.map((e, i) => i).filter(i => SCORE_FN(events[i]) >= 89);
  for (let a = 0; a < top.length && arcs.length < 18; a++) {
    const b = top[(a * 5 + 3) % top.length];
    if (b === top[a]) continue;
    const p1 = P(events[top[a]].lat, events[top[a]].lon, 1.005);
    const p2 = P(events[b].lat, events[b].lon, 1.005);
    const dist = p1.distanceTo(p2);
    if (dist < 0.45) continue;
    const mid = p1.clone().add(p2).normalize().multiplyScalar(1.02 + dist * 0.36);
    const cur = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(cur.getPoints(44)),
      new THREE.LineBasicMaterial({ color: a % 2 ? 0x38bdf8 : 0x5ef2d0, transparent: true, opacity: 0.28 })
    );
    G.add(line);
    arcs.push({ cur, line, o: a * 0.13 });
  }
  if (arcs.length) {
    arcPulseMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.011, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
      arcs.length
    );
    arcPulseMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    G.add(arcPulseMesh);
  }
}

function updateBeacons(t) {
  if (!pillarsMesh || !beaconMeta.length) return;
  for (let i = 0; i < beaconMeta.length; i++) {
    const m = beaconMeta[i];
    const vis = VIS_MASK[i] !== false;
    const isSel = SEL_IDX === i;
    const isHov = HOV_IDX === i;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5 + i * 0.41);

    const hScale = vis
      ? (isSel ? m.baseH * 1.9 : isHov ? m.baseH * 1.55 : m.baseH * (0.9 + pulse * 0.18))
      : m.baseH * 0.25;

    // Pillar
    dummy.position.copy(m.pos);
    dummy.quaternion.copy(m.pQuat);
    dummy.scale.set(isSel ? 1.8 : isHov ? 1.45 : vis ? 1.0 : 0.45, hScale, isSel ? 1.8 : isHov ? 1.45 : vis ? 1.0 : 0.45);
    dummy.updateMatrix();
    pillarsMesh.setMatrixAt(i, dummy.matrix);

    // Beacon head
    dummy.position.copy(m.pos).addScaledVector(m.dir, hScale);
    dummy.quaternion.identity();
    const headS = isSel ? 1.75 : isHov ? 1.45 : vis ? 0.95 : 0.32;
    dummy.scale.setScalar(headS);
    dummy.updateMatrix();
    headsMesh.setMatrixAt(i, dummy.matrix);

    // Ground pulse ring
    const ph = ((t + i * 0.37) % 1.8) / 1.8;
    const ringS = vis ? (isSel ? 1.6 + ph * 3.4 : 1 + ph * 2.4) : 0.001;
    dummy.position.copy(m.pos).addScaledVector(m.dir, 0.004);
    dummy.quaternion.copy(m.rQuat);
    dummy.scale.setScalar(ringS);
    dummy.updateMatrix();
    ringsMesh.setMatrixAt(i, dummy.matrix);
  }
  pillarsMesh.instanceMatrix.needsUpdate = true;
  headsMesh.instanceMatrix.needsUpdate = true;
  ringsMesh.instanceMatrix.needsUpdate = true;

  if (arcPulseMesh) {
    for (let i = 0; i < arcs.length; i++) {
      const a = arcs[i];
      dummy.position.copy(a.cur.getPoint((t * 0.14 + a.o) % 1));
      dummy.quaternion.identity();
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      arcPulseMesh.setMatrixAt(i, dummy.matrix);
    }
    arcPulseMesh.instanceMatrix.needsUpdate = true;
  }
}

/* ---------- 7. Camera Control, Auto-Orbit & Flyover Tour ---------- */
const tg = { x: 0.28, y: -1.18 };
let autoOrbit = !RM;
let tourActive = false;
let tourTimer = 0;
let tourCursor = 0;

/* ---------- 8. Lazy-Loaded 3D Tilted Map (#m) ---------- */
const mc = $("#m");
const mx = mc.getContext("2d");
const TILTS = [0, 0.62, 1.02];
const Mp = { on: false, lon: 78, lat: 20, z: 3, tlon: 78, tlat: 20, tz: 3, tilt: 0.62, tt: 0.62, tc: 1 };
const mu = lo => (lo + 180) / 360;
const mvv = la => (1 - Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, la)) * D / 2)) / Math.PI) / 2;

let mapLoaded = false, mapLoading = false, mapDirty = true, CT = [], CN = [];
async function ensureMapData() {
  if (mapLoaded || mapLoading) return;
  mapLoading = true;
  try {
    const res = await fetch("mapdata.json");
    if (!res.ok) throw new Error("mapdata fetch failed");
    const MD = await res.json();
    CT = (MD.cities || []).map(c => [c[0], mu(c[2]), mvv(c[1]), c[3]]);
    CN = (MD.countries || []).map(c => ({
      n: c.n,
      h: [...c.n].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 3,
      l: c.l && [mu(c.l[0]), mvv(c.l[1])],
      b: [mu(c.b[0]), mvv(c.b[3]), mu(c.b[2]), mvv(c.b[1])],
      r: c.r.map(r => {
        const f = new Float32Array(r.length);
        for (let i = 0; i < r.length; i += 2) { f[i] = mu(r[i]); f[i + 1] = mvv(r[i + 1]); }
        return f;
      })
    }));
    mapLoaded = true;
    mapDirty = true;
  } catch (e) {
    console.warn("Map data error:", e);
  } finally {
    mapLoading = false;
  }
}

const css = e => "#" + colorHexFor(e).toString(16).padStart(6, "0");
let hits = [], md = null, mm = 0, mapHoverIdx = null;

function msize() {
  const d = Math.min(devicePixelRatio, 1.75);
  mc.width = innerWidth * d;
  mc.height = innerHeight * d;
  mx.setTransform(d, 0, 0, d, 0, 0);
  mapDirty = true;
}
function setCenter(u, v) {
  u = ((u % 1) + 1) % 1;
  v = Math.max(0.03, Math.min(0.97, v));
  Mp.lon = Mp.tlon = u * 360 - 180;
  Mp.lat = Mp.tlat = Math.atan(Math.sinh(Math.PI * (1 - 2 * v))) / D;
  mapDirty = true;
}
function openMap() {
  ensureMapData();
  if (Mp.on) return;
  let lat = Math.max(-70, Math.min(70, G.rotation.x / D));
  let lon = ((((G.rotation.y + Math.PI / 2) / D - 180) % 360) + 540) % 360 - 180;
  if (SEL_IDX !== null && EV_LIST[SEL_IDX]) {
    lat = EV_LIST[SEL_IDX].lat;
    lon = EV_LIST[SEL_IDX].lon;
  }
  Object.assign(Mp, { on: true, lon, lat, tlon: lon, tlat: lat, z: 2.8, tz: SEL_IDX !== null ? 7.5 : 4.2 });
  mapDirty = true;
  mc.classList.add("on");
}
function closeMap() {
  if (!Mp.on) return;
  Mp.on = false;
  mc.classList.remove("on");
  tg.x = G.rotation.x = Mp.lat * D;
  tg.y = G.rotation.y = (Mp.lon + 180) * D - Math.PI / 2;
  zt = SEL_IDX !== null ? zBase() * 0.78 : zBase();
}
function zoomBy(d) {
  if (Mp.on) {
    Mp.tz = Math.max(2.6, Math.min(15, Mp.tz + d * 1.2));
    if (d < 0 && Mp.tz <= 2.8) closeMap();
  } else if (d > 0) {
    if (!wide() || zt <= 2.65) openMap();
    else zt -= 0.55;
  } else {
    zt = Math.min(zBase() * 1.42, zt + 0.55);
  }
}

mc.addEventListener("wheel", e => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 0.5 : -0.5); }, { passive: false });
mc.addEventListener("pointerdown", e => { md = [e.clientX, e.clientY]; mm = 0; mc.setPointerCapture(e.pointerId); });
mc.addEventListener("pointermove", e => {
  if (md) {
    const dx = e.clientX - md[0], dy = e.clientY - md[1];
    mm += Math.abs(dx) + Math.abs(dy);
    md = [e.clientX, e.clientY];
    const S = 256 * 2 ** Mp.z;
    setCenter(mu(Mp.lon) - dx / S, mvv(Mp.lat) - dy / (S * Math.max(0.35, Math.cos(Mp.tilt))));
  } else if (Mp.on) {
    let b = null, bd = 24;
    for (const h of hits) {
      const d = Math.hypot(h[0] - e.clientX, h[1] - e.clientY);
      if (d < bd) { bd = d; b = h[2]; }
    }
    if (b !== mapHoverIdx) mapDirty = true;
    mapHoverIdx = b;
    mc.style.cursor = b !== null ? "pointer" : "grab";
    ON_HOVER(b, e.clientX, e.clientY);
  }
});
mc.addEventListener("pointerup", e => {
  if (md && mm < 5) {
    let b = null, bd = 24;
    for (const h of hits) {
      const d = Math.hypot(h[0] - e.clientX, h[1] - e.clientY);
      if (d < bd) { bd = d; b = h[2]; }
    }
    if (b !== null) ON_CHOOSE(b);
  }
  md = null;
});

function mapTick(t) {
  if (!Mp.on) return;
  const moving = Math.abs(Mp.tlon - Mp.lon) > 1e-4 || Math.abs(Mp.tlat - Mp.lat) > 1e-4 || Math.abs(Mp.tz - Mp.z) > 1e-4 || Math.abs(Mp.tt - Mp.tilt) > 1e-4;
  if (!moving && !mapDirty && !scanRing.visible) return;
  mapDirty = false;
  Mp.lon += (Mp.tlon - Mp.lon) * 0.09;
  Mp.lat += (Mp.tlat - Mp.lat) * 0.09;
  Mp.z += (Mp.tz - Mp.z) * 0.09;
  Mp.tilt += (Mp.tt - Mp.tilt) * 0.1;

  const W = innerWidth, H = innerHeight, S = 256 * 2 ** Mp.z;
  const sT = Math.sin(Mp.tilt), cT = Math.cos(Mp.tilt), F = 1100;
  const OX = wide() ? (W + 410) / 2 : W / 2;
  const OY = wide() ? H * 0.65 : H * 0.36;
  const cu = mu(Mp.lon), cv = mvv(Mp.lat);
  const pr = (u, v, h = 0) => {
    const dx = (u - cu) * S, dy = (v - cv) * S, k = F / Math.max(150, F - dy * sT);
    return [OX + dx * k, OY + dy * cT * k - h * sT * k, k];
  };

  const g = mx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#05070e");
  g.addColorStop(1, "#121a3a");
  mx.fillStyle = g;
  mx.fillRect(0, 0, W, H);

  if (!mapLoaded) {
    mx.fillStyle = "#94a3b8";
    mx.font = "500 14px 'Instrument Sans',system-ui,sans-serif";
    mx.textAlign = "center";
    mx.fillText("Loading high-detail 3D vector map…", OX, H * 0.5);
    return;
  }

  const st = Mp.z < 4 ? 3 : Mp.z < 6 ? 2 : 1;
  const hx = W * 1.4 / S, up = H * 3.2 / S, dn = H * 1.1 / S;
  const vis = CN.filter(c => c.b[2] > cu - hx && c.b[0] < cu + hx && c.b[3] > cv - up && c.b[1] < cv + dn);

  const trace = (off, md2) => {
    mx.beginPath();
    for (const c of vis) {
      if (md2 !== undefined && c.h !== md2) continue;
      for (const r of c.r) {
        let m = 0;
        for (let i = 0; i < r.length; i += 2 * st) {
          const dx = (r[i] - cu) * S, dy = (r[i + 1] - cv) * S, k = F / Math.max(150, F - dy * sT);
          const x = OX + dx * k, y = OY + dy * cT * k + off * sT * k;
          m ? mx.lineTo(x, y) : mx.moveTo(x, y);
          m = 1;
        }
        mx.closePath();
      }
    }
  };
  trace(14); mx.fillStyle = "#080d24"; mx.fill();
  ["#19274d", "#1e305e", "#152142"].forEach((c, m) => { trace(0, m); mx.fillStyle = c; mx.fill(); });
  trace(0); mx.strokeStyle = "rgba(56,189,248,0.42)"; mx.lineWidth = 1; mx.stroke();

  const f = mx.createLinearGradient(0, 0, 0, OY);
  f.addColorStop(0, "rgba(5,7,14,1)");
  f.addColorStop(1, "rgba(5,7,14,0)");
  mx.globalAlpha = Math.min(1, Mp.tilt * 2);
  mx.fillStyle = f;
  mx.fillRect(0, 0, W, OY);
  mx.globalAlpha = 1;

  mx.textAlign = "center";
  const taken = [];
  const free = (x, y, w) => {
    for (const o of taken) if (Math.abs(o[0] - x) < (o[2] + w) / 2 && Math.abs(o[1] - y) < 15) return false;
    taken.push([x, y, w]);
    return true;
  };
  mx.font = "600 12px 'Instrument Sans',system-ui,sans-serif";
  if (Mp.z < 6) {
    mx.fillStyle = "rgba(186,214,255,0.48)";
    for (const c of vis) {
      if (!c.l) continue;
      const p = pr(c.l[0], c.l[1]);
      if (p[1] < 70 || p[2] < 0.3 || (c.b[2] - c.b[0]) * S * p[2] < 60) continue;
      mx.fillText(c.n, p[0], p[1]);
    }
  }
  const mp = 3e6 * 0.5 ** (Mp.z - 3);
  mx.font = "500 12px 'Instrument Sans',system-ui,sans-serif";
  for (const c of CT) {
    if (c[3] < mp) continue;
    const p = pr(c[1], c[2]);
    if (p[0] < -50 || p[0] > W + 50 || p[1] < 70 || p[1] > H + 20) continue;
    mx.fillStyle = "rgba(255,255,255,0.68)";
    mx.beginPath(); mx.arc(p[0], p[1], 2.1 * Math.min(p[2], 1.3), 0, 7); mx.fill();
    if (free(p[0], p[1] - 9, mx.measureText(c[0]).width)) {
      mx.fillStyle = "rgba(226,238,255,0.85)";
      mx.fillText(c[0], p[0], p[1] - 7);
    }
  }

  hits = [];
  const ev = EV_LIST.map((e, i) => [i, pr(mu(e.lon), mvv(e.lat))]).sort((a, b) => a[1][1] - b[1][1]);
  for (const [i, p] of ev) {
    const e = EV_LIST[i], s = SEL_IDX === i, hov = mapHoverIdx === i, visFlag = VIS_MASK[i] !== false;
    const c = css(e), x = p[0], y = p[1], k = Math.min(p[2], 1.6);
    const h = (s ? 54 : hov ? 42 : visFlag ? 32 : 16) * sT * k;
    if (y < 60 || x < -40 || x > W + 40) continue;

    mx.globalAlpha = visFlag ? 1 : 0.25;
    if (s && scanRing.visible) {
      const ph = (t % 1.1) / 1.1;
      mx.strokeStyle = c;
      mx.globalAlpha = 1 - ph;
      mx.lineWidth = 2;
      mx.beginPath();
      mx.ellipse(x, y, (10 + ph * 90) * k, (10 + ph * 90) * k * cT, 0, 0, 7);
      mx.stroke();
      mx.globalAlpha = 1;
    }
    mx.fillStyle = c;
    mx.globalAlpha = visFlag ? 0.32 : 0.12;
    mx.beginPath(); mx.ellipse(x, y, (s ? 18 : 11) * k, (s ? 18 : 11) * k * cT, 0, 0, 7); mx.fill();
    mx.globalAlpha = visFlag ? 1 : 0.28;
    mx.strokeStyle = c; mx.lineWidth = 2.2;
    mx.beginPath(); mx.moveTo(x, y); mx.lineTo(x, y - h); mx.stroke();
    mx.fillStyle = c;
    mx.beginPath(); mx.arc(x, y - h, (s ? 9.5 : hov ? 8 : 6) * k, 0, 7); mx.fill();
    mx.strokeStyle = "#04060d"; mx.lineWidth = 1.5; mx.stroke();
    hits.push([x, y - h, i]);
    if (s || hov || (Mp.z >= 5 && visFlag)) {
      mx.fillStyle = "#fff";
      mx.font = "600 12px 'Instrument Sans',system-ui,sans-serif";
      mx.fillText(e.n, x, y - h - 13 * k);
    }
    mx.globalAlpha = 1;
  }
}

/* ---------- 9. Resize & Pointer Interaction on 3D Globe ---------- */
function size() {
  msize();
  ren.setPixelRatio(targetDpr());
  ren.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  G.position.set(wide() ? 0.56 : 0, wide() ? 0 : 0.34, 0);
  atmInner.position.copy(G.position);
  atmOuter.position.copy(G.position);
  orbitGroup.position.copy(G.position);
  zt = SEL_IDX === null ? zBase() : zBase() * 0.78;
}
addEventListener("resize", size);
size();

let drag = null, moved = 0, vel = { x: 0, y: 0 };
const rc = new THREE.Raycaster(), mv = new THREE.Vector2();

function raycastBeacon(clientX, clientY) {
  if (!headsMesh) return null;
  mv.set((clientX / innerWidth) * 2 - 1, -(clientY / innerHeight) * 2 + 1);
  rc.setFromCamera(mv, cam);
  const hitsHeads = rc.intersectObject(headsMesh, false);
  if (hitsHeads.length && hitsHeads[0].instanceId !== undefined) return hitsHeads[0].instanceId;
  const hitsPillars = rc.intersectObject(pillarsMesh, false);
  if (hitsPillars.length && hitsPillars[0].instanceId !== undefined) return hitsPillars[0].instanceId;
  return null;
}

cv.addEventListener("pointerdown", e => {
  drag = { x: e.clientX, y: e.clientY };
  moved = 0;
  vel.x = 0; vel.y = 0;
  cv.setPointerCapture(e.pointerId);
  cv.style.cursor = "grabbing";
});
cv.addEventListener("pointermove", e => {
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    moved += Math.abs(dx) + Math.abs(dy);
    const vy = dx * 0.0058, vx = dy * 0.0058;
    tg.y += vy;
    tg.x = Math.max(-1.2, Math.min(1.2, tg.x + vx));
    vel.y = vy * 0.85;
    vel.x = vx * 0.85;
    drag = { x: e.clientX, y: e.clientY };
    // Subtle star parallax
    stars.rotation.y = tg.y * 0.04;
    stars.rotation.x = tg.x * 0.04;
  } else if (!Mp.on) {
    const id = raycastBeacon(e.clientX, e.clientY);
    if (id !== HOV_IDX) HOV_IDX = id;
    cv.style.cursor = id !== null ? "pointer" : "grab";
    ON_HOVER(id, e.clientX, e.clientY);
  }
});
cv.addEventListener("pointerleave", () => { HOV_IDX = null; ON_HOVER(null, 0, 0); });
cv.addEventListener("pointerup", e => {
  cv.style.cursor = HOV_IDX !== null ? "pointer" : "grab";
  if (drag && moved < 5) {
    const id = raycastBeacon(e.clientX, e.clientY);
    if (id !== null) ON_CHOOSE(id);
  }
  drag = null;
});
cv.addEventListener("wheel", e => {
  e.preventDefault();
  if (e.deltaY < 0 && zt <= 2.15) { openMap(); return; }
  zt = Math.max(2.05, Math.min(zBase() * 1.42, zt + e.deltaY * 0.002));
}, { passive: false });

/* ---------- 10. Main Render Loop & Telemetry ---------- */
const t0 = performance.now();
let lastFrame = t0, fps = 60, frameCount = 0, fpsWindow = t0, pageHidden = false;
document.addEventListener("visibilitychange", () => { pageHidden = document.hidden; });

// Idle prefetch of mapdata.json 2.5s after boot so map opens instantaneously
setTimeout(() => { if (!mapLoaded && !mapLoading) ensureMapData(); }, 2500);

(function loop() {
  requestAnimationFrame(loop);
  if (pageHidden) return;
  const now = performance.now();
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
  const t = (now - t0) / 1000;
  frameCount++;
  if (now - fpsWindow >= 500) {
    fps = Math.min(144, Math.round((frameCount * 1000) / (now - fpsWindow)));
    frameCount = 0;
    fpsWindow = now;
  }

  // Flyover tour stepping
  if (tourActive && EV_LIST.length && now - tourTimer > 4200) {
    tourTimer = now;
    const trusted = EV_LIST.map((e, i) => [e, i]).filter(([e]) => SCORE_FN(e) >= 88);
    if (trusted.length) {
      tourCursor = (tourCursor + 1) % trusted.length;
      const idx = trusted[tourCursor][1];
      ON_CHOOSE(idx, true);
    }
  }

  if (!drag) {
    tg.y += vel.y;
    tg.x = Math.max(-1.2, Math.min(1.2, tg.x + vel.x));
    const friction = Math.exp(-5.2 * dt);
    vel.x *= friction;
    vel.y *= friction;
    if (SEL_IDX === null && autoOrbit && !RM) tg.y += 0.11 * dt;
  }
  const damp = 1 - Math.exp(-4.6 * dt);
  G.rotation.y += Math.atan2(Math.sin(tg.y - G.rotation.y), Math.cos(tg.y - G.rotation.y)) * damp;
  G.rotation.x += (tg.x - G.rotation.x) * damp;
  cam.position.z += (zt - cam.position.z) * damp;

  if (!Mp.on) {
    earthMat.uniforms.uTime.value = t;
    landMat.uniforms.uTime.value = t;
    starMat.uniforms.uTime.value = t;

    // Spin orbital rings & satellite nodes
    const a1 = t * 0.35;
    orb1.sat.position.set(Math.cos(a1) * orb1.radius, 0, Math.sin(a1) * orb1.radius);
    const a2 = -t * 0.24 + 1.4;
    orb2.sat.position.set(Math.cos(a2) * orb2.radius, 0, Math.sin(a2) * orb2.radius);

    updateBeacons(t);

    if (scanRing.visible) {
      const ph = (t % 1.1) / 1.1;
      scanRing.scale.setScalar(1 + ph * 9);
      scanRing.material.opacity = 0.9 * (1 - ph);
    }
    if (reticleGroup.visible) {
      retOuter.rotation.z = t * 1.4;
      retInner.rotation.z = -t * 2.1;
    }
    ren.render(scn, cam);
  } else {
    mapTick(t);
  }
  lastFrame = now;
})();

/* ---------- 11. Public Bridge API ---------- */
window.Eventra3D = {
  setEvents: rebuildBeacons,
  setVisibleMask: mask => { VIS_MASK = mask; mapDirty = true; },
  select: (i) => {
    SEL_IDX = i;
    mapDirty = true;
    if (i === null) {
      scanRing.visible = false;
      reticleGroup.visible = false;
      clearConstellation();
      zt = zBase();
      return;
    }
    const e = EV_LIST[i];
    if (!e) return;
    const p = P(e.lat, e.lon, 1.0);
    tg.y = Math.atan2(p.x, p.z);
    tg.x = e.lat * D;
    zt = zBase() * 0.78;
    if (Mp.on) { Mp.tlon = e.lon; Mp.tlat = e.lat; Mp.tz = Math.max(Mp.tz, 7.5); }
    const q = new THREE.Quaternion().setFromUnitVectors(zVec, p.clone().normalize());
    scanRing.position.copy(p.clone().multiplyScalar(1.006));
    scanRing.quaternion.copy(q);
    scanRing.visible = false;
    reticleGroup.position.copy(p.clone().multiplyScalar(1.009));
    reticleGroup.quaternion.copy(q);
    reticleGroup.visible = true;
    buildConstellation(i);
  },
  flyToRegion: (lat, lon, zMul = 0.95) => {
    SEL_IDX = null;
    scanRing.visible = false;
    reticleGroup.visible = false;
    clearConstellation();
    const p = P(lat, lon, 1.0);
    tg.y = Math.atan2(p.x, p.z);
    tg.x = lat * D;
    zt = zBase() * zMul;
    if (Mp.on) { Mp.tlon = lon; Mp.tlat = lat; Mp.tz = 3.8; }
  },
  setScanning: v => { scanRing.visible = !!v; },
  openMap,
  closeMap,
  zoomBy,
  cycleTilt: () => { Mp.tc = (Mp.tc + 1) % 3; Mp.tt = TILTS[Mp.tc]; return Mp.tc; },
  setLightTheme: isLight => { earthMat.uniforms.uLightTheme.value = isLight ? 1.0 : 0.0; },
  toggleOrbit: () => { autoOrbit = !autoOrbit; return autoOrbit; },
  toggleTour: () => {
    tourActive = !tourActive;
    if (tourActive) tourTimer = 0;
    return tourActive;
  },
  stopTour: () => { tourActive = false; },
  resetCamera: () => { cam.position.z = zBase() * 2.2; },
  onChoose: fn => { ON_CHOOSE = fn; },
  onHover: fn => { ON_HOVER = fn; },
  getTelemetry: () => ({
    fps,
    drawCalls: ren.info.render.calls,
    mode: Mp.on ? "3D Map" : "3D Globe",
    visibleCount: VIS_MASK.filter(Boolean).length,
    totalCount: EV_LIST.length,
    autoOrbit,
    tourActive
  })
};
})();
