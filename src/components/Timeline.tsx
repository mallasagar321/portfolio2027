import Icon from "./Icon";
import type { IconName } from "./Icon";

export type TimelineItem = {
  id: string;
  eyebrow: string; // small label above the title, e.g. category and date
  title: string;
  subtitle?: string;
  text?: string;
  location?: string;
  icon: IconName;
};

// A vertical timeline: a line down the left with a dot and card for each entry.
// Entries fade in as they scroll into view (data-reveal, handled by useReveal).
export default function Timeline({ items, label }: { items: TimelineItem[]; label: string }) {
  return (
    <ol className="timeline" aria-label={label}>
      {items.map((item) => (
        <li key={item.id} className="timeline-item" data-reveal>
          <span className="timeline-dot" aria-hidden="true">
            <Icon name={item.icon} size={16} />
          </span>
          <article className="panel timeline-card">
            <p className="eyebrow">{item.eyebrow}</p>
            <h3>{item.title}</h3>
            {item.subtitle && <p className="muted">{item.subtitle}</p>}
            {item.text && <p className="body-text milestone-summary">{item.text}</p>}
            {item.location && (
              <p className="milestone-location">
                <Icon name="pin" size={15} />
                {item.location}
              </p>
            )}
          </article>
        </li>
      ))}
    </ol>
  );
}
