import { useEffect, useMemo, useState } from "react";
import { posts } from "../lib/posts";
import { renderMarkdown } from "../lib/markdown";
import { useI18n } from "../i18n/I18nProvider";
import Icon from "./Icon";
import SectionTitle from "./SectionTitle";

const ALL = "__all__";

function readSlug(): string | null {
  const match = /^#blog\/(.+)$/.exec(window.location.hash);
  return match ? decodeURIComponent(match[1]) : null;
}

function formatDate(iso: string, language: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(language === "ne" ? "ne-NP" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Blog() {
  const { t, language } = useI18n();
  const [category, setCategory] = useState(ALL);
  const [slug, setSlug] = useState<string | null>(readSlug);

  // The open post lives in the address (#blog/post-name) so it can be linked and shared.
  useEffect(() => {
    const onHash = () => {
      const next = readSlug();
      setSlug(next);
      if (next) document.getElementById("blog")?.scrollIntoView();
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const categories = useMemo(() => Array.from(new Set(posts.map((post) => post.category))), []);
  const visible = posts.filter((post) => category === ALL || post.category === category);
  const open = slug ? posts.find((post) => post.slug === slug) : undefined;

  return (
    <section id="blog" className="page-section section-alt">
      <div className="wrap">
        <SectionTitle
          index="08"
          label={t("blog.label")}
          title={t("blog.title")}
          description={t("blog.description")}
        />

        {slug ? (
          open ? (
            <article className="panel blog-post">
              <a className="text-link" href="#blog">
                <span className="icon-flipped">
                  <Icon name="arrow" size={16} />
                </span>
                {t("blog.back")}
              </a>
              <p className="eyebrow blog-meta">
                {open.category} / {formatDate(open.date, language)} /{" "}
                {t("blog.minRead", { n: open.minutes })}
              </p>
              <h3 className="blog-post-title">{open.title}</h3>
              <div className="blog-body">{renderMarkdown(open.body)}</div>
            </article>
          ) : (
            <p className="panel project-empty body-text">
              {t("blog.notFound")} <a href="#blog" className="text-link">{t("blog.back")}</a>
            </p>
          )
        ) : (
          <>
            <div className="filters skill-filters" role="group" aria-label={t("blog.label")}>
              {[ALL, ...categories].map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={category === name}
                  onClick={() => setCategory(name)}
                >
                  {name === ALL ? t("blog.all") : name}
                </button>
              ))}
            </div>
            {visible.length === 0 ? (
              <p className="panel project-empty body-text">{t("blog.empty")}</p>
            ) : (
              <div className="blog-grid" data-reveal>
                {visible.map((post) => (
                  <article key={post.slug} className="panel blog-card">
                    <p className="eyebrow">
                      {post.category} / {formatDate(post.date, language)}
                    </p>
                    <h3>{post.title}</h3>
                    <p className="body-text">{post.summary}</p>
                    <div className="blog-card-foot">
                      <span className="muted small-print">{t("blog.minRead", { n: post.minutes })}</span>
                      <a className="text-link" href={`#blog/${encodeURIComponent(post.slug)}`}>
                        {t("blog.readMore")} <Icon name="arrow" size={16} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
