type SectionTitleProps = {
  index: string;
  label: string;
  title: string;
  description?: string;
};

// Numbered heading used at the top of every section ("01 // ABOUT ME" + title).
export default function SectionTitle({ index, label, title, description }: SectionTitleProps) {
  return (
    <div className="section-title" data-reveal>
      <p className="eyebrow">
        <span>{index} //</span> {label}
      </p>
      <h2>{title}</h2>
      {description && <p className="body-text section-description">{description}</p>}
    </div>
  );
}
