import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { config } from '../config';

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(255,255,255,.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRobot(camera) {
  const { position, scale, eyeColor, accent, followSpeed, headTurn, eyeRange } = config.robot;
  const home = new THREE.Vector3(...position);

  const root = new THREE.Group();
  root.position.copy(home);
  root.scale.setScalar(scale);
  const head = new THREE.Group();
  root.add(head);

  const glowTex = glowTexture();
  const mat = {
    metal: new THREE.MeshStandardMaterial({ color: 0x1c2246, metalness: 0.75, roughness: 0.28, emissive: 0x0a1030 }),
    visor: new THREE.MeshStandardMaterial({ color: 0x020308, metalness: 0.9, roughness: 0.12 }),
    eye: new THREE.MeshBasicMaterial({ color: eyeColor }),
    accent: new THREE.MeshBasicMaterial({ color: accent }),
    ring: new THREE.MeshBasicMaterial({ color: eyeColor }),
    wire: new THREE.MeshBasicMaterial({
      color: eyeColor, wireframe: true, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false,
    }),
  };
  const glow = (color, size) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    s.scale.setScalar(size);
    return s;
  };

  const shell = new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.3, 1.2, 5, 0.32), mat.metal);
  const visor = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.92, 0.12, 4, 0.2), mat.visor);
  visor.position.z = 0.56;
  const wire = new THREE.Mesh(new RoundedBoxGeometry(1.8, 1.4, 1.3, 2, 0.34), mat.wire);
  head.add(shell, visor, wire);

  const eyes = new THREE.Group();
  eyes.position.z = 0.64;
  const eyeGeo = new THREE.CapsuleGeometry(0.1, 0.16, 6, 16);
  const makeEye = (x) => {
    const g = new THREE.Group();
    g.position.set(x, 0.06, 0);
    const pupil = new THREE.Mesh(eyeGeo, mat.eye);
    const halo = glow(eyeColor, 0.75);
    halo.position.z = -0.02;
    halo.material.opacity = 0.55;
    g.add(halo, pupil);
    return g;
  };
  const eyeL = makeEye(-0.32);
  const eyeR = makeEye(0.32);
  eyes.add(eyeL, eyeR);

  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 24, Math.PI), mat.accent);
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, -0.24, 0);
  eyes.add(mouth);
  head.add(eyes);

  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 10), mat.metal);
  stalk.position.y = 0.8;
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), mat.accent);
  tip.position.y = 1.0;
  const tipGlow = glow(accent, 0.6);
  tipGlow.position.y = 1.0;
  head.add(stalk, tip, tipGlow);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 24), mat.metal);
    ear.rotation.z = Math.PI / 2;
    ear.position.x = side * 0.9;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 24), mat.ring);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = side * 0.975;
    head.add(ear, ring);
  }

  const cursor = new THREE.Vector3();
  const local = new THREE.Vector3();
  let t = 0;
  let nextBlink = 2;
  let blink = 0;
  let mood = 0;    // 0 neutral → 1 happy (something clickable is hovered)

  return {
    object: root,
    update(delta, input) {
      t += delta;
      const k = 1 - Math.exp(-followSpeed * delta);
      root.position.y = home.y + Math.sin(t * 1.5) * 0.15;

      // Cursor as a 3D point between the camera and the robot.
      cursor.set(input.mouse.x, -input.mouse.y, 0.5).unproject(camera).sub(camera.position).normalize();
      cursor.multiplyScalar(camera.position.distanceTo(root.position) * 0.85).add(camera.position);
      local.copy(cursor);
      root.worldToLocal(local);

      const yaw = THREE.MathUtils.clamp(Math.atan2(local.x, local.z), -1.1, 1.1);
      const pitch = THREE.MathUtils.clamp(-Math.atan2(local.y, Math.hypot(local.x, local.z)), -0.7, 0.7);

      // Head turns part of the way; the eyes do the rest.
      head.rotation.y += (yaw * headTurn - head.rotation.y) * k;
      head.rotation.x += (pitch * headTurn - head.rotation.x) * k;
      head.rotation.z = Math.sin(t * 0.8) * 0.04;
      const ex = THREE.MathUtils.clamp((yaw * (1 - headTurn)) / 0.5, -1, 1) * eyeRange[0];
      const ey = THREE.MathUtils.clamp((-pitch * (1 - headTurn)) / 0.3, -1, 1) * eyeRange[1];
      eyes.position.x += (ex - eyes.position.x) * Math.min(1, k * 2);
      eyes.position.y += (ey - eyes.position.y) * Math.min(1, k * 2);

      if (t > nextBlink) {
        blink = 0.16;
        nextBlink = t + (Math.random() < 0.2 ? 0.3 : 2.5 + Math.random() * 3);
      }
      blink = Math.max(0, blink - delta);
      const lid = blink > 0 ? Math.abs(Math.cos((blink / 0.16) * Math.PI)) : 1;

      mood += ((input.intro.hover ? 1 : 0) - mood) * Math.min(1, delta * 8);
      const open = Math.max(0.08, lid * (1 - mood * 0.45));
      eyeL.scale.set(1 + mood * 0.15, open, 1);
      eyeR.scale.set(1 + mood * 0.15, open, 1);
      mouth.scale.set(1 + mood * 0.5, 1 + mood * 0.6, 1);

      tipGlow.material.opacity = 0.5 + Math.sin(t * 4) * 0.35;
      mat.wire.opacity = 0.035 + Math.sin(t * 2) * 0.02 + (Math.random() < 0.015 ? 0.12 : 0);
    },
    dispose() {
      root.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      glowTex.dispose();
    },
  };
}
