import { useI18n } from "../i18n/I18nProvider";
import Icon from "./Icon";
import SectionTitle from "./SectionTitle";

const glanceRows = [
  ["code", "about.focusLabel", "about.focusValue"],
  ["layers", "about.interestsLabel", "about.interestsValue"],
  ["pin", "about.fromLabel", "about.fromValue"],
] as const;

export default function About() {
  const { t } = useI18n();
  return (
    <section id="about" className="page-section">
      <div className="wrap split">
        <div>
          <SectionTitle index="01" label={t("about.label")} title={t("about.title")} />
          <p className="body-text section-copy">{t("about.p1")}</p>
          <p className="body-text section-copy">{t("about.p2")}</p>
        </div>
        <div className="panel glance" data-reveal>
          <p className="eyebrow">
            <span>//</span> {t("about.glance")}
          </p>
          {glanceRows.map(([icon, label, value]) => (
            <div className="glance-row" key={label}>
              <span className="tile-icon">
                <Icon name={icon} size={19} />
              </span>
              <div>
                <small>{t(label)}</small>
                <strong>{t(value)}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
