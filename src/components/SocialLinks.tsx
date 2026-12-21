import { profile } from "../portfolio";
import Icon from "./Icon";

type SocialLinksProps = {
  // "icons": round icon-only buttons (hero). "labeled": icon + name (contact section).
  variant?: "icons" | "labeled";
};

// One component renders all five links from the data in src/portfolio.ts.
export default function SocialLinks({ variant = "icons" }: SocialLinksProps) {
  return (
    <ul className={`socials socials-${variant}`} aria-label="Social media and contact links">
      {profile.socials.map((social) => {
        // mailto: links open the mail app; every other link opens in a new tab.
        const isEmail = social.url.startsWith("mailto:");
        const label = isEmail
          ? `Send an email to ${profile.email}`
          : `${social.name} profile (opens in a new tab)`;

        return (
          <li key={social.name}>
            <a
              className="social-link"
              href={social.url}
              aria-label={label}
              title={social.name}
              target={isEmail ? undefined : "_blank"}
              rel={isEmail ? undefined : "noopener noreferrer"}
            >
              <Icon name={social.icon} size={variant === "icons" ? 19 : 17} />
              {variant === "labeled" && <span>{social.name}</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
