import * as THREE from 'three';
import { config } from '../config';

export function createCamera() {
  const { fov, near, far } = config.camera;
  const camera = new THREE.PerspectiveCamera(fov, window.innerWidth / window.innerHeight, near, far);
  camera.position.set(...config.rig.desk.pos);
  return camera;
}
