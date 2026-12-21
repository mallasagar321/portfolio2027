import { contactForm, education, experience, profile, projects, skillGroups } from "./portfolio";

const schools = education
  .map(({ title, institution, location }) => `${title}: ${institution}, ${location}`)
  .join(". ");
const projectNames = projects.map(({ title }) => title).join(", ");
const socialNames = profile.socials
  .filter((social) => social.url && social.name !== "Email")
  .map(({ name }) => name)
  .join(", ");
const contact = `${profile.email ? `Sagar lists ${profile.email} as his contact email.` : "A public email address isn't listed."} ${socialNames ? `You'll find ${socialNames} links in Contact.` : ""} ${contactForm.endpoint ? "You can also send a message through the contact form." : "The contact form prepares a draft rather than sending it automatically."} A resume download is available in the hero and Contact sections.`;

export const tourStops = [
  {
    id: "home",
    label: "Home",
    text: `Hi, welcome to ${profile.name}’s portfolio! I’m your tour guide. Sagar is a Computer Engineering graduate from ${profile.location} with a focus on web applications. I’ll take you through his work and interests. You can pause or ask a question anytime.`,
  },
  {
    id: "about",
    label: "About Me",
    text: "Sagar likes following a problem from the interface people see to the systems that make it work. Web application development is his main focus, and he’s also interested in design, databases, connected devices, and AI.",
  },
  {
    id: "skills",
    label: "Technical Skills",
    text: "Here’s Sagar’s technical toolkit. On the frontend, it includes HTML, CSS, JavaScript, and React. He also lists programming languages, databases, UI and UX design, and foundations in software engineering, networking, cybersecurity, machine learning, and the Internet of Things.",
  },
  {
    id: "projects",
    label: "Featured Projects",
    text: `Here are Sagar’s featured projects: ${projectNames}. They cover online shopping, data management, connected devices, and machine learning. Open any project card for more details, or ask me about it by name.`,
  },
  {
    id: "technology",
    label: "AI & Technology",
    text: "Sagar is interested in adding AI to web applications where it can help, for instance by turning complex inputs into readable feedback. This section explains what he wants to explore and how it connects to the web.",
  },
  { id: "education", label: "Education", text: `Sagar’s education includes ${schools}.` },
  {
    id: "beyond",
    label: "Beyond the Code",
    text: "Outside of writing code, Sagar explores interface ideas in Figma and prototypes with connected hardware like E S P thirty-two and Arduino. The workspace image is an illustration.",
  },
  {
    id: "experience",
    label: "Experience",
    text: `This section highlights Sagar’s published experience. ${experience.map(({ summary }) => summary).join(" ")}`,
  },
  {
    id: "contact",
    label: "Contact",
    text: `We’ve made it to Contact. ${contact} Thanks for visiting!`,
  },
] as const;

const projectFacts = projects.map((project) => ({
  title: project.title,
  text: `${project.title} is a ${project.type.toLowerCase()}. ${project.summary} ${project.features.join(" ")}`,
}));

const skillFacts = skillGroups.map((group) => ({
  title: group.title,
  text: `For ${group.title}, the portfolio lists ${group.items.join(", ")}.`,
}));

// A future provider uses these published facts, not the DOM or private form input.
export const tourFacts = [
  ...tourStops.map(({ label, text }) => ({ title: label, text })),
  ...projectFacts,
  ...skillFacts,
];
export type TourAnswerProvider = (input: {
  question: string;
  facts: ReadonlyArray<{ title: string; text: string }>;
  signal: AbortSignal;
}) => Promise<string>;

export function portfolioAnswer(question: string): string {
  const text = question.toLowerCase();
  const has = (pattern: RegExp) => pattern.test(text);

  if (
    has(
      /\b(salary|phone|age|birthday|married|address|how old|years of experience|when did|what year|gpa|grades|currently work|current employer)\b/,
    )
  ) {
    return "I don’t have that information in the published portfolio.";
  }
  if (
    has(
      /\b(internship|internships|certification|certifications|awards?|accomplishments?|extracurricular)\b/,
    )
  ) {
    const matching = experience.filter(
      ({ category }) =>
        category !== "Academic projects" &&
        category
          .toLowerCase()
          .split(" ")
          .some((word) => word.length > 4 && text.includes(word.replace(/s$/, ""))),
    );
    return matching.length
      ? matching
          .map(({ title, organization, summary }) => `${title}, ${organization}. ${summary}`)
          .join(" ")
      : "The portfolio doesn’t list verified details for that yet.";
  }
  const selectedProject = has(/\borange|fruit|e-?commerce\b/)
    ? "orange-hub"
    : has(/\bblood|donor\b/)
      ? "blood-management"
      : has(/\bhospital\b/)
        ? "hospital-management"
        : has(/\baltitude|sickness\b/)
          ? "altitude"
          : undefined;
  if (selectedProject) {
    const index = projects.findIndex(({ id }) => id === selectedProject);
    const project = projects[index];
    if (!project) return "I don’t have that project in the published portfolio.";
    if (has(/\b(github|demo|source|repository)\b/)) {
      const links = [project.github ? "GitHub" : "", project.demo ? "a live demo" : ""].filter(
        Boolean,
      );
      return links.length
        ? `Open the ${project.title} card for ${links.join(" and ")}.`
        : `The portfolio doesn’t list a repository or live demo for ${project.title}.`;
    }
    return projectFacts[index].text;
  }
  if (has(/\b(contact|email|e-mail|reach|hire|linkedin|github|facebook|instagram)\b/)) {
    const requestedSocial = profile.socials.find(({ name }) => text.includes(name.toLowerCase()));
    if (requestedSocial) {
      return `Sagar’s ${requestedSocial.name} link is available in Contact.`;
    }
    return contact;
  }
  if (has(/\b(education|study|studied|school|university|degree|college|pdeu)\b/))
    return tourStops[5].text;
  if (has(/\b(from|country|located|nepal|nationality)\b/))
    return `Sagar is a Computer Engineering graduate from ${profile.location}.`;
  if (has(/\b(projects?|portfolio work|built)\b/))
    return `The featured projects are ${projectNames}. Ask me about any one by name.`;
  const skill = [
    /\b(frontend|react|html|css|javascript)\b/,
    /\b(programming|languages?|python|java|coding)\b/,
    /\b(databases?|mysql|mongodb|sql)\b/,
    /\b(figma|design|ui|ux)\b/,
    /\b(ai|ml|artificial intelligence|machine learning)\b/,
    /\b(software engineering|testing)\b/,
    /\b(cybersecurity|security)\b/,
    /\b(networks?|networking)\b/,
    /\b(iot|arduino|esp32|sensors?)\b/,
  ].findIndex(has);
  if (skill !== -1) return skillFacts[skill].text;
  if (has(/\b(skills?|technologies|tech stack|tools?)\b/)) return tourStops[2].text;
  if (has(/\b(experience|background|who is sagar|about sagar)\b/)) return tourStops[7].text;
  if (has(/\b(workspace|hobbies|experiments)\b/)) return tourStops[6].text;
  if (has(/^(hi|hello|hey)[!. ]*$/))
    return "Hello! Ask me about Sagar’s projects, skills, education, or how to get in touch.";
  return "I don’t see an answer to that in Sagar’s published portfolio. Try asking about a project by name, his technical skills, or his education.";
}
