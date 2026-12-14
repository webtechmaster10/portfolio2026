import { useEffect, useRef, useState } from 'react';
import { hobbies, setup } from '../data/content';

const PANELS = {
  hobbies: { hud: 'COFFEE.BREAK // HOBBIES', kicker: 'life.outside(work)', accent: 'pink', ...hobbies },
  setup: { hud: 'WORKSTATION // SETUP', kicker: 'hardware.list()', accent: 'cyan', ...setup },
};

export default function DeskPanel({ name, onClose }) {
  const closeRef = useRef(null);
  // Keep showing the last panel while it fades out.
  const [shown, setShown] = useState(name ?? 'hobbies');
  if (name && name !== shown) setShown(name);
  const open = Boolean(name);
  const panel = PANELS[name ?? shown];

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div
      className={`desk-panel-layer${open ? ' is-open' : ''}`}
      inert={!open}
      aria-hidden={!open}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <section
        key={name ?? shown}
        className={`desk-panel accent-${panel.accent}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="desk-panel-title"
      >
        <div className="hud-top">
          <span>◢ {panel.hud}</span>
          <button ref={closeRef} className="book-close" onClick={onClose} aria-label={`Close ${panel.title}`}>✕</button>
        </div>
        <header className="heading">
          <p className="kicker">{panel.kicker}</p>
          <h2 id="desk-panel-title" data-text={panel.title}>{panel.title}</h2>
        </header>
        <p className="desk-panel-intro">{panel.intro}</p>
        <ul className={`desk-panel-grid${panel.items.length <= 2 ? ' is-wide' : ''}`}>
          {panel.items.map((item, i) => (
            <li key={item.name} style={{ '--i': i }}>
              <span className="desk-panel-icon" aria-hidden="true">{item.icon}</span>
              <div>
                <h3>{item.name}</h3>
                <p>{item.desc}</p>
              </div>
            </li>
          ))}
        </ul>
        {panel.footnote && <p className="desk-panel-foot"><span className="pulse" /> {panel.footnote}</p>}
      </section>
    </div>
  );
}
