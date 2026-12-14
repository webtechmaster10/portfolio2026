// Pointer position in -1..1 (pointer events cover mouse, touch and pen).
export function createMouse() {
  const state = { x: 0, y: 0 };

  function onMove(e) {
    state.x = (e.clientX / window.innerWidth) * 2 - 1;
    state.y = (e.clientY / window.innerHeight) * 2 - 1;
  }
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerdown', onMove);

  return {
    state,
    dispose: () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
    },
  };
}
