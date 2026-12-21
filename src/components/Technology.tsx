import Icon from "./Icon";
import SectionTitle from "./SectionTitle";

type TechnologyProps = {
  // Lets the "See my AI & IoT projects" link pre-select that project filter.
  onShowAiProjects: () => void;
};

const aiStack = [
  ["window", "01", "Web interface"],
  ["database", "02", "Structured inputs"],
  ["spark", "03", "Intelligent feedback"],
] as const;

export default function Technology({ onShowAiProjects }: TechnologyProps) {
  return (
    <section id="technology" className="page-section section-alt">
      <div className="wrap">
        <div className="panel ai-panel" data-reveal>
          <div>
            <SectionTitle
              index="04"
              label="AI & TECHNOLOGY"
              title="Useful intelligence, thoughtfully integrated."
            />
            <p className="body-text section-copy">
              I’m interested in adding AI where it genuinely improves a web application: turning
              complex inputs into readable feedback, helping people interpret information, and
              making the next step clear.
            </p>
            <a href="#projects" onClick={onShowAiProjects} className="text-link">
              See my AI & IoT projects <Icon name="arrow" size={16} />
            </a>
          </div>
          <ol className="ai-stack">
            {aiStack.map(([icon, number, label]) => (
              <li key={number}>
                <span className="tile-icon">
                  <Icon name={icon} size={18} />
                </span>
                <strong>{label}</strong>
                <small>{number}</small>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
