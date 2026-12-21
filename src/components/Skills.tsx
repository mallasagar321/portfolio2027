import { useState } from "react";
import { skillGroups, skillLevels } from "../portfolio";
import { useI18n } from "../i18n/I18nProvider";
import Icon from "./Icon";
import SectionTitle from "./SectionTitle";

const ALL = "All";

export default function Skills() {
  const { t } = useI18n();
  const [selected, setSelected] = useState<string>(ALL);
  const visibleGroups = skillGroups.filter((group) => selected === ALL || group.title === selected);

  return (
    <section id="skills" className="page-section section-alt">
      <div className="wrap">
        <SectionTitle
          index="02"
          label={t("skills.label")}
          title={t("skills.title")}
          description={t("skills.description")}
        />

        <div className="filters skill-filters" role="group" aria-label={t("skills.filterLabel")}>
          {[ALL, ...skillGroups.map((group) => group.title)].map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={selected === name}
              onClick={() => setSelected(name)}
            >
              {name === ALL ? t("skills.all") : name}
            </button>
          ))}
        </div>

        <p className="skill-legend muted small-print">
          {t("skills.legend")}
          {([1, 2, 3] as const).map((level) => (
            <span key={level} className="skill-legend-item">
              <span className="skill-meter" data-level={level} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              {t(`skills.level${level}` as const)}
            </span>
          ))}
        </p>

        <div className="skill-grid" data-reveal>
          {visibleGroups.map(({ title, icon, items }) => (
            <article className="panel skill-card" key={title}>
              <span className="tile-icon">
                <Icon name={icon} />
              </span>
              <h3>{title}</h3>
              <ul className="skill-list">
                {items.map((item) => {
                  const level = skillLevels[item] ?? 2;
                  return (
                    <li key={item} className="skill-row">
                      <span className="skill-name">{item}</span>
                      <span className="skill-level">
                        <span className="skill-meter" data-level={level} aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                        <span className="sr-only">{t(`skills.level${level}` as const)}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
