export const config = {
  camera: { fov: 50, near: 0.1, far: 1000 },
  background: 0x04050d,
  fog: 0.011,

  // Desk scene is modelled in metres and scaled by this.
  desk: { scale: 10 },

  robot: {
    position: [-6, 12.6, 1],
    scale: 1.7,
    eyeColor: 0x3ef0ff,
    accent: 0xff3ecf,
    followSpeed: 5,
    headTurn: 0.55,        // share of the turn done by the head vs the eyes
    eyeRange: [0.14, 0.09],
  },

  stars: { count: 1500, spread: 260, size: 0.45, colors: [0xffffff, 0x3ef0ff, 0xff3ecf, 0x8a6bff], drift: 0.01 },
  grid: { size: 400, divisions: 100, floorY: 0, ceilingY: 70, colorCenter: 0xff3ecf, colorGrid: 0x3ef0ff, opacity: 0.3, speed: 2 },

  intro: { wheelSpeed: 0.0012, touchSpeed: 0.003, commitAt: 0.3, duration: 1.8, followEase: 6 },

  rig: {
    desk: { pos: [12, 13.5, 21], look: [0.5, 7.5, -0.5] },
    book: { pos: [0, 15, 20], look: [0, 9.5, -1] },
    arc: 3,
    parallax: [2.5, 1.2],
    pageSway: 0.5,
    spreadZoom: 0.8,
  },
};
