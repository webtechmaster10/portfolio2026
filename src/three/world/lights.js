import * as THREE from 'three';

export function createLights() {
  const group = new THREE.Group();

  const cyan = new THREE.PointLight(0x3ef0ff, 1400);
  const magenta = new THREE.PointLight(0xff3ecf, 1100);
  const key = new THREE.PointLight(0xdfe6ff, 900);
  key.position.set(8, 26, 18);
  const sky = new THREE.HemisphereLight(0x8a9bff, 0x0a0a18, 0.7);

  group.add(cyan, magenta, key, sky, new THREE.AmbientLight(0xffffff, 0.12));

  let t = 0;
  return {
    object: group,
    update(delta) {
      t += delta;
      cyan.position.set(Math.cos(t * 0.4) * 22, 18, Math.sin(t * 0.4) * 22);
      magenta.position.set(Math.cos(t * 0.4 + Math.PI) * 22, 6, Math.sin(t * 0.4 + Math.PI) * 22);
    },
  };
}
