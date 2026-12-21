import { profile } from "../portfolio";
import { useI18n } from "../i18n/I18nProvider";
import Icon from "./Icon";

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <p>
          © {new Date().getFullYear()} {profile.name} <span aria-hidden="true">/</span>{" "}
          {profile.location}
        </p>
        <a href="#home" className="text-link">
          {t("footer.top")}{" "}
          <span className="icon-flipped">
            <Icon name="down" size={16} />
          </span>
        </a>
      </div>
    </footer>
  );
}
