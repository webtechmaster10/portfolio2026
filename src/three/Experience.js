import * as THREE from 'three';
import { config } from './config';
import { createCamera } from './core/createCamera';
import { createRenderer } from './core/createRenderer';
import { createMouse } from './systems/mouse';
import { createResize } from './systems/resize';
import { createIntro } from './systems/intro';
import { createPages } from './systems/pages';
import { createDesk } from './world/desk';
import { createRobot } from './world/robot';
import { createStars } from './world/stars';
import { createLights } from './world/lights';
import { createGrid } from './world/grid';
import { createCameraRig } from './world/cameraRig';

export class Experience {
  constructor(canvas) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(config.background);
    this.scene.fog = new THREE.FogExp2(config.background, config.fog);
    this.camera = createCamera();
    this.renderer = createRenderer(canvas);

    const desk = createDesk();
    this.mouse = createMouse();
    this.pages = createPages();
    this.intro = createIntro(this.camera, { book: desk.book, mug: desk.mug, setup: desk.workstation });
    this.systems = [this.mouse, this.pages, createResize(this.camera, this.renderer)];

    this.parts = [
      this.intro,
      createLights(),
      desk,
      createRobot(this.camera),
      createStars(),
      createGrid(),
      createCameraRig(this.camera, desk),
    ];
    for (const part of this.parts) {
      if (part.object) this.scene.add(part.object);
    }

    this.clock = new THREE.Clock();
    this.renderer.setAnimationLoop(() => this.tick());
  }

  tick() {
    const delta = Math.min(this.clock.getDelta(), 0.1); // capped after tab switches
    const input = { mouse: this.mouse.state, intro: this.intro.state, page: this.pages.state.progress };

    for (const part of this.parts) part.update?.(delta, input);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    for (const s of this.systems) s.dispose();
    for (const p of this.parts) p.dispose?.();
    this.renderer.dispose();
  }
}
