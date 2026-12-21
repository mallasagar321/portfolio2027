import { useRef } from "react";
import Icon from "./Icon";

// Architecture of THIS website, drawn from how it is actually built (see README.md).
// Boxes are [x, y, width, height, title, subtitle].
const boxes = [
  [20, 130, 130, 70, "Visitor", "Browser"],
  [210, 20, 230, 70, "React + TypeScript app", "Vite production build"],
  [210, 130, 230, 70, "Content files", "portfolio.ts · posts/*.md · i18n"],
  [210, 240, 230, 70, "Service worker", "sw.js + Cache Storage"],
  [510, 20, 230, 70, "GitHub public API", "repos, cached 10 min"],
  [510, 130, 230, 70, "Browser APIs", "Speech · Clipboard · localStorage"],
  [510, 240, 230, 70, "Contact form service", "optional (Formspree)"],
] as const;

// Arrows between box indexes
const links: [number, number][] = [
  [0, 1],
  [1, 2],
  [1, 3],
  [1, 4],
  [1, 5],
  [1, 6],
];

function edge(from: number, to: number) {
  const [fx, fy, fw, fh] = boxes[from];
  const [tx, ty, tw, th] = boxes[to];
  const forward = tx > fx;
  const x1 = forward ? fx + fw : fx;
  const x2 = forward ? tx : tx + tw;
  return { x1, y1: fy + fh / 2, x2, y2: ty + th / 2 };
}

function Diagram({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 760 330" role="img" aria-labelledby="arch-title arch-desc">
      <title id="arch-title">Portfolio website architecture</title>
      <desc id="arch-desc">
        The visitor opens a static React and TypeScript app. The app reads content from local files, reads public repositories
        from the GitHub API, uses browser features for speech, clipboard and saved settings, optionally posts the contact form to
        a form service, and a service worker caches the site for offline use.
      </desc>
      <defs>
        <marker id="arch-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-auto">
          <path d="M0 0 10 5 0 10z" fill="currentColor" />
        </marker>
      </defs>
      <g stroke="currentColor" strokeWidth="1.4" color="var(--color-accent)" fill="none">
        {links.map(([from, to]) => {
          const { x1, y1, x2, y2 } = edge(from, to);
          return <line key={`${from}-${to}`} x1={x1} y1={y1} x2={x2} y2={y2} markerEnd="url(#arch-arrow)" />;
        })}
      </g>
      {boxes.map(([x, y, w, h, title, sub]) => (
        <g key={title}>
          <rect x={x} y={y} width={w} height={h} rx="10" fill="var(--c141222)" stroke="var(--c665090)" />
          <text x={x + w / 2} y={y + 30} textAnchor="middle" fill="var(--color-paper)" fontSize="14" fontWeight="700">
            {title}
          </text>
          <text x={x + w / 2} y={y + 51} textAnchor="middle" fill="var(--color-muted)" fontSize="11.5">
            {sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function ArchitectureDiagram() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="diagram">
      <div className="diagram-scroll" tabIndex={0} role="group" aria-label="Architecture diagram, scrollable">
        <Diagram className="diagram-svg" />
      </div>
      <button type="button" className="button button-small" onClick={() => dialog.current?.showModal()}>
        <Icon name="diagonal" size={15} /> Expand diagram
      </button>
      <dialog ref={dialog} className="diagram-dialog" aria-label="Portfolio website architecture, enlarged">
        <button type="button" className="button button-small" onClick={() => dialog.current?.close()} autoFocus>
          <Icon name="close" size={15} /> Close
        </button>
        <div className="diagram-scroll" tabIndex={0} role="group" aria-label="Enlarged architecture diagram, scrollable">
          <Diagram className="diagram-svg diagram-svg-large" />
        </div>
      </dialog>
    </div>
  );
}
