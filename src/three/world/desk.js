import * as THREE from 'three';
import { config } from '../config';
import { profile } from '../../data/content';

const UP = new THREE.Vector3(0, 1, 0);
const CYAN = new THREE.Color(0x3ef0ff);
const PINK = new THREE.Color(0xff3ecf);

function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

function limb(a, b, radius, mat) {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, A.distanceTo(B), 6, 14), mat);
  mesh.userData.size = A.distanceTo(B) + radius * 2;
  mesh.userData.radius = radius;
  setLimb(mesh, A, B);
  return mesh;
}

// Re-aims an existing limb between two points (animated arms).
const _dir = new THREE.Vector3();
function setLimb(mesh, A, B) {
  _dir.subVectors(B, A);
  const length = _dir.length();
  mesh.position.copy(A).add(B).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, _dir.normalize());
  mesh.scale.set(1, (length + mesh.userData.radius * 2) / mesh.userData.size, 1);
}

function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const redraw = () => { draw(ctx, width, height); texture.needsUpdate = true; };
  redraw();
  // Redraw once web fonts load so canvas text uses them.
  document.fonts?.ready.then(redraw);
  return texture;
}

function drawSteam(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

const drawLabel = (text, color) => (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(8,12,30,.85)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 34px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 2);
};

function drawCover(ctx, w, h) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#141a40');
  bg.addColorStop(1, '#060816');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.8, h * 0.15, 0, w * 0.8, h * 0.15, w * 0.8);
  glow.addColorStop(0, 'rgba(138,107,255,.45)');
  glow.addColorStop(1, 'rgba(138,107,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(62,240,255,.07)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 26) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y < h; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

  const frame = ctx.createLinearGradient(0, 0, w, h);
  frame.addColorStop(0, '#3ef0ff');
  frame.addColorStop(0.5, '#8a6bff');
  frame.addColorStop(1, '#ff3ecf');
  ctx.strokeStyle = frame;
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, w - 56, h - 56);

  ctx.fillStyle = '#8592b6';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('◢ PORTFOLIO.SYS', 60, 82);
  ctx.fillStyle = '#b4ff39';
  ctx.textAlign = 'right';
  ctx.fillText('● ONLINE', w - 60, 82);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#ff3ecf';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('// hello, world — I’m', 60, h * 0.5 - 70);

  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(62,240,255,.6)';
  ctx.shadowBlur = 24;
  ctx.font = '700 76px "Space Grotesk", sans-serif';
  profile.name.split(' ').slice(0, 2).forEach((word, i) => ctx.fillText(word, 58, h * 0.5 + 10 + i * 76));
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#3ef0ff';
  ctx.font = '500 24px "JetBrains Mono", monospace';
  profile.role.split(' / ').forEach((line, i) => ctx.fillText(`${i ? '  ' : '> '}${line}`, 60, h * 0.5 + 150 + i * 34));

  ctx.fillStyle = 'rgba(230,241,255,.55)';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText('CLICK TO OPEN ⟶', 60, h - 70);
}

function drawCode(ctx, w, h) {
  ctx.fillStyle = '#050816';
  ctx.fillRect(0, 0, w, h);
  const colors = ['#3ef0ff', '#ff3ecf', '#b4ff39', '#8a6bff', '#8592b6', '#e6f1ff'];
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let indent = 0;
  for (let y = 24; y < h - 10; y += 20) {
    if (rand() < 0.25) indent = Math.max(0, Math.min(4, indent + (rand() < 0.5 ? 1 : -1)));
    let x = 24 + indent * 26;
    const words = 1 + Math.floor(rand() * 5);
    for (let i = 0; i < words && x < w - 40; i++) {
      const len = 20 + rand() * 70;
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.globalAlpha = 0.85;
      ctx.fillRect(x, y, len, 8);
      x += len + 10;
    }
  }
  ctx.globalAlpha = 1;
}

