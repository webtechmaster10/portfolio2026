import * as THREE from 'three';
import { config } from '../config';

export function createStars() {
  const { count, spread, size, colors, drift } = config.stars;

  const positions = new Float32Array(count * 3);
  const tints = new Float32Array(count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    positions.set([
      THREE.MathUtils.randFloatSpread(spread),
      THREE.MathUtils.randFloatSpread(spread),
      THREE.MathUtils.randFloatSpread(spread),
    ], i * 3);
    c.set(colors[i % colors.length]);
    tints.set([c.r, c.g, c.b], i * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(tints, 3));
  const material = new THREE.PointsMaterial({
    size, vertexColors: true, transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const points = new THREE.Points(geometry, material);

  return {
    object: points,
    update(delta) { points.rotation.y += drift * delta; },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
