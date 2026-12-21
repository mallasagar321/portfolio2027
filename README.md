# Sagar Malla · Portfolio

A static portfolio website built with **React + TypeScript + Pure CSS3 + Vite**.
No CSS framework (Tailwind, Bootstrap, Material UI…) is used.

## Run it

```bash
pnpm install
pnpm dev      # development server
pnpm build    # production build in dist/
```

## Project structure

```
src/
  components/      One React component per section (Navbar, Hero, About, Skills, Projects,
                   Technology, Education, Beyond, Experience, Contact, Footer) plus small
                   shared pieces (Icon, SectionTitle, SocialLinks, ProjectPreview, ProjectDialog)
  hooks/           Reusable React hooks: useTypewriter, useReveal (+ a reduced-motion helper)
  navigation.ts    Section list shared by the navbar and the command menu
  styles/          Plain CSS: global.css (variables, reset, shared buttons/cards) and one file per area
  portfolio.ts     All editable content (profile, social links, skills, projects, education)
  VoiceTour.tsx    Voice tour component      tourContent.ts  Tour stops and Q&A
  App.tsx          Assembles the sections    main.tsx        Entry point, imports the CSS files
public/            Images (profile photo, project and workspace images, favicon)
```

## Stand-out features

| Feature | Where | How it works |
|---|---|---|
| Typed role line | `hooks/useTypewriter.ts`, `Hero.tsx` | A timer types and deletes the words in `heroRoles` (`portfolio.ts`) |
| Scroll reveal | `hooks/useReveal.ts`, `features.css` | `IntersectionObserver` adds `.is-visible` to elements marked `data-reveal`; CSS animates them |
| Progress bar + back to top | `ScrollControls.tsx` | Scroll position becomes a CSS variable that scales the bar |
| Command menu (Ctrl/Cmd + K) | `CommandPalette.tsx` | Native `<dialog>`, filter-as-you-type list, arrow keys and Enter |
| Live GitHub repositories | `GithubActivity.tsx` | Reads the public GitHub API for the username in your GitHub link, caches it for 10 minutes, and hides itself if it fails |

All animations switch off for visitors who enable "reduce motion" in their operating system.

## Editing the content

- **Profile photo:** save your photograph as `public/profile.webp`. `profile.photo` in `src/portfolio.ts` already points to it. Until the file exists, the site shows the illustrated placeholder.
- **Social links and email:** edit `profile.socials` and `email` in `src/portfolio.ts`. Links open in a new tab; the email link uses `mailto:`.
- **Projects:** add an entry to `projects` with a unique `id`. Set `screenshot`, `github` and `demo` to replace the illustrative preview and show the verified source and live-demo links.
- **Experience:** add verified roles, certifications, activities and achievements to `experience`. Use the categories `Internships`, `Certifications`, `Extracurricular activities` or `Accomplishments` so they are not shown as "not listed".
- **Resume:** replace `public/Sagar_Malla_Resume.pdf` with your latest PDF (keep the file name). The Resume buttons in the hero and Contact sections download it.
- **Colors and fonts:** change the CSS variables at the top of `src/styles/global.css`.
- **Title, description, favicon:** edit `index.html`.

## Contact form (sends real e-mail)

The form posts to a form service that forwards each message to your inbox, so the site stays 100% static and you need no server of your own. Choose ONE service (both have a free plan):

