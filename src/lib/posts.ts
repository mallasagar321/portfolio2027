// Blog posts are Markdown files in src/content/posts/. To add a post, create a new .md file there:
//
//   ---
//   title: My post title
//   date: 2026-12-31
//   category: Programming        (Programming | AI | Machine Learning | Projects | Learning)
//   summary: One sentence shown on the post card.
//   ---
//   Your Markdown text…
//
// The file name (without .md) becomes the post's address: #blog/<file-name>.

export type Post = {
  slug: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  body: string;
  minutes: number;
};

const files = import.meta.glob("../content/posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function parse(path: string, raw: string): Post {
  const slug = path.split("/").pop()!.replace(/\.md$/, "");
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw.replace(/\r\n/g, "\n"));
  const meta: Record<string, string> = {};
  const body = match ? match[2] : raw;
  if (match) {
    for (const line of match[1].split("\n")) {
      const separator = line.indexOf(":");
      if (separator > 0) meta[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
    }
  }
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: meta.title ?? slug,
    date: meta.date ?? "",
    category: meta.category ?? "Learning",
    summary: meta.summary ?? "",
    body,
    minutes: Math.max(1, Math.round(words / 200)),
  };
}

export const posts: Post[] = Object.entries(files)
  .map(([path, raw]) => parse(path, raw))
  .sort((a, b) => b.date.localeCompare(a.date));
