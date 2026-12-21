import { useState } from "react";
import { heroRoles, profile } from "../portfolio";
import { useTypewriter } from "../hooks/useTypewriter";
import { useI18n } from "../i18n/I18nProvider";
import Icon from "./Icon";
import SocialLinks from "./SocialLinks";

type HeroProps = {
  // Called when the visitor presses "Start AI Tour"; App passes the voice tour's start().
  onStartTour: (button: HTMLElement) => void;
};

const focusAreas = [
  ["code", "hero.focus1"],
  ["pen", "hero.focus2"],
  ["spark", "hero.focus3"],
] as const;

export default function Hero({ onStartTour }: HeroProps) {
  // If public/profile.webp is missing (or fails to load) we fall back to the placeholder.
  const { t } = useI18n();
  const [photoFailed, setPhotoFailed] = useState(false);
  const hasPhoto = Boolean(profile.photo) && !photoFailed;
  const typedRole = useTypewriter(heroRoles);

  return (
    <>
      <section id="home" className="hero">
        <div className="wrap hero-layout">
          <div className="hero-text">
            <p className="status">
              <span /> {t("hero.status")}
            </p>
            <p className="hero-intro">
              {t("hero.hi")} <strong>{profile.name}</strong>
            </p>
            <h1>
              {t("hero.line1")}
              <span>{t("hero.line2")}</span>
            </h1>
            <p className="hero-role">
              <span className="hero-role-prompt" aria-hidden="true">
                &gt;
              </span>
              {/* Screen readers get the full list once instead of every typed letter */}
              <span className="sr-only">{heroRoles.join(", ")}</span>
              <span aria-hidden="true">{typedRole}</span>
              <span className="typed-caret" aria-hidden="true" />
            </p>
            <p className="hero-description">
              {t("hero.description")}
            </p>
            <div className="actions hero-actions">
              <a href="#projects" className="button button-primary">
                {t("hero.viewProjects")} <Icon name="diagonal" size={18} />
              </a>
              <a href="#contact" className="button">
                <Icon name="mail" size={17} /> {t("hero.contact")}
              </a>
              <a href={profile.resume} download className="button">
                <Icon name="download" size={17} /> {t("hero.resume")}
              </a>
              <button
                type="button"
                className="button voice-hero-button"
                onClick={(event) => onStartTour(event.currentTarget)}
              >
                <Icon name="spark" size={17} /> {t("hero.tour")}
              </button>
            </div>
            <SocialLinks variant="icons" />
          </div>
          <figure className="hero-visual">
            <div className="portrait-frame">
              <span className="corner corner-tl" />
              <span className="corner corner-tr" />
              <span className="corner corner-bl" />
              <span className="corner corner-br" />
              <div className="portrait-top">
                <span>
                  <i /> PROFILE / 01
                </span>
                <span>SM — NP</span>
              </div>
              <div className={hasPhoto ? "portrait-image portrait-image-photo" : "portrait-image"}>
                <img
                  className={hasPhoto ? "real-photo" : ""}
                  src={hasPhoto ? profile.photo : "./profile-placeholder.webp"}
                  width="850"
                  height="850"
                  fetchPriority="high"
                  onError={() => setPhotoFailed(true)}
                  alt={
                    hasPhoto
                      ? `Portrait photograph of ${profile.name}`
                      : "Illustrated profile placeholder with a violet silhouette in an orbital frame"
                  }
                />
              </div>
              <figcaption className="portrait-data">
                <div>
                  <strong>{profile.name}</strong>
                  <span>{profile.role}</span>
                </div>
                <span className="location">
                  <Icon name="pin" size={15} /> {profile.location}
                </span>
              </figcaption>
            </div>
            <div className="image-meta" aria-hidden="true">
              <span>NEPAL &nbsp; / &nbsp; UTC+05:45</span>
              <span>FIG. 01 — PROFILE</span>
            </div>
          </figure>
        </div>
      </section>

      <div className="focus-strip">
        <div className="wrap strip-inner">
          <span className="strip-label">{t("hero.focus")}</span>
          {focusAreas.map(([icon, key]) => (
            <span key={key} className="strip-item">
              <Icon name={icon} size={17} />
              {t(key)}
            </span>
          ))}
          <a href="#about" aria-label="Scroll to About Me" className="strip-scroll">
            <span>{t("hero.explore")}</span>
            <Icon name="down" size={16} />
          </a>
        </div>
      </div>
    </>
  );
}
