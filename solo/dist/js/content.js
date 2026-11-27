/* ============================================================
   SOLO — editable content. Everything marked PLACEHOLDER is
   intentionally generic: replace it with real information.
   No qualifications, clients or achievements are claimed here.
   ============================================================ */

export const site = {
  email: "hello@example.com",            // PLACEHOLDER — your real email
  /* Optional: a Formspree/Getform/your-API endpoint that accepts JSON POST.
     Leave "" to use the honest fallback (opens the visitor's email app). */
  formEndpoint: "",
  roles: ["Developer", "Digital Creator", "Designer", "Creative Mind", "Technology Enthusiast"],
  // PLACEHOLDER URLs — "#" means "not set yet" and the icon is hidden.
  socials: [
    { id: "github",    label: "GitHub",    url: "", icon: "i-github" },
    { id: "x",         label: "X",         url: "", icon: "i-x" },
    { id: "linkedin",  label: "LinkedIn",  url: "", icon: "i-in" },
    { id: "instagram", label: "Instagram", url: "", icon: "i-ig" },
    { id: "youtube",   label: "YouTube",   url: "", icon: "i-yt" },
  ],
};

export const aboutCards = [
  { title: "Developer Identity", text: "I build interfaces end to end — structure, style, motion and logic — with an eye for performance and accessibility. [Edit: your real stack and focus.]" },
  { title: "Creative Philosophy", text: "Interfaces should feel alive without getting in the way. Every animation needs a reason; every detail should earn its place." },
  { title: "Digital Interests", text: "Interactive web, generative visuals, sound design, emerging tech. [Edit: add your real interests.]" },
  { title: "Currently Exploring", text: "[Edit: what you are learning or building right now.]" },
];

/* level: 0–100. Leave undefined to show a descriptive card with no meter. */
export const skills = [
  { name: "Frontend Development", icon: "code", text: "Semantic, accessible, performant interfaces built with modern HTML, CSS and JavaScript." },
  { name: "Web Design", icon: "layout", text: "Layout, typography and colour systems that stay consistent from phone to ultra-wide." },
  { name: "UI/UX Design", icon: "cursor", text: "Interaction flows and micro-feedback that make products feel intuitive." },
  { name: "Creative Development", icon: "spark", text: "Canvas, shaders and motion that turn static pages into experiences." },
  { name: "Interactive Experiences", icon: "orbit", text: "Scroll storytelling, pointer-reactive scenes and playful UI." },
  { name: "Digital Creativity", icon: "wand", text: "Visual identity, sound and concept work that ties a project together." },
];

export const stack = ["HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Vite", "Node.js", "Canvas / WebGL", "GSAP", "Figma", "Git", "Capacitor"]; // PLACEHOLDER — keep what you really use

export const projects = [
  { id: "p1", kind: "Web Experience", title: "Project One", big: true,
    desc: "A placeholder for your flagship project: an immersive, story-driven web experience.",
    tags: ["JavaScript", "Canvas", "GSAP"], url: "", seed: 1,
    points: ["[Edit: the problem you solved]", "[Edit: your role and the outcome]", "[Edit: what you are proud of]"] },
  { id: "p2", kind: "Interface Design", title: "Project Two",
    desc: "Placeholder: a design-system-driven dashboard with themes and motion.",
    tags: ["React", "TypeScript", "Design System"], url: "", seed: 2,
    points: ["[Edit: goals]", "[Edit: highlights]"] },
  { id: "p3", kind: "Creative Coding", title: "Project Three",
    desc: "Placeholder: a generative visual toy driven by pointer and sound.",
    tags: ["WebGL", "Web Audio"], url: "", seed: 3,
    points: ["[Edit: concept]", "[Edit: technique]"] },
  { id: "p4", kind: "Mobile-Ready PWA", title: "Project Four",
    desc: "Placeholder: an installable app-like experience with offline support.",
    tags: ["PWA", "Capacitor"], url: "", seed: 4,
    points: ["[Edit: goals]", "[Edit: highlights]"] },
];

export const services = [
  { title: "Custom Websites", text: "Hand-crafted, fast, responsive sites designed around your identity." },
  { title: "Interactive Experiences", text: "Landing pages and microsites with motion, sound and depth." },
  { title: "UI/UX Design", text: "Interfaces and prototypes focused on clarity and delight." },
  { title: "Web Apps & PWAs", text: "Installable, app-like products that can later become mobile apps." },
];

export const process = [
  { title: "Discover", text: "Understand goals, audience and constraints." },
  { title: "Design", text: "Shape identity, layout and motion language." },
  { title: "Build", text: "Craft clean, accessible, performant code." },
  { title: "Refine", text: "Test across devices; polish every interaction." },
  { title: "Launch", text: "Ship, measure and keep improving." },
];

export const journey = [ // PLACEHOLDER — no history is claimed
  { when: "[Year]", title: "The Spark", text: "[Edit: how you got into the digital world.]" },
  { when: "[Year]", title: "Learning & Building", text: "[Edit: first projects and skills.]" },
  { when: "[Year]", title: "Going Further", text: "[Edit: milestones, roles or freelance work.]" },
  { when: "Now", title: "Building SOLO", text: "Creating a digital identity and exploring what's next." },
];

/* Simple line icons (currentColor) */
export const icons = {
  code: '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6M14 4l-4 16"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/>',
  cursor: '<path d="M5 3l14 7-6 2-2 6z"/><path d="M13 13l6 6"/>',
  spark: '<path d="M12 2v6M12 16v6M2 12h6M16 12h6M5 5l4 4M15 15l4 4M19 5l-4 4M9 15l-4 4"/>',
  orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.500" transform="rotate(-30 12 12)"/>',
  wand: '<path d="M4 20L16 8M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 12l.7 1.300L21 14l-1.300.7L19 16l-.7-1.300L17 14l1.300-.7z"/>',
};