| Service | Setup | Variable |
|---|---|---|
| [Formspree](https://formspree.io) | Create a form, copy its URL (`https://formspree.io/f/xxxxxxxx`) | `VITE_CONTACT_ENDPOINT` |
| [Web3Forms](https://web3forms.com) | Enter your e-mail, they mail you an access key | `VITE_WEB3FORMS_KEY` |

1. Copy `.env.example` to `.env` and fill in ONE variable. For a deployed site add the same variable in your host's settings (Netlify, Vercel, Cloudflare Pages…).
2. Rebuild (`pnpm build`). Vite bakes the value in at build time. Both values are safe to be public; they are not passwords.
3. The button changes from "Prepare Message" to "Send Message". Confirm the first message in the service's dashboard (Formspree asks you to verify your e-mail once).

Built in: a hidden spam-trap field, a 15 second timeout, clear success and error messages, and a fallback draft (open in e-mail app, copy, download) whenever sending fails. With no variable set the form only prepares a draft and sends nothing.

## Voice tour

- Edit tour stops and portfolio Q&A in `src/tourContent.ts`. The built-in answerer uses published portfolio content and says when something is not listed. It does not use an external AI model.
- Narration uses browser speech synthesis and the best available English voice on the visitor’s device. The microphone requires an explicit action and permission. Speech recognition depends on browser support, a secure context, and microphone access in the hosting frame, and the browser may use its speech service. Captions and typed questions are available without microphone access.
- `VoiceTour` accepts an optional `answerProvider` of type `TourAnswerProvider`. To connect a model, implement the provider through a server endpoint that grounds answers in `tourFacts` and declines unsupported questions. Keep provider secrets server-side. Narration is isolated in `narrate` for replacing browser playback with a consent-aware streaming voice provider later. No external model, provider credentials, or streaming voice service is configured.

## Hosting

Run `pnpm build` and deploy `dist/` to a static host. Configure a custom domain and DNS with that host.

## Phase 2 features

| Feature | Where | Notes |
|---|---|---|
| Light/dark theme | `hooks/useTheme.ts`, `styles/theme.css` | Every colour is a `--c<hex>` variable; the light palette is in `theme.css` |
| Project search, technology filter, sort, clear | `Projects.tsx` | "Newest first" appears only after you add `date: "2026-03"` to a project in `portfolio.ts` |
| Vertical timeline | `Timeline.tsx` (used by Education and Experience) | Reads `education` and `experience` from `portfolio.ts` |
| Learning Log (Markdown blog) | `Blog.tsx`, `lib/posts.ts`, `lib/markdown.tsx`, `content/posts/*.md` | Add a post by creating a `.md` file with a `title`, `date`, `category` and `summary` header; open posts at `#blog/<file-name>` |
| English / Nepali | `i18n/en.ts`, `i18n/ne.ts`, `i18n/I18nProvider.tsx` | Navigation, headings, buttons and form labels are translated. Project, education and experience text, the AI & Tech and Beyond the Code sections, the GitHub block and the voice tour are still English |
| PWA | `public/manifest.webmanifest`, `public/sw.js`, `pwa/usePwa.ts`, `PwaStatus.tsx` | Active in production builds only (`pnpm build`, then `pnpm preview`). Change `CACHE_VERSION` in `sw.js` when you edit it |

## Phase 3 features (so far)

| Feature | Where | Notes |
|---|---|---|
| Currently building / learning widget | `content/now.ts`, `NowBuilding.tsx` | Edit `now.ts` only; the widget updates itself |
| Architecture diagram (this site) | `ArchitectureDiagram.tsx` | SVG with a text description for screen readers and an expand button. It draws how this site is actually built |
| Altitude sickness demo | `content/altitude.ts`, `AltitudePredictor.tsx` | Validated form that calls YOUR model endpoint. Not connected until `VITE_AMS_API_URL` is set; it never simulates a prediction. Request and response format is written at the top of `altitude.ts`. The input fields there are placeholders to match to your model |
| Command palette | `CommandPalette.tsx` | Ctrl/Cmd + K, arrow keys, Enter, Esc (already existed; tested) |

Not done yet: the AI-powered voice assistant (needs a backend and an API key) and diagrams for the individual projects (needs their real architecture).

## Responsive design (`styles/responsive.css`)

Loaded last, so it refines the other stylesheets. Breakpoints: 1100px, 750px, 520px, 350px.

- Every button, link, filter chip and form field is at least 44 x 44 px on touch screens; form text is 16px so iPhones do not zoom in on focus.
- Header fits on a 320px phone (the search button hides below 360px; Ctrl/Cmd + K still works on keyboards).
- `100dvh` instead of `100vh`, notch/safe-area padding (`viewport-fit=cover`), no sticky hover lift on touch screens.
- Larger small-caps labels and tags on phones, readable line length on tablets and desktops, wider content on screens 1600px and up.
- Landscape phones no longer force a 560px+ hero; wide blog tables and code scroll inside the article.
