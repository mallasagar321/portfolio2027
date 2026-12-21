import { useMemo, useRef, useState } from "react";
import { categories, projects } from "../portfolio";
import type { Category, Project } from "../portfolio";
import GithubActivity from "./GithubActivity";
import { useI18n } from "../i18n/I18nProvider";
import type { TranslationKey } from "../i18n/en";
import Icon from "./Icon";
import ProjectDialog from "./ProjectDialog";
import ProjectPreview from "./ProjectPreview";
import SectionTitle from "./SectionTitle";

type ProjectsProps = {
  // The selected filter lives in App because the "AI & Technology" link can change it too.
  filter: Category;
  onFilterChange: (filter: Category) => void;
};

type SortMode = "featured" | "az" | "za" | "newest";

const allTechnologies = Array.from(new Set(projects.flatMap((item) => item.technologies))).sort(
  (a, b) => a.localeCompare(b),
);
const hasDates = projects.some((item) => item.date);

export default function Projects({ filter, onFilterChange }: ProjectsProps) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [technology, setTechnology] = useState("");
  const [sort, setSort] = useState<SortMode>("featured");
  const [project, setProject] = useState<Project | null>(null);
  const [view, setView] = useState<"overview" | "preview">("overview");
  // Remember which button opened the dialog so focus can return to it when it closes
  const trigger = useRef<HTMLButtonElement>(null);

  function openProject(item: Project, button: HTMLButtonElement, tab: "overview" | "preview") {
    trigger.current = button;
    setView(tab);
    setProject(item);
  }

  const visibleProjects = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list = projects.filter((item) => {
      if (filter !== "All projects" && !item.categories.includes(filter)) return false;
      if (technology && !item.technologies.includes(technology)) return false;
      const haystack = `${item.title} ${item.type} ${item.summary}`.toLowerCase();
      return words.every((word) => haystack.includes(word));
    });
    if (sort === "az") list.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "za") list.sort((a, b) => b.title.localeCompare(a.title));
    if (sort === "newest") list.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
    return list;
  }, [filter, query, technology, sort]);

  const filtersActive = filter !== "All projects" || query !== "" || technology !== "" || sort !== "featured";
  function clearFilters() {
    onFilterChange("All projects");
    setQuery("");
    setTechnology("");
    setSort("featured");
  }

  return (
    <section id="projects" className="page-section">
      <div className="wrap">
        <div className="section-top">
          <SectionTitle
            index="03"
            label={t("projects.label")}
            title={t("projects.title")}
            description={t("projects.description")}
          />
          <div className="filters" role="group" aria-label="Filter projects">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={filter === category}
                onClick={() => onFilterChange(category)}
              >
                {t(`cat.${category}` as TranslationKey)}
              </button>
            ))}
          </div>
        </div>
        <div className="project-tools">
          <label className="project-search">
            <span className="sr-only">{t("projects.search")}</span>
            <Icon name="search" size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("projects.searchPlaceholder")}
            />
          </label>
          <label className="project-select">
            <span>{t("projects.technology")}</span>
            <select value={technology} onChange={(event) => setTechnology(event.target.value)}>
              <option value="">{t("projects.allTech")}</option>
              {allTechnologies.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="project-select">
            <span>{t("projects.sort")}</span>
            <select value={sort} onChange={(event) => setSort(event.target.value as SortMode)}>
              <option value="featured">{t("projects.sortFeatured")}</option>
              <option value="az">{t("projects.sortAz")}</option>
              <option value="za">{t("projects.sortZa")}</option>
              {hasDates && <option value="newest">{t("projects.sortNewest")}</option>}
            </select>
          </label>
          <button
            type="button"
            className="button button-small"
            onClick={clearFilters}
            disabled={!filtersActive}
          >
            {t("projects.clear")}
          </button>
        </div>
        <p className="sr-only" role="status">
          {t("projects.shown", { n: visibleProjects.length })}
        </p>
        {visibleProjects.length === 0 && (
          <p className="panel project-empty body-text">{t("projects.empty")}</p>
        )}
        <div className="project-grid" data-reveal>
          {visibleProjects.map((item) => (
            <article className="panel project-card" key={item.id}>
              <ProjectPreview project={item} />
              <div className="project-copy">
                <p className="eyebrow">{item.type}</p>
                <h3>{item.title}</h3>
                <p className="body-text">{item.summary}</p>
                <ul className="tags">
                  {item.technologies.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
                <div className="actions project-actions">
                  <button
                    type="button"
                    className="button button-small"
                    aria-label={`View details for ${item.title}`}
                    onClick={(event) => openProject(item, event.currentTarget, "overview")}
                  >
                    {t("projects.details")} <Icon name="arrow" size={15} />
                  </button>
                  {item.demo ? (
                    <a
                      className="button button-small"
                      href={item.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t("projects.demo")} <Icon name="diagonal" size={15} />
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="button button-small"
                      aria-label={`View interface preview for ${item.title}`}
                      onClick={(event) => openProject(item, event.currentTarget, "preview")}
                    >
                      {t("projects.preview")} <Icon name="diagonal" size={15} />
                    </button>
                  )}
                  {item.github ? (
                    <a
                      className="button button-small"
                      href={item.github}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Icon name="github" size={15} /> GitHub
                    </a>
                  ) : (
                    <span title="Repository link not provided" className="source-unlisted">
                      <Icon name="github" size={15} /> {t("projects.noSource")}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
        <GithubActivity />
      </div>

      <ProjectDialog
        project={project}
        view={view}
        onViewChange={setView}
        onClose={() => {
          setProject(null);
          trigger.current?.focus();
        }}
      />
    </section>
  );
}
