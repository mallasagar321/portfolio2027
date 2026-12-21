---
title: How this portfolio is built
date: 2026-12-21
category: Projects
summary: The tools behind this site: React, TypeScript, Vite and plain CSS, and why I kept the stack small.
---
This portfolio is a static site built with **React**, **TypeScript** and **Vite**. All styling is plain CSS, with no CSS framework.

## Why keep it small

Every dependency adds weight and something to maintain. For a personal site, the browser already provides most of what I need:

- `IntersectionObserver` for scroll-reveal animations
- the Clipboard API for the copy-email button
- a native `<dialog>` element for the command menu
- `localStorage` to remember the theme and language

## Content lives in one place

Projects, skills, education and experience are plain data in `src/portfolio.ts`. Components read from that file, so updating the site usually means editing text rather than markup.

## What I would like to learn next

Adding a real backend for the voice assistant, and measuring performance with Lighthouse on the deployed site.
