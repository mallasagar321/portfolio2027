// "Currently building / learning" widget. Edit this one file to update the widget; no component changes needed.
export type NowTab = { id: string; label: string; items: string[] };

export const nowTabs: NowTab[] = [
  {
    id: "building",
    label: "Building",
    items: [
      "This portfolio: theme switching, English/Nepali, a Markdown learning log and offline support.",
      "A machine learning web project on altitude sickness (AMS) risk for trekkers in Nepal.",
    ],
  },
  {
    id: "learning",
    label: "Learning",
    items: ["React with TypeScript", "Machine learning fundamentals", "Web performance and accessibility"],
  },
  {
    id: "goals",
    label: "Goals",
    items: [
      "Deploy the portfolio and measure it with Lighthouse.",
      "Connect a trained model to the altitude sickness demo.",
      "Add a secure backend for the AI voice assistant.",
    ],
  },
  {
    id: "done",
    label: "Recently done",
    items: [
      "Light/dark theme with a saved preference",
      "Project search, filters and sorting",
      "Vertical education and experience timeline",
      "Markdown learning log",
      "English and Nepali interface",
      "Installable, offline-capable PWA",
    ],
  },
];
