import { useCallback, useEffect, useRef, useState } from 'react';
import { pages, BackCover } from './pages';

const N = pages.length;
const STAGGER = 70; // ms between leaves when jumping several pages
// Keep in sync with the single-page media query in index.css.
const SINGLE_PAGE = '(max-width: 860px), (max-height: 520px) and (orientation: landscape)';

// `current` = leaves turned: 0 = front cover, N = back cover.
function indexFromHash() {
  const id = window.location.hash.slice(1);
  if (id === 'end') return N;
  const i = pages.findIndex((p) => p.id === id);
  return i === -1 ? 0 : i;
}

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

const pad = (n) => String(n).padStart(2, '0');

function Verso({ page, chapter, onPrev }) {
  const pct = Math.round((chapter / N) * 100);
  return (
    <button className="page-body verso" onClick={onPrev} aria-label="Previous page">
      <span className="hud-top">
        <span>◢ CH.{pad(chapter)} // LOADING</span>
        <span className="mono">{pct}%</span>
      </span>
      <span className="ring">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle className="ring-a" cx="100" cy="100" r="92" />
          <circle className="ring-b" cx="100" cy="100" r="78" />
          <circle className="ring-c" cx="100" cy="100" r="64" />
        </svg>
        <span className="ring-num">{pad(chapter)}</span>
      </span>
      <span className="verso-label">module</span>
      <span className="verso-title">{page.title}</span>
      <span className="verso-intro">{page.intro}</span>
      <span className="verso-code">
        <span>import</span> {'{ '}{page.title.replace(/\s/g, '')}{' }'} <span>from</span> &apos;./{page.id}&apos;;
      </span>
      <span className="progress"><span style={{ width: `${pct}%` }} /></span>
      <span className="verso-hint">⟵ previous page</span>
    </button>
  );
}

export default function Book({ open, onClose }) {
  const [current, setCurrent] = useState(indexFromHash);
  const [delays, setDelays] = useState({});
  const narrow = useMediaQuery(SINGLE_PAGE);
  const touch = useRef(null);

  const flipTo = useCallback((target) => {
    const from = current;
    const to = Math.max(0, Math.min(N, target));
    if (to === from) return;
    const stagger = {};
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    for (let i = lo; i < hi; i++) {
      stagger[i] = (to > from ? i - lo : hi - 1 - i) * STAGGER;
    }
    setDelays(stagger);
    setCurrent(to);
  }, [current]);

  const goTo = useCallback((id) => flipTo(pages.findIndex((p) => p.id === id)), [flipTo]);
  const next = useCallback(() => flipTo(current + 1), [flipTo, current]);
  const prev = useCallback(() => flipTo(current - 1), [flipTo, current]);

  // Turn back to the cover before handing back to the desk.
  const close = useCallback(() => {
    if (current === 0) return onClose();
    flipTo(0);
    setTimeout(onClose, 1000 + (current - 1) * STAGGER);
  }, [current, flipTo, onClose]);

  useEffect(() => {
    function onKey(e) {
      if (!open || e.target.closest?.('input, textarea')) return;
      if (e.key === 'Escape') close();
      if (['ArrowRight', 'PageDown'].includes(e.key)) next();
      if (['ArrowLeft', 'PageUp'].includes(e.key)) prev();
      if (e.key === 'Home') flipTo(0);
      if (e.key === 'End') flipTo(N);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, next, prev, flipTo, close]);

  useEffect(() => {
    const onHash = () => { if (window.location.hash.length > 1) flipTo(indexFromHash()); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [flipTo]);

  useEffect(() => {
    if (!open) return;
    const id = current < N ? pages[current].id : 'end';
    history.replaceState(null, '', `#${id}`);
    window.dispatchEvent(new CustomEvent('book:page', { detail: { progress: current / N } }));
  }, [current, open]);

  function onTouchStart(e) {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  }
  function onTouchEnd(e) {
    if (!touch.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : prev)();
  }

  const state = current === 0 ? 'closed' : current === N ? 'end' : 'open';
  const label = current < N ? pages[current].title : 'Back cover';

  return (
    <div className="stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className={`book is-${state}`}>
        {pages.map((page, i) => {
          const flipped = i < current;
          const frontVisible = i === current;
          const backVisible = i === current - 1 && (!narrow || i === N - 1);
          const isLast = i === N - 1;
          const { Component } = page;

          return (
            <div
              key={page.id}
              className={`leaf${flipped ? ' flipped' : ''}${frontVisible || backVisible ? ' is-current' : ''}${backVisible ? ' show-back' : ''}`}
              style={{ zIndex: flipped ? N + i : N - i, '--delay': `${delays[i] ?? 0}ms` }}
            >
              <section
                className={`face face-front${page.isCover ? ' is-cover' : ''}${frontVisible ? ' active' : ''}`}
                inert={!frontVisible}
                aria-hidden={!frontVisible}
                aria-label={page.title}
              >
                {page.isCover ? (
                  <Component goTo={goTo} pages={pages} active={frontVisible} />
                ) : (
                  <div className="page-body">
                    <div className="hud-top">
                      <span>◢ SEC.{pad(i)} // {page.title.toUpperCase()}</span>
                      <span className="blink">● LIVE</span>
                    </div>
                    <Component goTo={goTo} pages={pages} active={frontVisible} />
                    <div className="hud-bottom">
                      <span className="barcode" />
                      <span>P.{pad(i + 1)} / {pad(N + 1)}</span>
                    </div>
                  </div>
                )}
                <button className="corner corner-next" onClick={next} aria-label="Next page" />
              </section>

              <section
                className={`face face-back${isLast ? ' is-cover' : ''}${backVisible ? ' active' : ''}`}
                inert={!backVisible}
                aria-hidden={!backVisible}
              >
                {isLast ? (
                  <>
                    <BackCover goTo={goTo} />
                    <button className="corner corner-prev" onClick={prev} aria-label="Previous page" />
                  </>
                ) : (
                  <Verso page={pages[i + 1]} chapter={i + 1} onPrev={prev} />
                )}
              </section>
            </div>
          );
        })}
      </div>

      <nav className="book-nav" aria-label="Book navigation">
        <button onClick={prev} disabled={current === 0} aria-label="Previous page">←</button>
        <div className="book-dots">
          {[...pages, { id: 'end', title: 'Back cover' }].map((p, i) => (
            <button
              key={p.id}
              className={i === current ? 'active' : ''}
              onClick={() => flipTo(i)}
              aria-label={`Go to ${p.title}`}
              aria-current={i === current ? 'page' : undefined}
            />
          ))}
        </div>
        <button onClick={next} disabled={current === N} aria-label="Next page">→</button>
        <span className="book-label" aria-live="polite">{label}</span>
        <button className="book-close" onClick={close} aria-label="Close book">✕</button>
      </nav>
    </div>
  );
}
