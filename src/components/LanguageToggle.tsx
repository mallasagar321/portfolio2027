import { useI18n } from "../i18n/I18nProvider";

// Shows the language you would switch TO ("नेपाली" while the site is in English, and "EN" while it is in Nepali).
export default function LanguageToggle() {
  const { language, toggleLanguage, t } = useI18n();
  const visible = language === "en" ? "नेपाली" : "EN";
  return (
    <button
      type="button"
      className="icon-button lang-toggle"
      onClick={toggleLanguage}
      aria-label={`${visible}: ${t("lang.switch")}`}
      title={t("lang.switch")}
      lang={language === "en" ? "ne" : "en"}
    >
      {visible}
    </button>
  );
}
