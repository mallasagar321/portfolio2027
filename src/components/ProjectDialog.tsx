import { useEffect, useRef } from "react";
import type { Project } from "../portfolio";
import Icon from "./Icon";
import ProjectPreview from "./ProjectPreview";

type ProjectDialogProps = {
  project: Project | null;
  view: "overview" | "preview";
  onViewChange: (view: "overview" | "preview") => void;
  onClose: () => void;
};

// Project details in a native <dialog>. The browser provides the dark backdrop,
// focus trapping and the Esc key; we only call showModal() and close().
export default function ProjectDialog({ project, view, onViewChange, onClose }: ProjectDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (project && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [project]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="project-title"
      onClose={onClose}
      onClick={(event) => {
        // Clicking the dark backdrop (the dialog element itself) closes it
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
      className="project-dialog"
    >
      {project && (
        <div className="dialog-content">
          <div className="dialog-header">
            <p className="eyebrow">{project.type}</p>
            <button
              type="button"
              className="icon-button"
              aria-label="Close project details"
              onClick={() => dialog.current?.close()}
            >
              <Icon name="close" />
            </button>
          </div>
          <h2 id="project-title">{project.title}</h2>
          <div className="filters" role="group" aria-label="Project view">
            <button
              type="button"
              aria-pressed={view === "overview"}
              onClick={() => onViewChange("overview")}
            >
              Overview
            </button>
            <button
              type="button"
              aria-pressed={view === "preview"}
              onClick={() => onViewChange("preview")}
            >
              Interface preview
            </button>
          </div>
          {view === "overview" ? (
            <>
              <p className="body-text">{project.summary}</p>
              <h3>Project features</h3>
              <ul className="features">
                {project.features.map((feature) => (
                  <li key={feature}>
                    <Icon name="check" size={16} />
                    {feature}
                  </li>
                ))}
              </ul>
              <ul className="tags">
                {project.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <ProjectPreview project={project} />
              {!project.screenshot && (
                <p className="muted small-print">
                  Illustrative mockup, not a screenshot or live demo.
                </p>
              )}
            </>
          )}
          <div className="actions">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-small"
              >
                <Icon name="github" size={16} /> GitHub
              </a>
            )}
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-small"
              >
                Live demo <Icon name="diagonal" size={15} />
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
