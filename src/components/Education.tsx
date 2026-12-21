import { education } from "../portfolio";
import { useI18n } from "../i18n/I18nProvider";
import SectionTitle from "./SectionTitle";
import Timeline from "./Timeline";

export default function Education() {
  const { t } = useI18n();
  return (
    <section id="education" className="page-section">
      <div className="wrap">
        <SectionTitle index="05" label={t("education.label")} title={t("education.title")} />
        <Timeline
          label={t("education.label")}
          items={education.map((item) => ({
            id: item.institution,
            eyebrow: item.level,
            title: item.title,
            subtitle: item.institution,
            location: item.location,
            icon: "education",
          }))}
        />
      </div>
    </section>
  );
}
