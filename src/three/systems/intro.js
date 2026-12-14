import * as THREE from 'three';
import { config } from '../config';

export function createIntro(camera, targets) {
  const { wheelSpeed, touchSpeed, commitAt, duration, followEase } = config.intro;
  const startOpen = window.location.hash.length > 1;
  const state = { progress: startOpen ? 1 : 0, hover: null, open: startOpen, focus: 0, panel: null };

  let target = state.progress;
  let mode = startOpen ? 'open' : 'idle';  // idle | opening | open | closing
  let idleTimer;
  let touchY = null;
  let touchStart = 0;
  let pointer = null;
  let paused = false; // a desk panel is open
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const busy = () => mode !== 'idle' || paused;

  function commit() {
    if (mode === 'idle') mode = 'opening';
  }

  function nudge(amount) {
    if (busy()) return;
    target = THREE.MathUtils.clamp(target + amount, 0, 1);
    if (target >= commitAt) return commit();
    // Released before commitAt: drift back to the desk.
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { if (mode === 'idle') target = 0; }, 700);
  }

  const targetList = Object.entries(targets);
  function pick(clientX, clientY) {
    ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    let best = null;
    for (const [name, object] of targetList) {
      const hit = ray.intersectObject(object, true)[0];
      if (hit && (!best || hit.distance < best.distance)) best = { name, distance: hit.distance };
    }
    return best?.name ?? null;
  }

  const PANELS = { mug: 'hobbies', setup: 'setup' };
  function openPanel(name) {
    paused = true;
    state.panel = name;
    clearTimeout(idleTimer);
    target = 0;
    window.dispatchEvent(new CustomEvent('desk:panel', { detail: { name } }));
  }

  const onWheel = (e) => nudge(e.deltaY * wheelSpeed);
  const onTouchStart = (e) => { touchY = e.touches[0].clientY; touchStart = target; };
  const onTouchMove = (e) => {
    if (touchY === null || busy()) return;
    target = touchStart;
    nudge((touchY - e.touches[0].clientY) * touchSpeed);
  };
  const onTouchEnd = () => { touchY = null; };
  const onPointerMove = (e) => { pointer = { x: e.clientX, y: e.clientY }; };
  const onClick = (e) => {
    if (busy() || e.target.closest?.('button, a, input, textarea')) return;
    const hit = pick(e.clientX, e.clientY);
    if (hit === 'book') commit();
    if (PANELS[hit]) openPanel(PANELS[hit]);
  };
  const onKey = (e) => {
    if (busy()) return;
    if (['ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key) && !e.target.closest?.('button, a')) commit();
  };
  const onRequestOpen = () => commit();
  const onPanelRequest = (e) => { if (!busy()) openPanel(e.detail.name); };
  const onPanelClose = () => { paused = false; };
  const onClose = () => {
    if (mode !== 'open') return;
    mode = 'closing';
    state.open = false;
  };

  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', onTouchEnd);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);
  window.addEventListener('desk:request-open', onRequestOpen);
  window.addEventListener('desk:close', onClose);
  window.addEventListener('desk:request-panel', onPanelRequest);
  window.addEventListener('desk:panel-close', onPanelClose);

  let lastCss = -1;

  return {
    state,
    update(delta) {
      if (mode === 'opening') {
        state.progress = Math.min(1, state.progress + delta / duration);
        if (state.progress >= 1) {
          mode = 'open';
          state.open = true;
          window.dispatchEvent(new CustomEvent('desk:open'));
        }
      } else if (mode === 'closing') {
        state.progress = Math.max(0, state.progress - delta / duration);
        if (state.progress <= 0) { mode = 'idle'; target = 0; }
      } else if (mode === 'idle') {
        state.progress += (target - state.progress) * (1 - Math.exp(-followEase * delta));
      }

      state.focus += ((paused ? 1 : 0) - state.focus) * (1 - Math.exp(-3 * delta));

      state.hover = !busy() && pointer !== null ? pick(pointer.x, pointer.y) : null;
      document.body.classList.toggle('hover-3d', Boolean(state.hover));

      // Drives the intro overlay's fade in CSS.
      const css = Math.round(state.progress * 100) / 100;
      if (css !== lastCss) {
        document.documentElement.style.setProperty('--intro', css);
        lastCss = css;
      }
    },
    dispose() {
      clearTimeout(idleTimer);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('desk:request-open', onRequestOpen);
      window.removeEventListener('desk:close', onClose);
      window.removeEventListener('desk:request-panel', onPanelRequest);
      window.removeEventListener('desk:panel-close', onPanelClose);
      document.body.classList.remove('hover-3d');
    },
  };
}