export function createDesk() {
  const S = config.desk.scale;
  const root = new THREE.Group();
  root.scale.setScalar(S);

  const mat = {
    desk: new THREE.MeshStandardMaterial({ color: 0x0e1430, metalness: 0.6, roughness: 0.28 }),
    leg: new THREE.MeshStandardMaterial({ color: 0x0b0f22, metalness: 0.7, roughness: 0.35 }),
    cyan: new THREE.MeshBasicMaterial({ color: 0x3ef0ff }),
    magenta: new THREE.MeshBasicMaterial({ color: 0xff3ecf }),
    chair: new THREE.MeshStandardMaterial({ color: 0x1a1f3a, metalness: 0.3, roughness: 0.6 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xc8957a, roughness: 0.7 }),
    shirt: new THREE.MeshStandardMaterial({ color: 0x1b1e2b, roughness: 0.75 }),
    shorts: new THREE.MeshStandardMaterial({ color: 0x2d3a63, roughness: 0.45 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x0c0c14, roughness: 0.9 }),
    shoe: new THREE.MeshStandardMaterial({ color: 0xe6f1ff, roughness: 0.5 }),
    eyeWhite: new THREE.MeshStandardMaterial({ color: 0xf4f6ff, roughness: 0.3, emissive: 0x222633 }),
    pupil: new THREE.MeshStandardMaterial({ color: 0x0a0a10, roughness: 0.2 }),
    lips: new THREE.MeshStandardMaterial({ color: 0x8a5547, roughness: 0.7 }),
    coffee: new THREE.MeshStandardMaterial({ color: 0x2a140a, roughness: 0.15, metalness: 0.2 }),
    phones: new THREE.MeshStandardMaterial({ color: 0x14182e, metalness: 0.6, roughness: 0.3 }),
    monitor: new THREE.MeshStandardMaterial({ color: 0x2b3358, metalness: 0.6, roughness: 0.35, emissive: 0x0e1430 }),
    keys: new THREE.MeshStandardMaterial({ color: 0x0d1020, metalness: 0.4, roughness: 0.5 }),
    macbook: new THREE.MeshStandardMaterial({ color: 0xb9c0cf, metalness: 0.9, roughness: 0.25 }),
    setupGlow: new THREE.MeshBasicMaterial({ color: 0x3ef0ff }),
    mug: new THREE.MeshStandardMaterial({ color: 0x0b0b0f, roughness: 0.25, metalness: 0.2 }),
    beam: new THREE.MeshBasicMaterial({
      color: 0x3ef0ff, transparent: true, opacity: 0.08,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    }),
  };
  const textures = [];

  // Desk
  const desk = new THREE.Group();
  desk.add(
    box(1.8, 0.05, 0.9, mat.desk, 0, 0.75, 0),
    box(0.05, 0.75, 0.8, mat.leg, -0.85, 0.375, 0),
    box(0.05, 0.75, 0.8, mat.leg, 0.85, 0.375, 0),
    box(1.8, 0.012, 0.012, mat.cyan, 0, 0.75, 0.452),          // neon front edge
    box(0.012, 0.7, 0.012, mat.magenta, -0.822, 0.37, 0.4),     // neon leg strips
    box(0.012, 0.7, 0.012, mat.magenta, 0.822, 0.37, 0.4),
  );
  root.add(desk);

  // Chair
  const chair = new THREE.Group();
  chair.add(
    box(0.5, 0.06, 0.48, mat.chair, 0, 0.45, -0.68),
    box(0.48, 0.58, 0.05, mat.chair, 0, 0.8, -0.94),
    limb([0, 0.08, -0.68], [0, 0.42, -0.68], 0.025, mat.leg),
    new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 24), mat.leg),
  );
  chair.children[1].rotation.x = -0.12;
  chair.children[3].position.set(0, 0.05, -0.68);
  root.add(chair);

  // Person (faces +z, toward the camera)
  const person = new THREE.Group();
  const head = new THREE.Group();
  head.position.set(0, 1.25, -0.58);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 18), mat.skin);
  skull.scale.set(1, 1.12, 1);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.117, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mat.hair);
  hair.position.set(0, 0.025, -0.012);
  hair.rotation.x = -0.35;
  const face = new THREE.Group();
  const lids = new THREE.Group();    // scaled flat to blink
  const pupils = new THREE.Group();
  const whiteGeo = new THREE.SphereGeometry(0.02, 16, 12);
  const pupilGeo = new THREE.SphereGeometry(0.0075, 12, 10);
  for (const side of [-1, 1]) {
    const white = new THREE.Mesh(whiteGeo, mat.eyeWhite);
    white.scale.set(1, 0.72, 0.35);
    white.position.set(side * 0.04, 0.02, 0.103);
    const pupil = new THREE.Mesh(pupilGeo, mat.pupil);
    pupil.scale.set(1, 1, 0.4);
    pupil.position.set(side * 0.04, 0.02, 0.1095);
    lids.add(white);
    pupils.add(pupil);
    const brow = box(0.036, 0.007, 0.008, mat.hair, side * 0.041, 0.05, 0.105);
    brow.rotation.z = side * 0.18;
    face.add(brow);
  }
  lids.add(pupils);
  face.add(lids, box(0.03, 0.005, 0.006, mat.lips, 0, -0.047, 0.103));
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.012, 8, 24, Math.PI), mat.phones);
  const cupGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.04, 20);
  const cupL = new THREE.Mesh(cupGeo, mat.phones);
  const cupR = new THREE.Mesh(cupGeo, mat.phones);
  cupL.rotation.z = cupR.rotation.z = Math.PI / 2;
  cupL.position.set(-0.122, -0.005, 0);
  cupR.position.set(0.122, -0.005, 0);
  const ringL = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 6, 20), mat.magenta);
  const ringR = ringL.clone();
  ringL.rotation.y = ringR.rotation.y = Math.PI / 2;
  ringL.position.set(-0.143, -0.005, 0);
  ringR.position.set(0.143, -0.005, 0);
  head.add(skull, hair, face, band, cupL, cupR, ringL, ringR);

  const handGeo = new THREE.SphereGeometry(0.042, 14, 10);
  const handL = new THREE.Mesh(handGeo, mat.skin);
  const handR = new THREE.Mesh(handGeo, mat.skin);
  handL.scale.set(1, 0.6, 1.3);
  handR.scale.set(1, 0.6, 1.3);
  handL.position.set(-0.11, 0.8, -0.2);
  handR.position.set(0.11, 0.8, -0.2);
  const shoulderL = new THREE.Vector3(-0.21, 1.02, -0.63);
  const shoulderR = new THREE.Vector3(0.21, 1.02, -0.63);
  const upperL = limb([-0.21, 1.02, -0.63], [-0.26, 0.86, -0.42], 0.052, mat.skin);
  const upperR = limb([0.21, 1.02, -0.63], [0.26, 0.86, -0.42], 0.052, mat.skin);
  const foreL = limb([-0.26, 0.86, -0.42], [-0.12, 0.81, -0.22], 0.044, mat.skin);
  const foreR = limb([0.26, 0.86, -0.42], [0.12, 0.81, -0.22], 0.044, mat.skin);

  person.add(
    head,
    limb([0, 1.08, -0.62], [0, 1.16, -0.6], 0.045, mat.skin),            // neck
    limb([0, 0.66, -0.7], [0, 1.0, -0.63], 0.16, mat.shirt),              // torso
    limb([-0.13, 1.04, -0.63], [0.13, 1.04, -0.63], 0.05, mat.shirt),     // shirt straps
    limb([-0.21, 1.03, -0.63], [-0.17, 1.04, -0.63], 0.062, mat.skin),    // bare shoulders
    limb([0.21, 1.03, -0.63], [0.17, 1.04, -0.63], 0.062, mat.skin),
    box(0.34, 0.14, 0.3, mat.shorts, 0, 0.55, -0.66),                     // hips
    upperL, upperR, foreL, foreR, handL, handR,
    limb([-0.09, 0.55, -0.64], [-0.1, 0.55, -0.34], 0.078, mat.shorts),   // shorts down to the knee
    limb([0.09, 0.55, -0.64], [0.1, 0.55, -0.34], 0.078, mat.shorts),
    box(0.012, 0.03, 0.26, mat.cyan, -0.178, 0.55, -0.5),                 // neon side stripe on the shorts
    box(0.012, 0.03, 0.26, mat.cyan, 0.178, 0.55, -0.5),
    limb([-0.1, 0.55, -0.34], [-0.1, 0.55, -0.27], 0.06, mat.skin),       // knees
    limb([0.1, 0.55, -0.34], [0.1, 0.55, -0.27], 0.06, mat.skin),
    limb([-0.1, 0.55, -0.27], [-0.1, 0.1, -0.24], 0.05, mat.skin),        // bare shins
    limb([0.1, 0.55, -0.27], [0.1, 0.1, -0.24], 0.05, mat.skin),
    box(0.09, 0.07, 0.2, mat.shoe, -0.1, 0.035, -0.19),
    box(0.09, 0.07, 0.2, mat.shoe, 0.1, 0.035, -0.19),
  );
  root.add(person);

  // Workstation: keyboard, mouse, two monitors facing the person
  const codeTex = canvasTexture(512, 340, drawCode);
  textures.push(codeTex);
  const setup = new THREE.Group();
  const workstation = new THREE.Group();   // clickable: opens the setup panel
  setup.add(workstation);
  const keyboard = new THREE.Group();
  keyboard.add(
    box(0.34, 0.016, 0.11, mat.keys, 0, 0.783, -0.2),
    box(0.34, 0.004, 0.004, mat.magenta, 0, 0.776, -0.145),  // underglow
  );
  setup.add(
    keyboard,
    box(0.05, 0.02, 0.08, mat.keys, 0.25, 0.785, -0.2),      // mouse
    box(0.008, 0.004, 0.02, mat.cyan, 0.25, 0.796, -0.215),
  );
  for (const side of [-1, 1]) {
    const monitor = new THREE.Group();
    monitor.position.set(side * 0.3, 0.775, 0.0);
    monitor.rotation.y = side * 0.45;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.335, 0.2), new THREE.MeshBasicMaterial({ map: codeTex }));
    screen.position.set(0, 0.2, -0.0115);
    screen.rotation.y = Math.PI;
    monitor.add(
      box(0.13, 0.01, 0.1, mat.monitor, 0, 0.005, 0.02),     // stand base
      box(0.025, 0.1, 0.025, mat.monitor, 0, 0.055, 0.03),   // stand neck
      box(0.36, 0.22, 0.02, mat.monitor, 0, 0.2, 0),         // panel
      box(0.36, 0.006, 0.004, mat.setupGlow, 0, 0.307, 0.012),
      box(0.36, 0.006, 0.004, mat.setupGlow, 0, 0.093, 0.012),
      box(0.006, 0.22, 0.004, mat.setupGlow, -0.177, 0.2, 0.012),
      box(0.006, 0.22, 0.004, mat.setupGlow, 0.177, 0.2, 0.012),
      box(0.12, 0.012, 0.004, mat.setupGlow, 0, 0.2, 0.012),   // logo bar in the middle
      screen,
    );
    workstation.add(monitor);
  }

  // MacBook Air
  const macbook = new THREE.Group();
  macbook.position.set(0.62, 0.775, -0.3);
  macbook.rotation.y = -0.6;
  const MAC_HOME_ROT = -0.6;
  const macHome = macbook.position.clone();
  const macFront = new THREE.Vector3(0, 0.775, -0.25);
  macbook.add(box(0.3, 0.008, 0.21, mat.macbook, 0, 0.004, 0));
  const macLid = new THREE.Group();
  macLid.position.set(0, 0.008, 0.105);
  macLid.rotation.x = 0.3;
  const macScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.17), new THREE.MeshBasicMaterial({ map: codeTex }));
  macScreen.position.set(0, 0.1, -0.0045);
  macScreen.rotation.y = Math.PI;
  const macLogo = new THREE.Mesh(new THREE.CircleGeometry(0.014, 20), mat.setupGlow);
  macLogo.position.set(0, 0.1, 0.0045);
  macLid.add(box(0.3, 0.2, 0.006, mat.macbook, 0, 0.1, 0), macScreen, macLogo);
  macbook.add(macLid);
  workstation.add(macbook);

  const setupLabelTex = canvasTexture(320, 80, drawLabel('🖥 SETUP', '#3ef0ff'));
  textures.push(setupLabelTex);
  const setupLabel = new THREE.Sprite(new THREE.SpriteMaterial({ map: setupLabelTex, transparent: true, opacity: 0, depthWrite: false }));
  setupLabel.scale.set(0.2, 0.05, 1);
  setupLabel.position.set(0, 1.18, 0.02);
  setup.add(setupLabel);
  const screenLight = new THREE.PointLight(0x3ef0ff, 6, 2, 2);
  screenLight.position.set(0, 1.05, -0.2);
  setup.add(screenLight);
  root.add(setup);

  // Holo screen behind the person
  const holo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.55),
    new THREE.MeshBasicMaterial({ map: codeTex, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  );
  holo.position.set(0.55, 1.45, -1.25);
  holo.rotation.y = -0.35;
  root.add(holo);

  // Mug
  const mug = new THREE.Group();
  mug.position.set(-0.12, 0.775, 0.3);
  const MUG_SIZE = 1.5;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.1, 24), mat.mug);
  cup.position.y = 0.05;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 16), mat.mug);
  handle.position.set(0.045, 0.05, 0);
  const mugBand = new THREE.Mesh(new THREE.CylinderGeometry(0.0405, 0.0395, 0.014, 24), mat.magenta);
  mugBand.position.y = 0.07;
  const mugRim = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.0035, 8, 32), mat.magenta);
  mugRim.rotation.x = Math.PI / 2;
  mugRim.position.y = 0.1;
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.037, 24), mat.coffee);
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.092;
  const mugGlow = new THREE.Mesh(
    new THREE.RingGeometry(0.045, 0.075, 40),
    new THREE.MeshBasicMaterial({ color: 0xff3ecf, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  mugGlow.rotation.x = -Math.PI / 2;
  mugGlow.position.y = 0.001;
  // Invisible, larger hit box so the mug is easy to click.
  const mugHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.2, 0.14),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  mugHit.position.set(0.01, 0.07, 0);
  mug.add(cup, handle, mugBand, mugRim, coffee, mugGlow, mugHit);
  mug.scale.setScalar(MUG_SIZE);
  root.add(mug);

  const steamTex = canvasTexture(64, 64, drawSteam);
  textures.push(steamTex);
  const steam = [0, 1, 2].map((i) => {
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({
      map: steamTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false,
    }));
    puff.userData.offset = i / 3;
    mug.add(puff);
    return puff;
  });

  const labelTex = canvasTexture(320, 80, drawLabel('☕ HOBBIES', '#ff3ecf'));
  textures.push(labelTex);
  const mugLabel = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex, transparent: true, opacity: 0, depthWrite: false }));
  mugLabel.scale.set(0.2 / MUG_SIZE, 0.05 / MUG_SIZE, 1);
  mugLabel.position.set(0, 0.22, 0);
  mug.add(mugLabel);

  // Projector (the robot floats above it)
  const projector = new THREE.Group();
  projector.position.set(-0.6, 0.775, 0.1);
  const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 32), mat.leg);
  pBase.position.y = 0.015;
  const pRing = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.006, 8, 32), mat.cyan);
  pRing.rotation.x = Math.PI / 2;
  pRing.position.y = 0.031;
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 32, 1, true), mat.beam);
  beam.rotation.x = Math.PI;
  beam.position.y = 0.19;
  projector.add(pBase, pRing, beam);
  root.add(projector);

  // Book
  const W = 0.26, H = 0.36, T = 0.04;
  const coverTex = canvasTexture(520, 720, drawCover);
  textures.push(coverTex);
  const pagesMat = new THREE.MeshStandardMaterial({ color: 0xc9d3ea, roughness: 0.8, transparent: true });
  const shellMat = new THREE.MeshStandardMaterial({ color: 0x0c1030, metalness: 0.4, roughness: 0.4, transparent: true });
  const coverMat = new THREE.MeshStandardMaterial({
    map: coverTex, emissive: 0xffffff, emissiveMap: coverTex, emissiveIntensity: 0.55, roughness: 0.5, transparent: true,
  });
  const book = new THREE.Group();
  const bookBase = new THREE.Vector3(0.42, 0.775 + T / 2, 0.22);
  book.position.copy(bookBase);
  book.add(new THREE.Mesh(new THREE.BoxGeometry(W, T, H), [pagesMat, shellMat, shellMat, shellMat, pagesMat, pagesMat]));
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(W, H), coverMat);
  cover.rotation.x = -Math.PI / 2;
  cover.position.y = T / 2 + 0.0005;
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x3ef0ff, transparent: true, opacity: 0.4 });
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W * 1.01, T * 1.05, H * 1.01)), edgeMat);
  book.add(cover, edges);
  root.add(book);

  const bookTarget = bookBase.clone().multiplyScalar(S);
  const mugTarget = mug.position.clone().add(new THREE.Vector3(0, 0.06, 0)).multiplyScalar(S);
  const setupTarget = new THREE.Vector3(0, 0.95, 0).multiplyScalar(S);

  const bookMats = [pagesMat, shellMat, coverMat, edgeMat];
  let t = 0;
  let glowLevel = 0.4;
  const GLANCES = [
    { px: -0.006, py: -0.002, yaw: -0.22, pitch: 0.02 },
    { px: 0.006, py: -0.002, yaw: 0.22, pitch: 0.02 },
    { px: 0, py: -0.007, yaw: 0, pitch: 0.28 },
  ];
  let glance = GLANCES[0];
  let nextGlance = 1;
  let nextBlink = 2.5;
  let blinkLeft = 0;
  let headYaw = 0;
  let headPitch = 0;

  // Laptop routine (seconds within each CYCLE): slide keyboard away, fetch MacBook, type, return both.
  const CYCLE = 22;
  const R = { toKb: 9, push: 9.3, reach: 10.2, carry: 11.1, use: 12.5, back: 17.5, toKb2: 18.9, pull: 19.8, home: 20.7, done: 21 };
  const LOOK_MAC = { px: 0.006, py: -0.004, yaw: 0.35, pitch: 0.15 };
  const LOOK_DOWN = { px: 0, py: -0.008, yaw: 0, pitch: 0.32 };
  const LOOK_KB = { px: 0.002, py: -0.008, yaw: 0.08, pitch: 0.3 };
  const KB_PARK = 0.18;
  const ease = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
  const between = (c, a, b) => c >= a && c < b;
  const keyL = new THREE.Vector3(-0.11, 0.8, -0.2);
  const keyR = new THREE.Vector3(0.11, 0.8, -0.2);
  const restL = new THREE.Vector3(-0.13, 0.79, -0.3);
  const macL = new THREE.Vector3(-0.07, 0.792, -0.3);
  const macR = new THREE.Vector3(0.07, 0.792, -0.3);
  const kbGripHome = new THREE.Vector3(0.15, 0.796, -0.24);
  const kbGrip = new THREE.Vector3();
  const grabLocal = new THREE.Vector3();
  const grab = new THREE.Vector3();
  const tmpL = new THREE.Vector3();
  const tmpR = new THREE.Vector3();
  const elbow = new THREE.Vector3();

  function aimArm(shoulder, hand, side, upper, fore, handMesh) {
      elbow.lerpVectors(shoulder, hand, 0.5);
    elbow.x += side * 0.07;
    elbow.y -= 0.05;
    setLimb(upper, shoulder, elbow);
    setLimb(fore, elbow, hand);
    handMesh.position.copy(hand);
  }

  return {
    object: root,
    book,
    bookTarget,
    mug,
    mugTarget,
    workstation,
    setupTarget,
    update(delta, input) {
      t += delta;
      const { progress } = input.intro;
      const hover = input.intro.hover === 'book';
      const panelOpen = input.intro.focus > 0.5 ? input.intro.panel : null;
      const mugHover = input.intro.hover === 'mug' || panelOpen === 'hobbies';
      const setupHover = input.intro.hover === 'setup' || panelOpen === 'setup';
      setupLabel.material.opacity += ((input.intro.hover === 'setup' ? 1 : 0) - setupLabel.material.opacity) * Math.min(1, delta * 10);
      setupLabel.position.y = 1.18 + Math.sin(t * 3 + 1) * 0.006;
      mat.setupGlow.color.lerp(setupHover ? PINK : CYAN, Math.min(1, delta * 8));
      const k = Math.min(1, delta * 10);

      for (const puff of steam) {
        const life = (t * 0.35 + puff.userData.offset) % 1;
        puff.position.set(Math.sin((life + puff.userData.offset) * 6) * 0.015, 0.12 + life * 0.2, 0);
        puff.scale.setScalar(0.04 + life * 0.06);
        puff.material.opacity = Math.sin(life * Math.PI) * (mugHover ? 0.75 : 0.45);
      }
      const mugScale = (mugHover ? 1.12 : 1) * MUG_SIZE;
      mugGlow.material.opacity = (mugHover ? 0.8 : 0.3) + Math.sin(t * 2.5) * 0.15;
      mug.scale.setScalar(mug.scale.x + (mugScale - mug.scale.x) * k);
      mugLabel.material.opacity += ((input.intro.hover === 'mug' ? 1 : 0) - mugLabel.material.opacity) * k;
      mugLabel.position.y = 0.22 + Math.sin(t * 3) * 0.004;
      const e = progress * progress * (3 - 2 * progress);

      if (t > nextGlance) {
        let g;
        do { g = GLANCES[Math.floor(Math.random() * GLANCES.length)]; } while (g === glance);
        glance = g;
        nextGlance = t + 0.8 + Math.random() * 2.2;
        if (Math.random() < 0.3) blinkLeft = 0.12;
      }
      if (t > nextBlink) { blinkLeft = 0.12; nextBlink = t + 2 + Math.random() * 3.5; }
      blinkLeft = Math.max(0, blinkLeft - delta);
      lids.scale.y = blinkLeft > 0 ? 0.1 : 1;
      const snap = Math.min(1, delta * 25);
      const cyc = t % CYCLE;
      const look = between(cyc, R.toKb, R.reach) || between(cyc, R.toKb2, R.done) ? LOOK_KB
        : between(cyc, R.reach, R.use) || between(cyc, R.back, R.toKb2) ? LOOK_MAC
          : between(cyc, R.use, R.back) ? LOOK_DOWN
            : glance;
      pupils.position.x += (look.px - pupils.position.x) * snap;
      pupils.position.y += (look.py - pupils.position.y) * snap;
      const follow = Math.min(1, delta * 3);
      headYaw += (look.yaw + Math.sin(t * 0.4) * 0.04 - headYaw) * follow;
      headPitch += (look.pitch - headPitch) * follow;

      person.position.y = Math.sin(t * 1.6) * 0.003;
      head.rotation.y = headYaw;
      head.rotation.x = 0.15 + headPitch + Math.sin(t * 0.7) * 0.02;
      const c = t % CYCLE;

      let kbT = 0;
      if (between(c, R.push, R.reach)) kbT = ease((c - R.push) / (R.reach - R.push));
      else if (between(c, R.reach, R.pull)) kbT = 1;
      else if (between(c, R.pull, R.home)) kbT = 1 - ease((c - R.pull) / (R.home - R.pull));
      keyboard.position.z = kbT * KB_PARK;
      kbGrip.copy(kbGripHome).setZ(kbGripHome.z + keyboard.position.z);

      let macT = 0;
      if (between(c, R.carry, R.use)) macT = ease((c - R.carry) / (R.use - R.carry));
      else if (between(c, R.use, R.back)) macT = 1;
      else if (between(c, R.back, R.toKb2)) macT = 1 - ease((c - R.back) / (R.toKb2 - R.back));
      macbook.position.lerpVectors(macHome, macFront, macT);
      macbook.position.y += Math.sin(macT * Math.PI) * 0.08;
      macbook.rotation.y = MAC_HOME_ROT * (1 - macT);
      grabLocal.set(-0.1 + 0.2 * macT, 0.012, -0.08).applyAxisAngle(UP, macbook.rotation.y);
      grab.copy(macbook.position).add(grabLocal);

      const typing = (offset) => Math.max(0, Math.sin(t * 14 + offset)) * 0.008;
      const onMac = ease((c - R.use) / 0.4) * ease((R.back - c) / 0.4);

      if (between(c, R.toKb, R.push)) tmpR.lerpVectors(keyR, kbGrip, ease((c - R.toKb) / (R.push - R.toKb)));
      else if (between(c, R.push, R.reach)) tmpR.copy(kbGrip);
      else if (between(c, R.reach, R.carry)) tmpR.lerpVectors(kbGrip, grab, ease((c - R.reach) / (R.carry - R.reach)));
      else if (between(c, R.carry, R.use) || between(c, R.back, R.toKb2)) tmpR.copy(grab);
      else if (between(c, R.use, R.back)) { tmpR.lerpVectors(grab, macR, onMac); tmpR.y += typing(1.7) * onMac; }
      else if (between(c, R.toKb2, R.pull)) tmpR.lerpVectors(grab, kbGrip, ease((c - R.toKb2) / (R.pull - R.toKb2)));
      else if (between(c, R.pull, R.home)) tmpR.copy(kbGrip);
      else if (between(c, R.home, R.done)) tmpR.lerpVectors(kbGrip, keyR, ease((c - R.home) / (R.done - R.home)));
      else { tmpR.copy(keyR); tmpR.y += typing(1.7); }

      tmpL.copy(keyL);
      tmpL.y += typing(0);
      tmpL.lerp(restL, kbT);
      tmpL.lerp(macL, onMac);
      tmpL.y += typing(0) * onMac;
      aimArm(shoulderL, tmpL, -1, upperL, foreL, handL);
      aimArm(shoulderR, tmpR, 1, upperR, foreR, handR);
      holo.material.opacity = 0.22 + Math.sin(t * 9) * 0.03 + (Math.random() < 0.02 ? 0.15 : 0);
      beam.rotation.y += delta * 0.6;

      const glow = hover ? 1 : 0.4 + Math.sin(t * 2.5) * 0.15;
      glowLevel += (glow - glowLevel) * Math.min(1, delta * 10);
      coverMat.emissiveIntensity = 0.5 + glowLevel * 0.3;
      book.rotation.y = 0.32 * (1 - e);
      book.rotation.x = e * 0.9;
      book.position.y = bookBase.y + e * 0.18;
      book.position.z = bookBase.z + e * 0.12;
      const hoverScale = hover ? 1.04 : 1;
      book.scale.setScalar(book.scale.x + (hoverScale - book.scale.x) * Math.min(1, delta * 10));
      const fade = 1 - THREE.MathUtils.smoothstep(progress, 0.6, 0.95);
      for (const m of bookMats) m.opacity = m === edgeMat ? glowLevel * fade : fade;
      book.visible = fade > 0.01;
    },
    dispose() {
      root.traverse((o) => {
        o.geometry?.dispose();
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material?.dispose();
      });
      textures.forEach((tex) => tex.dispose());
    },
  };
}
