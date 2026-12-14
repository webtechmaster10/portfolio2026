import { useEffect, useRef } from 'react';

const INTERACTIVE = 'button, a, input, textarea, label, select, [role="button"]';
const TRAIL_LIFE = 0.32;
const SPARK_LIFE = 0.6;

export default function Cursor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return undefined;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const root = document.documentElement;
    root.classList.add('custom-cursor');

    let dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const mouse = { x: -100, y: -100, visible: false, overElement: false };
    const ring = { x: -100, y: -100, r: 14 };
    let trail = [];
    let sparks = [];
    let ripples = [];
    let last = performance.now();
    let prev = null;

    function onMove(e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!mouse.visible) { ring.x = mouse.x; ring.y = mouse.y; }
      mouse.visible = true;
      mouse.overElement = Boolean(e.target.closest?.(INTERACTIVE));

      if (prev) {
        const dist = Math.hypot(mouse.x - prev.x, mouse.y - prev.y);
        const count = Math.min(3, Math.floor(dist / 14));
        for (let i = 0; i < count; i++) {
          sparks.push({
            x: mouse.x, y: mouse.y,
            vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60 + 20,
            life: SPARK_LIFE, size: 1.5 + Math.random() * 2,
            pink: Math.random() < 0.5,
          });
        }
      }
      prev = { x: mouse.x, y: mouse.y };
    }
    const onDown = () => ripples.push({ x: mouse.x, y: mouse.y, t: 0 });
    const onLeave = () => { mouse.visible = false; };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerdown', onDown);
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', resize);

    let raf;
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      ctx.globalCompositeOperation = 'lighter';

      const hovering = mouse.overElement || document.body.classList.contains('hover-3d');

      if (mouse.visible) trail.push({ x: mouse.x, y: mouse.y, life: TRAIL_LIFE });
      trail.forEach((p) => { p.life -= dt; });
      trail = trail.filter((p) => p.life > 0);
      ctx.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1];
        const b = trail[i];
        const f = b.life / TRAIL_LIFE;
        const r = Math.round(255 - 193 * f);     // magenta tail → cyan head
        const g = Math.round(62 + 178 * f);
        ctx.strokeStyle = `rgba(${r},${g},255,${f * 0.18})`;
        ctx.lineWidth = 10 * f;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.strokeStyle = `rgba(${r},${g},255,${f * 0.9})`;
        ctx.lineWidth = 2.5 * f;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }

      sparks.forEach((s) => {
        s.life -= dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 40 * dt;
      });
      sparks = sparks.filter((s) => s.life > 0);
      for (const s of sparks) {
        const f = s.life / SPARK_LIFE;
        ctx.fillStyle = s.pink ? `rgba(255,62,207,${f})` : `rgba(62,240,255,${f})`;
        ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
      }

      ripples.forEach((rp) => { rp.t += dt; });
      ripples = ripples.filter((rp) => rp.t < 0.5);
      for (const rp of ripples) {
        const f = rp.t / 0.5;
        ctx.strokeStyle = `rgba(255,62,207,${1 - f})`;
        ctx.lineWidth = 2 * (1 - f);
        ctx.beginPath(); ctx.arc(rp.x, rp.y, 8 + f * 36, 0, Math.PI * 2); ctx.stroke();
      }

      if (mouse.visible) {
        const k = 1 - Math.exp(-18 * dt);
        ring.x += (mouse.x - ring.x) * k;
        ring.y += (mouse.y - ring.y) * k;
        ring.r += ((hovering ? 24 : 14) - ring.r) * k;
        ctx.strokeStyle = hovering ? 'rgba(255,62,207,.9)' : 'rgba(62,240,255,.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); ctx.stroke();
        if (hovering) {
          ctx.fillStyle = 'rgba(255,62,207,.12)';
          ctx.fill();
        }

        const glow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 12);
        glow.addColorStop(0, 'rgba(62,240,255,.6)');
        glow.addColorStop(1, 'rgba(62,240,255,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 2.5, 0, Math.PI * 2); ctx.fill();
      }

      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="cursor-canvas" aria-hidden="true" />;
}
