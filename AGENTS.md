# figma-make-app

React + TypeScript + Pure CSS3 + Vite project running inside Figma Make. Tailwind CSS is not used.

This file is supplied as project instructions at the start of each task. Do not reread it before opening source.

## Development Server

A Vite development server is **already running** on `$PORT` (default 8443). You don't need to start it manually.

- Preview URL: The user can access the running app through the preview panel
- Hot reload: Changes to source files are reflected immediately

## Project Structure

This is the canonical project structure. Start with task-relevant files below. Only follow imports or inspect other files when required, when a documented path is missing, or when the repository contradicts this guide.

- `src/main.tsx` - React entrypoint; imports `src/index.css` and mounts `src/App.tsx` into the `#root` element
- `src/App.tsx` - Assembles the page from the section components in `src/components/`
- `src/portfolio.ts` - Editable portfolio content (profile, social links, skills, projects, education)
- `src/hooks/` - Reusable React hooks (typewriter, scroll reveal)
- `src/styles/` - Plain CSS files: `global.css` (tokens, reset, shared components) plus one file per area; `main.tsx` imports them in order
- `index.html` - Vite HTML shell containing the `#root` element and loading `src/main.tsx`
- `package.json` - Project dependencies and the Vite build, development, preview, and formatting scripts
- `vite.config.ts` - Vite configuration with React and Figma Make plugins plus the `@` alias for `src`
- `.mise.toml` - Toolchain versions for Node.js and pnpm

## Dependencies

- Runtime: React 19 and React DOM 19
- Styling: Pure CSS3 (no CSS framework)
- Build tooling: Vite 8, TypeScript 5.7, and `@vitejs/plugin-react`
- Formatting: oxfmt

## Styling

This project uses **plain CSS3** only. Do not add Tailwind, Bootstrap, or any other CSS framework, and avoid inline styles.

- Colors, fonts, radii and other shared values are CSS variables in `:root` at the top of `src/styles/global.css`.
- Shared building blocks (buttons, panels, tags) live in `global.css`; each area has its own file (`navbar.css`, `hero.css`, `social.css`, `projects.css`, `sections.css`, `contact.css`, `features.css`, `voice-tour.css`).
- New stylesheets must be imported in `src/main.tsx`. Import order matters: later files may refine earlier ones.
- Use descriptive class names and media queries (breakpoints: 1100px, 750px, 520px, 350px).

## Code quality

- Use double quotes for strings containing apostrophes (`"We're here to help"`), or escape them in single-quoted strings. An unescaped apostrophe in a single-quoted string breaks the build.
- Ensure JSX tags are closed and braces are balanced.
- Export components as default exports.
