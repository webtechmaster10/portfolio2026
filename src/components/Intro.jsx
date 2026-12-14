import { profile } from '../data/content';

export default function Intro({ hidden }) {
  const open = () => window.dispatchEvent(new CustomEvent('desk:request-open'));
  const openPanel = (name) => window.dispatchEvent(new CustomEvent('desk:request-panel', { detail: { name } }));

  return (
    <div className={`intro${hidden ? ' is-hidden' : ''}`} inert={hidden} aria-hidden={hidden}>
      <header className="intro-top">
        <div>
          <p className="intro-sys">◢ PORTFOLIO.SYS <span className="blink">● ONLINE</span></p>
          <h1 className="intro-name">{profile.name}</h1>
          <p className="intro-role">&gt; {profile.role}</p>
        </div>
        <p className="intro-meta">
          {profile.location}<br />
          <span className="t-lime">{profile.availability}</span>
        </p>
      </header>

      <div className="intro-cta">
        <span className="mouse" aria-hidden="true"><i /></span>
        <p>
          <span className="hint-mouse">Scroll, or click the book on the desk</span>
          <span className="hint-touch">Swipe up, or tap the book on the desk</span>
          {' '}<span className="t-dim">· the mug and monitors have secrets</span>
        </p>
        <div className="intro-buttons">
          <button className="btn btn-outline btn-open" onClick={open}>Open portfolio ⟶</button>
          <button className="btn btn-ghost-pink" onClick={() => openPanel('hobbies')}>☕ Hobbies</button>
          <button className="btn btn-outline" onClick={() => openPanel('setup')}>🖥 Setup</button>
        </div>
      </div>
    </div>
  );
}
