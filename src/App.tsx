import { useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, ReactNode, RefObject } from "react";

import portrait from "../assets/img/soliman.webp";
import bookshelf from "../assets/sprites/bookshelf.png";
import coffee from "../assets/sprites/coffee.png";
import desk from "../assets/sprites/desk-mine.png";
import plant from "../assets/sprites/plant.png";
import player from "../assets/sprites/player.png";
import rack from "../assets/sprites/rack.png";
import reception from "../assets/sprites/reception.png";
import tableLong from "../assets/sprites/table-long.png";
import { certs, contact, experience, facts, gameUrl, labs, record, skills } from "./content";
import { featured, projects, week } from "./projects";
import type { Project, Shot } from "./content";
import { TicTacToe } from "./TicTacToe";

/*
  The page borrows its world from Cyber Office, the game at the top of it:
  the whiteboard, the carpet, the dusk title screen, the VT323 type and the
  furniture sprites are all the game's own. See DESIGN.md.
*/

type Prop = { src: string; w: number; h: number };
const PROPS = {
  desk: { src: desk, w: 32, h: 24 },
  rack: { src: rack, w: 16, h: 32 },
  coffee: { src: coffee, w: 20, h: 22 },
  table: { src: tableLong, w: 64, h: 22 },
  bookshelf: { src: bookshelf, w: 28, h: 30 },
  reception: { src: reception, w: 48, h: 24 },
  plant: { src: plant, w: 14, h: 20 },
} satisfies Record<string, Prop>;

/* The game needs room and a keyboard, so it only opens in place on a
   desktop-sized window. Everywhere else the same link goes to the game. */
const ROOMY = "(min-width: 60rem) and (min-height: 35rem) and (hover: hover) and (pointer: fine)";

