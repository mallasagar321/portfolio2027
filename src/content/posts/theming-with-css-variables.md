---
title: Theming a website with CSS variables
date: 2026-12-21
category: Programming
summary: How one set of CSS variables gives the site both a dark and a light theme.
---
A theme is a set of colors. If every color in a stylesheet is a CSS variable, switching theme means swapping the variable values.

```css
:root {
  --surface: #11111c;
}

:root[data-theme="light"] {
  --surface: #ececf5;
}
```

The theme is stored as a `data-theme` attribute on the `<html>` element. A tiny script in `index.html` sets it **before** the page paints, which avoids a flash of the wrong theme.

## Things to remember

1. Save the visitor's choice in `localStorage`, and fall back to their system setting.
2. Respect `prefers-reduced-motion` when animating the change.
3. Check text contrast in both themes.
