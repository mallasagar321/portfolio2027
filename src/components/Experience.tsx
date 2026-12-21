import { experience, experienceCategories } from "../portfolio";
import { useI18n } from "../i18n/I18nProvider";
import SectionTitle from "./SectionTitle";
import Timeline from "./Timeline";

export default function Experience() {
  const { t } = useI18n();
  return (
    <section id="experience" className="page-section">
      <div className="wrap split">
        <div>
          <SectionTitle
            index="07"
            label={t("experience.label")}
            title={t("experience.title")}
            description={t("experience.description")}
          />
        </div>
        <div>
          <Timeline
            label={t("experience.label")}
            items={experience.map((item) => ({
              id: item.title,
              eyebrow: item.date ? `${item.category} / ${item.date}` : item.category,
              title: item.title,
              subtitle: item.organization,
              text: item.summary,
              icon: "layers",
            }))}
          />
          <ul className="tags timeline-unlisted" aria-label={t("experience.label")}>
            {experienceCategories
              .filter((category) => !experience.some((item) => item.category === category))
              .map((category) => (
                <li key={category}>{t("experience.notListed", { category })}</li>
              ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
