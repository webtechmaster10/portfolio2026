import {
  profile, about, coreSkills, skills, experience, projects,
  services, process, education, certifications, learning,
} from '../../data/content';
import { useCountUp, useTypewriter } from './hooks';

function Heading({ kicker, children }) {
  return (
    <header className="heading">
      <p className="kicker">{kicker}</p>
      <h2 data-text={children}>{children}</h2>
    </header>
  );
}

const icons = {
  web: <path d="M3 5h18v14H3zM3 9h18M7 7h.01M10 7h.01" />,
  mobile: <path d="M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2" />,
  api: <path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16" />,
  scale: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  tv: <path d="M3 5h18v12H3zM8 21h8M12 17v4M8 2l4 3 4-3" />,
  hardware: <path d="M7 7h10v10H7zM10 10h4v4h-4zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />,
};

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  );
}

function Stat({ value, suffix, label, active }) {
  const n = useCountUp(value, active);
  return (
    <div className="stat">
      <span className="stat-value">{n}{suffix}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function onTilt(e) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`);
  e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
  e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
  e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
}
function offTilt(e) {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
}

export function Cover({ goTo, active }) {
  const role = useTypewriter(profile.roles);
  return (
    <div className="cover">
      <div className="holo-border" />
      <div className="cover-inner">
        <div className="cover-top">
          <span>◢ PORTFOLIO.SYS</span>
          <span className="blink">● ONLINE</span>
        </div>

        <div className="cover-main">
          <p className="kicker">// hello, world — I’m</p>
          <h1 className="glitch" data-text={profile.name}>{profile.name}</h1>
          <p className="typed">
            <span className="typed-prompt">&gt;</span> {role}<span className="caret" />
          </p>
          <p className="cover-tagline">{profile.tagline}</p>
          <div className="cover-actions">
            <button className="btn btn-neon" onClick={() => goTo('projects')}>View projects ⟶</button>
            <button className="btn btn-outline" onClick={() => goTo('contact')}>Contact me</button>
          </div>
        </div>

        <div className="cover-stats">
          {about.facts.slice(0, 3).map((f) => <Stat key={f.label} {...f} active={active} />)}
        </div>

        <div className="cover-bottom">
          <span className="status-chip"><span className="pulse" /> {profile.availability}</span>
          <span className="cover-hint">TURN PAGE ⟶</span>
        </div>
      </div>
    </div>
  );
}

export function Contents({ goTo, pages }) {
  return (
    <>
      <Heading kicker="index.map">Contents</Heading>
      <ol className="toc">
        {pages.slice(2).map((p, i) => (
          <li key={p.id} style={{ '--i': i }}>
            <button onClick={() => goTo(p.id)}>
              <span className="toc-idx">{String(i + 1).padStart(2, '0')}</span>
              <span className="toc-title">{p.title}</span>
              <span className="toc-line" />
              <span className="toc-num">P.{String(i + 3).padStart(2, '0')}</span>
              <span className="toc-arrow">⟶</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="terminal">
        <p><span className="t-dim">$</span> help --navigate</p>
        <p className="t-dim">← → keys · swipe · page corners · dots below</p>
      </div>
    </>
  );
}

export function About({ active }) {
  const initials = profile.name.split(' ').map((w) => w[0]).join('');
  return (
    <>
      <Heading kicker="user.profile">About me</Heading>
      <div className="about-top">
        <div className="avatar">
          <span>{initials}</span>
          <i className="avatar-scan" />
        </div>
        <div>
          <p className="about-name">{profile.fullName || profile.name}</p>
          <p className="t-accent mono small">{profile.role}</p>
          <p className="muted mono small">{profile.location}</p>
        </div>
      </div>
      {about.paragraphs.map((t) => <p key={t}>{t}</p>)}
      <div className="stats-grid">
        {about.facts.map((f) => <Stat key={f.label} {...f} active={active} />)}
      </div>
    </>
  );
}

export function Skills() {
  return (
    <>
      <Heading kicker="skills.load()">Skills &amp; stack</Heading>
      <ul className="bars">
        {coreSkills.map((s, i) => (
          <li key={s.name} style={{ '--level': `${s.level}%`, '--i': i }}>
            <div className="bar-head">
              <span>{s.name}</span>
              <span className="mono t-accent">{s.level}%</span>
            </div>
            <div className="bar"><div className="bar-fill" /></div>
          </li>
        ))}
      </ul>
      <div className="skills">
        {skills.map((s) => (
          <div key={s.group}>
            <h3>{s.group}</h3>
            <ul className="chips">
              {s.items.map((it) => <li key={it}>{it}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

export function Career() {
  return (
    <>
      <Heading kicker="git log --career">Career</Heading>
      <ol className="timeline">
        {experience.map((job, i) => (
          <li key={job.role + job.period} className={job.current ? 'now' : ''} style={{ '--i': i }}>
            <p className="tl-period">{job.period}{job.current && <span className="tl-now">CURRENT</span>}</p>
            <h3>{job.role}</h3>
            <p className="tl-company">@ {job.company}</p>
            <ul>
              {job.points.map((pt) => <li key={pt}>{pt}</li>)}
            </ul>
          </li>
        ))}
      </ol>
      {profile.resumeUrl && (
        <a className="btn btn-neon" href={profile.resumeUrl} target="_blank" rel="noreferrer">
          ⤓ Download résumé
        </a>
      )}
    </>
  );
}

export function Projects() {
  return (
    <>
      <Heading kicker="ls ./projects">Selected projects</Heading>
      <div className="projects">
        {projects.map((p, i) => (
          <article key={p.title} className="project" onMouseMove={onTilt} onMouseLeave={offTilt} style={{ '--i': i }}>
            <div className="project-top">
              <span className="mono">#{String(i + 1).padStart(2, '0')}</span>
              <span className={`project-status s-${p.status.toLowerCase().replace(/\s/g, '-')}`}>{p.status}</span>
            </div>
            <p className="project-type">{p.type}{p.year && ` · ${p.year}`}</p>
            <h3>{p.title}</h3>
            <p className="project-desc">{p.desc}</p>
            {p.metric && <p className="project-metric">▲ {p.metric}</p>}
            <ul className="chips chips-sm">
              {p.stack.map((s) => <li key={s}>{s}</li>)}
            </ul>
            {(p.live || p.code) && (
              <div className="project-links">
                {p.live && <a href={p.live} target="_blank" rel="noreferrer">Live ↗</a>}
                {p.code && <a href={p.code} target="_blank" rel="noreferrer">Code ↗</a>}
              </div>
            )}
          </article>
        ))}
      </div>
    </>
  );
}

export function Services() {
  return (
    <>
      <Heading kicker="services.list">What I can build</Heading>
      <div className="services">
        {services.map((s, i) => (
          <div key={s.title} className="service" onMouseMove={onTilt} onMouseLeave={offTilt} style={{ '--i': i }}>
            <span className="service-icon"><Icon name={s.icon} /></span>
            <h3>{s.title}</h3>
            <p>{s.desc}</p>
          </div>
        ))}
      </div>
      <h3 className="sub">Pipeline</h3>
      <ol className="process">
        {process.map((step, i) => (
          <li key={step} style={{ '--i': i }}>
            <span className="mono">{String(i + 1).padStart(2, '0')}</span>{step}
          </li>
        ))}
      </ol>
    </>
  );
}

function List({ items }) {
  return (
    <ul className="edu">
      {items.map((e, i) => (
        <li key={e.title} style={{ '--i': i }}>
          <div>
            <h3>{e.title}</h3>
            <p className="muted">{e.place}</p>
          </div>
          <span className="edu-period mono">{e.period}</span>
        </li>
      ))}
    </ul>
  );
}

export function Education() {
  return (
    <>
      <Heading kicker="credentials.verify()">Education</Heading>
      <List items={education} />
      {certifications.length > 0 && (
        <>
          <h3 className="sub">Certifications</h3>
          <List items={certifications} />
        </>
      )}
      {learning && (
        <div className="terminal">
          <p><span className="t-dim">$</span> learning --now</p>
          <p className="t-accent">{learning}</p>
        </div>
      )}
    </>
  );
}

export function Contact() {
  function onSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(`Hello from ${data.get('name')}`);
    const body = encodeURIComponent(`${data.get('message')}\n\n— ${data.get('name')} (${data.get('from')})`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }

  return (
    <>
      <Heading kicker="open channel">Let’s build together</Heading>
      <p>Have an app idea, a role to fill, or just want to say hi? Send a signal.</p>
      <ul className="contact-list">
        <li><span>EMAIL</span><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
        {profile.phone && (
          <li><span>PHONE</span><a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a></li>
        )}
        <li><span>BASE</span>{profile.location}</li>
        {profile.replyTime && <li><span>REPLY</span>{profile.replyTime}</li>}
      </ul>
      <form className="contact-form" onSubmit={onSubmit}>
        <label><span>&gt; name</span><input name="name" required autoComplete="name" /></label>
        <label><span>&gt; email</span><input name="from" type="email" required autoComplete="email" /></label>
        <label><span>&gt; message</span><textarea name="message" rows={3} required /></label>
        <button className="btn btn-neon" type="submit">Transmit ⟶</button>
      </form>
      <div className="socials">
        {profile.socials.map((s) => (
          <a key={s.label} href={s.url} target="_blank" rel="noreferrer">{s.label} ↗</a>
        ))}
      </div>
    </>
  );
}

export function BackCover({ goTo }) {
  return (
    <div className="cover back-cover">
      <div className="holo-border" />
      <div className="cover-inner">
        <div className="cover-top">
          <span>◢ END OF FILE</span>
          <span className="blink">● ONLINE</span>
        </div>
        <div className="cover-main center">
          <p className="kicker">// thanks for reading</p>
          <h2 className="glitch small" data-text={profile.name}>{profile.name}</h2>
          <p className="typed">{profile.role}</p>
          <a className="btn btn-neon" href={`mailto:${profile.email}`}>{profile.email}</a>
          <button className="btn btn-outline" onClick={() => goTo('cover')}>↺ Reboot</button>
        </div>
        <div className="cover-bottom center">
          <span className="cover-hint">© {new Date().getFullYear()} {profile.name} · built with React + Three.js</span>
        </div>
      </div>
    </div>
  );
}
