import type { Project } from "../portfolio";
import Icon from "./Icon";

// Card cover: a real screenshot when one is set in portfolio.ts, otherwise an
// illustrative mock-up drawn with plain HTML/CSS/SVG (labelled "INTERFACE MOCKUP").
export default function ProjectPreview({ project }: { project: Project }) {
  if (project.screenshot)
    return (
      <div className={`project-cover ${project.theme}`}>
        <img
          className="project-shot"
          src={project.screenshot}
          loading="lazy"
          alt={`${project.title} application screenshot`}
        />
      </div>
    );
  const isStore = project.preview === "store";
  const isAltitude = project.preview === "altitude";
  const panels =
    project.preview === "blood"
      ? [
          ["A+", "Units available"],
          ["O−", "Priority group"],
          ["AB+", "Donor records"],
        ]
      : [
          ["01", "Device connected"],
          ["98%", "Sample reading"],
          ["Live", "Device status"],
        ];
  return (
    <div className={`project-cover ${project.theme}`}>
      {project.preview ? (
        <div className="mock-browser" aria-hidden="true">
          <div className="mock-toolbar">
            <i />
            <i />
            <i />
            <span>{project.id.replaceAll("-", " ")}</span>
          </div>
          {isStore ? (
            <div className="store-mock">
              <div>
                <b>
                  ORANGE HUB<span>®</span>
                </b>
                <strong>
                  Good fruit.
                  <br />
                  Good days.
                </strong>
                <small>Fresh picks for every season.</small>
                <em>Shop the harvest ↗</em>
              </div>
              <img src="./orange-hub.webp" loading="lazy" alt="" />
            </div>
          ) : isAltitude ? (
            <div className="altitude-mock">
              <div>
                <b>ALTITUDE LAB</b>
                <strong>
                  High altitude
                  <br />
                  risk overview
                </strong>
                <div className="mock-input">
                  Elevation <span>Sample input</span>
                </div>
                <div className="mock-input">
                  Oxygen saturation <span>Sample input</span>
                </div>
              </div>
              <svg viewBox="0 0 160 124" fill="none" aria-hidden="true">
                <path
                  d="M6 106 54 46l21 27 29-50 51 83Z"
                  fill="#5869db"
                  fillOpacity=".25"
                  stroke="#9ca7ff"
                />
                <path d="m42 61 12-15 21 27 29-50 17 28-17-6-11 8M6 106h149" stroke="#a7b7ff" />
                <circle cx="63" cy="24" r="11" fill="#aab4ff" fillOpacity=".7" />
              </svg>
            </div>
          ) : (
            <div className="mock-dashboard">
              <aside>
                <Icon name={project.preview === "blood" ? "drop" : "pulse"} size={15} />
                <i />
                <i />
                <i />
                <i />
              </aside>
              <div className="mock-dashboard-content">
                <strong>
                  {project.preview === "blood" ? "Inventory overview" : "Patient monitoring"}
                </strong>
                <div className="mini-panels">
                  {panels.map(([value, label]) => (
                    <div key={label}>
                      <b>{value}</b>
                      <small>{label}</small>
                    </div>
                  ))}
                </div>
                {project.preview === "blood" ? (
                  <div className="mock-table">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                ) : (
                  <svg className="mini-chart" viewBox="0 0 250 45" preserveAspectRatio="none">
                    <path
                      d="M0 33h25l10-5 12 5 10-15 11 23 15-10H119l9-4 13 5 14-19 10 23 16-6h29l6-7 13 8h21"
                      fill="none"
                      stroke="#67d9bf"
                      strokeWidth="1.5"
                    />
                  </svg>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <Icon name="window" size={40} />
      )}
      <span className="preview-label">
        {project.preview ? "INTERFACE MOCKUP" : "PROJECT PREVIEW"}
      </span>
    </div>
  );
}
