// Words typed one after another under the hero heading.
export const heroRoles = [
  "Full-stack web developer",
  "UI/UX designer",
  "Machine learning explorer",
  "IoT tinkerer",
] as const;

const email = "mallazsagar2063@gmail.com";

export const profile = {
  name: "Sagar Malla",
  location: "Nepal",
  role: "Computer Engineering Graduate",
  // Put your photograph at public/profile.webp. Until the file exists the site
  // automatically shows the illustrated placeholder instead.
  photo: "./profile.webp",
  // PDF kept in public/. Replace the file (same name) to update the download.
  resume: "./Sagar_Malla_Resume.pdf",
  email,
  socials: [
    { name: "GitHub", icon: "github", url: "https://github.com/mallasagar321" },
    {
      name: "LinkedIn",
      icon: "linkedin",
      url: "https://www.linkedin.com/in/sagar-malla-2b1a8627a/",
    },
    { name: "Email", icon: "mail", url: `mailto:${email}` },
    { name: "Instagram", icon: "instagram", url: "https://www.instagram.com/v_elvetedge/" },
    { name: "Facebook", icon: "facebook", url: "https://www.facebook.com/" },
  ],
} as const;

// Contact form delivery. With nothing configured the form only prepares a draft.
// Pick ONE service (both are free, neither needs a backend of your own) and set its variable in
// a .env file (local) or in your host's environment settings (production). See .env.example.
//   VITE_CONTACT_ENDPOINT  Formspree form URL, e.g. https://formspree.io/f/xxxxxxxx
//   VITE_WEB3FORMS_KEY     Web3Forms access key (a public key, safe to ship in the browser)
const web3formsKey: string = import.meta.env.VITE_WEB3FORMS_KEY ?? "";
export const contactForm: { endpoint: string; accessKey: string } = {
  endpoint:
    import.meta.env.VITE_CONTACT_ENDPOINT ||
    (web3formsKey ? "https://api.web3forms.com/submit" : ""),
  accessKey: web3formsKey,
};

export const skillGroups = [
  { title: "Frontend & Web", icon: "window", items: ["HTML", "CSS", "JavaScript", "React"] },
  { title: "Programming", icon: "code", items: ["C", "C++", "C#", "Java", "Python"] },
  { title: "Database Management", icon: "database", items: ["MySQL", "MongoDB"] },
  { title: "UI/UX Design", icon: "pen", items: ["Figma", "Wireframing", "Prototyping"] },
  { title: "AI / ML", icon: "spark", items: ["Machine Learning", "AI-powered applications"] },
  {
    title: "Software Engineering",
    icon: "layers",
    items: ["System design", "Testing fundamentals"],
  },
  {
    title: "Cybersecurity",
    icon: "shield",
    items: ["Security fundamentals", "Secure development"],
  },
  { title: "Computer Networks", icon: "network", items: ["Network fundamentals", "TCP/IP"] },
  { title: "Internet of Things", icon: "chip", items: ["ESP32", "Arduino"] },
] as const;

// How confident I am with each skill, on a 3-step scale (self-assessed, not a certification):
//   1 = Foundations (studied and used in coursework), 2 = Working knowledge, 3 = Confident
// Skills not listed here default to level 2. Edit these numbers to match your own honest view.
export const skillLevels: Record<string, 1 | 2 | 3> = {
  HTML: 3,
  CSS: 3,
  JavaScript: 3,
  React: 2,
  Python: 2,
  MySQL: 2,
  "Security fundamentals": 1,
  "Secure development": 1,
  "Network fundamentals": 1,
  "TCP/IP": 1,
  "Testing fundamentals": 1,
};

export const skillLevelLabels = { 1: "Foundations", 2: "Working knowledge", 3: "Confident" } as const;

export const categories = ["All projects", "Web", "Database", "AI & IoT"] as const;
export type Category = (typeof categories)[number];

export type Project = {
  id: string;
  title: string;
  type: string;
  categories: Exclude<Category, "All projects">[];
  summary: string;
  technologies: string[];
  features: string[];
  theme: string;
  preview?: "store" | "blood" | "hospital" | "altitude";
  screenshot?: string;
  github?: string;
  demo?: string;
  // Optional ISO date such as "2025-03" (when the project was built). Adding it to at least one
  // project turns on the "Newest first" sort option; without dates that option is hidden.
  date?: string;
};

