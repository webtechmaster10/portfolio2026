import * as THREE from 'three';
import { config } from '../config';

export function createGrid() {
  const { size, divisions, floorY, ceilingY, colorCenter, colorGrid, opacity, speed } = config.grid;
  const group = new THREE.Group();

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(size / 2, 64),
    new THREE.MeshStandardMaterial({ color: 0x05060f, roughness: 0.6, metalness: 0.4 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = floorY - 0.02;
  group.add(ground);

  const grids = [floorY, ceilingY].map((y) => {
    const grid = new THREE.GridHelper(size, divisions, colorCenter, colorGrid);
    grid.material.transparent = true;
    grid.material.opacity = y === floorY ? opacity : opacity * 0.35;
    grid.position.y = y;
    group.add(grid);
    return grid;
  });
  const cell = size / divisions;

  return {
    object: group,
    update(delta) {
      for (const g of grids) g.position.z = (g.position.z + speed * delta) % cell;
    },
    dispose() {
      ground.geometry.dispose();
      ground.material.dispose();
      for (const g of grids) { g.geometry.dispose(); g.material.dispose(); }
    },
  };
}
