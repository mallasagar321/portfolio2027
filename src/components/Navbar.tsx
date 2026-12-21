import { useEffect, useState } from "react";
import { profile } from "../portfolio";
import { navigation } from "../navigation";
import Icon from "./Icon";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import { useI18n } from "../i18n/I18nProvider";
import type { TranslationKey } from "../i18n/en";
import type { Theme } from "../hooks/useTheme";

type NavbarProps = {
  onOpenPalette: () => void;
  theme: Theme;
  onToggleTheme: () => void;
};

export default function Navbar({ onOpenPalette, theme, onToggleTheme }: NavbarProps) {
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");

  // Highlight the menu link that matches the current #section in the address bar
  useEffect(() => {
    const update = () => setActive(window.location.hash.slice(1).split("/")[0] || "home");
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  return (
    <header className="topbar">
      <div className="wrap nav-inner">
        <a
          className="brand"
          href="#home"
          aria-label={`${profile.name}, home`}
          onClick={() => setMenuOpen(false)}
        >
          <span className="brand-icon">
            <Icon name="code" size={19} />
          </span>
          <span>
            sagar<span className="brand-dot">.</span>malla
          </span>
        </a>
        <nav aria-label="Main" className="desktop-nav">
          {navigation.map(([, id]) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
              {t(`nav.${id}` as TranslationKey)}
            </a>
          ))}
        </nav>
        <a href="#contact" className="button button-small nav-contact">
          {t("nav.letsTalk")} <Icon name="diagonal" size={15} />
        </a>
        <LanguageToggle />
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <button
          type="button"
          className="icon-button palette-trigger"
          aria-label={t("nav.palette")}
          aria-keyshortcuts="Control+K Meta+K"
          title="Command menu (Ctrl + K)"
          onClick={onOpenPalette}
        >
          <Icon name="search" size={18} />
        </button>
        <button
          type="button"
          aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen(!menuOpen)}
          className="icon-button menu-toggle"
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
      </div>
      {menuOpen && (
        <nav id="mobile-nav" aria-label="Mobile" className="wrap mobile-nav">
          {[...navigation, ["Contact", "contact"]].map(([, id]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {t(`nav.${id}` as TranslationKey)}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
