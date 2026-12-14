import * as THREE from 'three';
import { config } from '../config';

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createCameraRig(camera, desk) {
  const { desk: deskShot, book: bookShot, arc, parallax, pageSway, spreadZoom } = config.rig;
  const deskPos = new THREE.Vector3(...deskShot.pos);
  const deskLook = new THREE.Vector3(...deskShot.look);
  const bookPos = new THREE.Vector3(...bookShot.pos);
  const bookLook = new THREE.Vector3(...bookShot.look);
  const pos = new THREE.Vector3();
  const look = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const focusLook = new THREE.Vector3();
  const mugShift = new THREE.Vector3(4, 0, 0);    // leave room for the panel on the right
  const mugView = new THREE.Vector3(6, 6.5, 13);
  let sway = 0;
  let zoom = 1;
  let mx = 0;
  let my = 0;

  return {
    update(delta, input) {
      const e = ease(input.intro.progress);
      const k = 1 - Math.exp(-3 * delta);

      look.lerpVectors(deskLook, bookLook, e);
      pos.lerpVectors(deskPos, bookPos, e);
      pos.y += Math.sin(e * Math.PI) * arc;

      // Panel open: lean toward its object.
      const f = input.intro.focus;
      if (f > 0.001) {
        focusLook.copy(input.intro.panel === 'setup' ? desk.setupTarget : desk.mugTarget).add(mugShift);
        look.lerp(focusLook, f * 0.8);
        pos.lerp(focusLook.clone().add(mugView), f * 0.8);
      }

      // Pull back on narrow screens so the desk fits.
      const fit = THREE.MathUtils.clamp(Math.pow(1.6 / camera.aspect, 0.75), 1, 2.4);
      // Two-page spreads are wider: move in so the desk shows around them.
      const spread = input.page > 0 && input.page < 1 ? spreadZoom : 1;
      zoom += ((1 + (spread - 1) * e) - zoom) * k;
      offset.subVectors(pos, look).multiplyScalar(fit * zoom);

      sway += ((input.page - 0.5) * pageSway * e - sway) * k;
      offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, sway);

      mx += (input.mouse.x - mx) * k;
      my += (input.mouse.y - my) * k;
      pos.addVectors(look, offset);
      pos.x += mx * parallax[0];
      pos.y -= my * parallax[1];

      camera.position.copy(pos);
      camera.lookAt(look);
    },
  };
}