export const projects: Project[] = [
  {
    id: "orange-hub",
    title: "Orange Hub",
    type: "Fruits E-commerce Website",
    categories: ["Web"],
    summary:
      "An online fruit store that makes it easy to browse fresh produce and go from discovery to checkout.",
    technologies: ["Web development", "Frontend", "E-commerce UI"],
    features: [
      "Browse a fruit catalog with clear product details.",
      "Add products to a shopping cart.",
      "Follow a responsive shopping and checkout flow.",
    ],
    theme: "orange",
    preview: "store",
  },
  {
    id: "blood-management",
    title: "Blood Management System",
    type: "Database Project",
    categories: ["Database"],
    summary:
      "A database project that brings donor records, blood stock, and requests into a single workflow.",
    technologies: ["Relational databases", "SQL", "Data modeling"],
    features: [
      "Organize donor profiles and blood group records.",
      "Track stock by blood group.",
      "Record and review blood requests.",
    ],
    theme: "rose",
    preview: "blood",
  },
  {
    id: "hospital-management",
    title: "Hospital Management System",
    type: "IoT and AI Minor Project",
    categories: ["AI & IoT"],
    summary:
      "An academic minor project exploring how connected devices and AI can support hospital management workflows.",
    technologies: ["IoT", "AI", "Sensor integration"],
    features: [
      "Bring sensor readings into a consolidated interface.",
      "Explore AI-assisted review with a human in the loop.",
      "Present operational information in a readable dashboard.",
    ],
    theme: "teal",
    preview: "hospital",
  },
  {
    id: "altitude",
    title: "High Altitude Sickness Detector",
    type: "Machine Learning Web Application",
    categories: ["Web", "AI & IoT"],
    summary:
      "A machine learning web project exploring how altitude-related inputs can be used to communicate potential risk.",
    technologies: ["Machine Learning", "Web application", "Data inputs"],
    features: [
      "Collect relevant inputs in a guided web form.",
      "Explore model-based risk classification.",
      "Present outputs for academic demonstration, not medical diagnosis.",
    ],
    theme: "blue",
    preview: "altitude",
  },
];

export const education = [
  {
    level: "UNDERGRADUATE",
    title: "B.Tech in Computer Engineering",
    institution: "Pandit Deendayal Energy University",
    location: "India",
  },
  {
    level: "SECONDARY EDUCATION",
    title: "Secondary School",
    institution: "Kalika Manavgyan Secondary School",
    location: "Butwal, Nepal",
  },
];

// Verified roles, certifications, activities and accomplishments (taken from the resume).
export const experience: {
  category: string;
  title: string;
  organization: string;
  summary: string;
  date?: string;
}[] = [
  {
    category: "Internships",
    title: "Computer Operator (College Intern)",
    organization: "PNL – Partnership for New Life (NGO)",
    date: "2024 · 2 months",
    summary:
      "Maintained digital data records, built structured spreadsheets and reporting scripts for record keeping, and resolved hardware and software issues for administrative IT.",
  },
  {
    category: "Certifications",
    title: "AWS Technical Essentials",
    organization: "Amazon Web Services Training & Certification",
    date: "Feb 2026",
    summary:
      "Completion certificate covering core AWS services (EC2, S3, IAM, VPC, RDS), cloud security and networking fundamentals.",
  },
  {
    category: "Academic projects",
    title: "Applied computer engineering",
    organization: "Selected project work",
    summary:
      "Developed projects across web applications, database design, connected devices, and machine learning.",
  },
  {
    category: "Extracurricular activities",
    title: "Scout, Scouts of Nepal",
    organization: "Secondary school level",
    date: "4 years",
    summary:
      "Active Scout for four years, including the 3rd International Jamboree of Nepal and community service such as cleanliness drives and disaster preparedness drills.",
  },
];

export const experienceCategories = [
  "Internships",
  "Certifications",
  "Extracurricular activities",
  "Accomplishments",
];