export default function App() {
  const [playing, setPlaying] = useState(false);
  const from = useRef<DOMRect | null>(null);

  function play(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (!window.matchMedia(ROOMY).matches) return;
    e.preventDefault();
    from.current = document.getElementById("screen")?.getBoundingClientRect() ?? null;
    setPlaying(true);
  }

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <TopBar />
      <main id="main">
        <Hero onPlay={play} />
        <Glance />
        <CyberOffice project={featured} onPlay={play} />
        <Section id="projects" title="More projects" prop={PROPS.desk}>
          <div className="projects">
            {projects.map((p) => (
              <ProjectEntry key={p.id} project={p} />
            ))}
          </div>
        </Section>
        <Section id="labs" title="Labs and smaller builds" prop={PROPS.rack}>
          <ul className="rows labs">
            {labs.map((l) => (
              <li key={l.name} className="row">
                <div className="row-key">
                  <h3 className="row-name">{l.name}</h3>
                  <p className="pix dim">{l.when}</p>
                </div>
                <p className="row-what">
                  {l.what}
                  {l.link && (
                    <>
                      {" "}
                      <a href={l.link.href}>{l.link.label}</a>
                    </>
                  )}
                </p>
                <p className="pix row-tools">{l.tools}</p>
              </li>
            ))}
          </ul>
        </Section>
        <Section id="experience" title="Experience" prop={PROPS.coffee}>
          <ol className="rows jobs">
            {experience.map((job) => {
              const current = job.when.endsWith("to now");
              return (
                <li key={job.role + job.org} className="row">
                  <p className="pix row-when">
                    {current && <Magnet />}
                    {job.when}
                  </p>
                  <div>
                    <h3 className="row-name">{job.role}</h3>
                    <p className="row-org">
                      {job.org}, {job.place}
                    </p>
                    <ul className="points">
                      {job.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        </Section>
        <Section id="record" title="Competitions and leadership" prop={PROPS.table}>
          <ul className="rows results">
            {record.map((r) => (
              <li key={r.title} className="row">
                <Result text={r.result} />
                <div>
                  <h3 className="row-name">{r.title}</h3>
                  <p className="pix dim">{r.when}</p>
                </div>
                <p className="row-what">{r.detail}</p>
              </li>
            ))}
          </ul>
        </Section>
        <Section id="skills" title="Skills and certifications" prop={PROPS.bookshelf}>
          <dl className="rows skills">
            {skills.map((s) => (
              <div key={s.group} className="row">
                <dt className="row-name">{s.group}</dt>
                <dd>{s.items}</dd>
              </div>
            ))}
          </dl>
          <div className="certs">
            <div>
              <h3 className="row-name">Earned</h3>
              <ul className="marks">
                {certs.done.map((c) => (
                  <li key={c}>
                    <Check />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="row-name">Working on</h3>
              <ul className="marks">
                {certs.next.map((c) => (
                  <li key={c}>
                    <Magnet />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>
        <Tray />
        <Contact />
      </main>
      <Theater open={playing} from={from} onClose={() => setPlaying(false)} />
    </>
  );
}

/* ---------- Small parts ---------- */

function Sprite({ prop, className = "" }: { prop: Prop; className?: string }) {
  return (
    <img
      src={prop.src}
      alt=""
      width={prop.w}
      height={prop.h}
      className={`sprite ${className}`}
      style={{ "--sw": prop.w, "--sh": prop.h } as CSSProperties}
      decoding="async"
    />
  );
}

/* The whiteboard's yellow magnet. In the game it sits on today; here it marks
   anything still going on. The text beside it already says so. */
function Magnet() {
  return <span className="magnet" aria-hidden="true" />;
}

/* The green marker tick the game draws on a finished day. */
function Check() {
  return (
    <svg className="check" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
      <path d="M1 9 L6.5 15 L17 2" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
    </svg>
  );
}

/* A placing ("5th", "7th") gets the red marker circle; anything else is just written in red. */
function Result({ text }: { text: string }) {
  const [first, ...rest] = text.split(" ");
  if (!/^\d/.test(first)) return <p className="result">{text}</p>;
  return (
    <p className="result ranked">
      <span>{first}</span> {rest.join(" ")}
    </p>
  );
}

function PlayLink({ onPlay, className }: { onPlay: (e: MouseEvent<HTMLAnchorElement>) => void; className: string }) {
  return (
    <a className={className} href={gameUrl} onClick={onPlay}>
      <span>Play Cyber Office</span>
    </a>
  );
}

function TopBar() {
  return (
    <header className="bar">
      <div className="wrap bar-in">
        <a href="#main" className="bar-name">
          Soliman Alktaifan
        </a>
        <nav aria-label="Sections">
          <ul className="bar-nav">
            <li>
              <a href="#cyber-office">Work</a>
            </li>
            <li className="bar-optional">
              <a href="#experience">Experience</a>
            </li>
            <li className="bar-optional">
              <a href="#skills">Skills</a>
            </li>
            <li>
              <a href="#contact">Contact</a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

/* ---------- Hero: the whiteboard wall, a desk, and the game on its monitor ---------- */

function Hero({ onPlay }: { onPlay: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  const cover = featured.shots[0];
  const actor = useRef<HTMLDivElement>(null);
  return (
    <section className="hero" aria-labelledby="name">
      <div className="wrap hero-grid">
        <h1 id="name">
          <span>Soliman</span> <span>Alktaifan</span>
        </h1>
        <div className="hero-copy">
          <p className="lede">
            I study cybersecurity at the University of Akron. I work through incidents, write them up the way
            a SOC would, and build games and tools that let other people practice the same work.
          </p>
          <div className="actions">
            <PlayLink onPlay={onPlay} className="btn btn-fill" />
            <a className="btn btn-line" href={`mailto:${contact.email}`}>
              <span>Email me</span>
            </a>
          </div>
        </div>
        <TicTacToe actor={actor} />
        <div className="scene">
          <div className="analyst" ref={actor} aria-hidden="true">
            <div className="analyst-body" style={{ backgroundImage: `url(${player})` }} />
            <span className="analyst-dots">
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className="station">
            <div className="monitor">
              <a
                id="screen"
                className="screen"
                href={gameUrl}
                onClick={onPlay}
                tabIndex={-1}
                aria-hidden="true"
                title="Play Cyber Office"
              >
                <img
                  src={cover.src}
                  srcSet={`${cover.srcSm} 960w, ${cover.src} ${cover.w}w`}
                  sizes="(min-width: 64rem) 46vw, 92vw"
                  alt=""
                  width={cover.w}
                  height={cover.h}
                  fetchPriority="high"
                  decoding="async"
                />
              </a>
            </div>
            <div className="monitor-neck" />
            <div className="desk">
              <span className="desk-keys" />
              <span className="desk-mouse" />
            </div>
          </div>
          <Sprite prop={PROPS.plant} className="scene-plant" />
        </div>
      </div>
    </section>
  );
}

/* ---------- At a glance: the badge and the six facts, on the office carpet ---------- */

function Glance() {
  return (
    <section className="glance" aria-labelledby="glance-h">
      <div className="wrap glance-grid">
        <h2 id="glance-h" className="sr-only">
          At a glance
        </h2>
        <figure className="badge">
          <span className="badge-strap" aria-hidden="true" />
          <img src={portrait} alt="Soliman Alktaifan" width={480} height={480} className="badge-photo" />
          <figcaption>
            <span className="badge-name">Soliman Alktaifan</span>
            <span className="badge-line">University of Akron</span>
          </figcaption>
        </figure>
        <dl className="facts">
          {facts.map((f) => (
            <div key={f.term}>
              <dt>{f.term}</dt>
              <dd>{f.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ---------- Cyber Office: the game's own dusk title screen ---------- */

function CyberOffice({ project, onPlay }: { project: Project; onPlay: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  const [, terminal, siem] = project.shots;
  const source = project.links.find((l) => l.label.startsWith("Source"));
  return (
    <section id={project.id} className="co" aria-labelledby="co-h">
      <div className="wrap">
        <div className="co-top">
          <h2 id="co-h" className="co-title">
            {project.name}
          </h2>
          <div className="co-intro">
            <p className="co-summary">{project.summary}</p>
            <div className="actions">
              <PlayLink onPlay={onPlay} className="btn btn-fill" />
              {source && (
                <a className="btn btn-line" href={source.href}>
                  <span>{source.label}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="board">
          <h3 className="board-title">The week</h3>
          <p className="board-sub">
            Five days at Halcyon Mutual Insurance, one attacker group, and choices that carry from day to day.
          </p>
          <ol className="week">
            {week.map((d) => (
              <li key={d.day}>
                <h4 className="week-day">{d.day}</h4>
                <p className="week-title">{d.title}</p>
                <p className="week-what">{d.what}</p>
              </li>
            ))}
          </ol>
          <span className="board-tray" aria-hidden="true" />
        </div>

        <div className="co-shots">
          {[terminal, siem].map((s) => (
            <figure key={s.src}>
              <ShotImg shot={s} sizes="(min-width: 64rem) 46vw, 92vw" />
              <figcaption>{s.caption}</figcaption>
            </figure>
          ))}
        </div>

        <div className="co-more">
          <div>
            <h3 className="co-h3">Also in the game</h3>
            <ul className="points">
              {project.built.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="co-h3">Built with</h3>
            <p className="pix co-stack">{project.stack.join(", ")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Whiteboard sections ---------- */

function Section({ id, title, prop, children }: { id: string; title: string; prop: Prop; children: ReactNode }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-h`}>
      <div className="wrap">
        <header className="head">
          <Sprite prop={prop} />
          <h2 id={`${id}-h`}>{title}</h2>
        </header>
        {children}
      </div>
    </section>
  );
}

function ProjectEntry({ project }: { project: Project }) {
  const shot = project.shots[0];
  return (
    <article className="project" aria-labelledby={`${project.id}-h`}>
      <figure className="project-shot">
        <ShotImg shot={shot} sizes="(min-width: 64rem) 56vw, 92vw" />
        <figcaption>{shot.caption}</figcaption>
      </figure>
      <div className="project-text">
        <h3 id={`${project.id}-h`} className="project-name">
          {project.name}
        </h3>
        <p className="project-summary">{project.summary}</p>
        <ul className="points">
          {project.built.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <p className="pix dim project-stack">{project.stack.join(", ")}</p>
        {(project.links.length > 0 || project.note) && (
          <p className="project-links">
            {project.links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
            {project.note && <span className="dim">{project.note}</span>}
          </p>
        )}
      </div>
    </article>
  );
}

function ShotImg({ shot, sizes }: { shot: Shot; sizes: string }) {
  return (
    <img
      src={shot.src}
      srcSet={`${shot.srcSm} 720w, ${shot.src} ${shot.w}w`}
      sizes={sizes}
      alt={shot.alt}
      width={shot.w}
      height={shot.h}
      loading="lazy"
      decoding="async"
      className="shot"
    />
  );
}

/* The bottom edge of the whiteboard: aluminium frame, tray, two markers. */
function Tray() {
  return (
    <div className="tray" aria-hidden="true">
      <span className="tray-shelf">
        <span className="marker marker-blue" />
        <span className="marker marker-red" />
      </span>
    </div>
  );
}

function Contact() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-h">
      <div className="wrap contact-grid">
        <div>
          <h2 id="contact-h" className="contact-title">
            Contact
          </h2>
          <p className="contact-lede">
            Hiring a security intern or entry-level analyst in 2027? Email me. If you want my resume, ask and I'll
            send the current PDF.
          </p>
          <p>
            <a className="contact-email" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
          </p>
          <ul className="contact-links">
            <li>
              <a href={contact.linkedin}>{contact.linkedinLabel}</a>
            </li>
            <li>
              <a href={contact.github}>{contact.githubLabel}</a>
            </li>
          </ul>
        </div>
        <div className="contact-scene" aria-hidden="true">
          <Sprite prop={PROPS.reception} />
          <Sprite prop={PROPS.plant} />
        </div>
      </div>
      <footer className="foot">
        <div className="wrap foot-in">
          <p>Every screenshot is from the real project. The pixel art is from Cyber Office.</p>
          <p className="pix">Updated November 2026</p>
        </div>
      </footer>
    </section>
  );
}

/* ---------- The game, opened in place ---------- */

function Theater({
  open,
  from,
  onClose,
}: {
  open: boolean;
  from: RefObject<DOMRect | null>;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [live, setLive] = useState(false);

  // The poster on the desk is the game's own title screen, so it stays up behind
  // the frame until the real title screen has had a moment to draw over it.
  function loaded() {
    frame.current?.focus();
    window.setTimeout(() => setLive(true), 900);
  }

  useEffect(() => {
    const d = dialog.current;
    if (!d || !open || d.open) return;
    d.showModal();

    // Grow the screen out of the monitor on the desk, so it is clear where the game came from.
    const start = from.current;
    const el = screen.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (start && el && !calm) {
      const end = el.getBoundingClientRect();
      const dx = start.left + start.width / 2 - (end.left + end.width / 2);
      const dy = start.top + start.height / 2 - (end.top + end.height / 2);
      const s = start.width / end.width;
      el.animate(
        [{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: "none" }],
        { duration: 420, easing: "cubic-bezier(.23,1,.32,1)" },
      );
    }
  }, [open, from]);

  return (
    <dialog
      ref={dialog}
      className="theater"
      aria-label="Cyber Office"
      onClose={() => {
        setLive(false);
        onClose();
      }}
    >
      <div className="theater-bar">
        <p className="theater-name">Cyber Office</p>
        <p className="theater-hint">Your keyboard is in the game now. Progress saves in this browser.</p>
        <a href={gameUrl} target="_blank" rel="noopener">
          Open in its own tab
        </a>
        <button type="button" className="btn btn-line" onClick={() => dialog.current?.close()}>
          <span>Close the game</span>
        </button>
      </div>
      <div className="theater-screen" ref={screen} style={{ backgroundImage: `url(${featured.shots[0].src})` }}>
        {open && (
          <iframe
            ref={frame}
            className={live ? "live" : undefined}
            src={gameUrl}
            title="Cyber Office, the game"
            allow="fullscreen"
            onLoad={loaded}
          />
        )}
      </div>
    </dialog>
  );
}
