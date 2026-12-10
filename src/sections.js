// One entry per station on the island. Edit the text here.
// position = [x, y, z]. Keep y at 0.
// The panel for each station is built from small helpers at the top of this file.

const hex = (n) => "#" + n.toString(16).padStart(6, "0");

const icons = {
  mail: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`,
  code: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="8 6 2 12 8 18"/><polyline points="16 6 22 12 16 18"/></svg>`,
};

// "Start a project" email with a ready-to-fill message for clients
const inquiry =
  "mailto:devkendoit@gmail.com?subject=" + encodeURIComponent("Project inquiry") +
  "&body=" + encodeURIComponent("Hi Kenneth,\n\nI'd like help with:\n\nBudget (optional):\nDeadline (optional):\n");

// Your character for the About panel
const avatar = `<img class="avatar" src="/character/kenneth.png" alt="Kenneth, the developer behind this site" />`;

// A little browser-window picture used when a project has no screenshot yet
const thumb = (c) => `<svg class="thumb" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="160" height="100" fill="#fff"/>
  <rect width="160" height="22" fill="${c}"/>
  <line x1="0" y1="22" x2="160" y2="22" stroke="#111" stroke-width="3"/>
  <circle cx="14" cy="11" r="3" fill="#111"/><circle cx="25" cy="11" r="3" fill="#111"/><circle cx="36" cy="11" r="3" fill="#111"/>
  <rect x="14" y="36" width="62" height="9" rx="4.5" fill="#111"/>
  <rect x="14" y="53" width="92" height="6" rx="3" fill="#ccc"/>
  <rect x="14" y="65" width="74" height="6" rx="3" fill="#ccc"/>
  <rect x="106" y="32" width="38" height="46" rx="8" fill="${c}" stroke="#111" stroke-width="3"/>
</svg>`;

const projectCard = (p) => `
  <article class="card">
    <div class="shot">${thumb(hex(p.color))}${p.img ? `<img src="${p.img}" alt="${p.name} screenshot" onerror="this.remove()">` : ""}</div>
    <h4>${p.name}</h4>
    <p>${p.text}</p>
    <div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>
    ${p.links.length ? `<div class="links">${p.links.map(([label, href]) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`).join("")}</div>` : ""}
  </article>`;

const chip = (badge, name) => `<span class="chip"><b>${badge}</b>${name}</span>`;
const infoCard = (badge, title, text) => `<article class="card"><span class="badge">${badge}</span><h4>${title}</h4><p>${text}</p></article>`;
const row = (text, status) => `<li class="row"><span>${text}</span><em class="status">${status}</em></li>`;

// ---------- Projects ----------
// Add a screenshot: put the image in the "public/projects" folder and set img: "/projects/name.png"
// Add links: links: [["Live site", "https://..."], ["GitHub", "https://github.com/..."]]
const projects = [
  {
    name: "3D Profile Website",
    text: "The interactive island you are exploring, built with Three.js and Vite.",
    tags: ["Three.js", "Vite", "JavaScript"],
    color: 0xffd23f,
    img: "",
    links: [],
  },
  {
    name: "WebShield",
    text: "Group project for CC100.", // TODO: one sentence on what it does and your part
    tags: ["Group project", "CC100"],
    color: 0xff6b6b,
    img: "",
    links: [],
  },
  {
    name: "Communicore Website",
    text: "Website project.", // TODO: one sentence on what it is and your part
    tags: ["Website"],
    color: 0x4dabf7,
    img: "",
    links: [],
  },
  {
    name: "2D Animation App",
    text: "A Moho-style tool with vector drawing, bones, a timeline, and recording.",
    tags: ["In progress", "JavaScript"],
    color: 0xb197fc,
    img: "",
    links: [],
  },
];

export const sections = [
  {
    id: "about",
    title: "About",
    label: "About",
    prop: "doghouse",
    color: 0xffd23f,
    position: [-10.6, 0, -2.8],
    html: `<div class="about">${avatar}<div>
      <p class="lead">I build clean, friendly websites and playful 3D pages for individuals and small businesses, and I draw, so your project gets a look of its own.</p>
      <ul class="facts">
        <li><b>Studying</b> BS Information Technology, Batangas State University</li>
        <li><b>Focus</b> Full stack web development</li>
        <li><b>Also</b> Illustration and 2D animation</li>
      </ul>
    </div></div>`,
  },
  {
    id: "projects",
    pose: "/character/pose-laptop.png",
    title: "Projects",
    label: "Projects",
    prop: "typewriter",
    color: 0xff6b6b,
    position: [-7.8, 0, -7.8],
    html: `<div class="cards">${projects.map(projectCard).join("")}</div>`,
  },
  {
    id: "skills",
    pose: "/character/pose-thinking.png",
    title: "Skills",
    label: "Skills",
    prop: "toolbox",
    color: 0x4dabf7,
    position: [-2.8, 0, -10.6],
    html: `<h4 class="group">Web</h4>
      <div class="chips">${chip("H5", "HTML")}${chip("CSS", "CSS")}${chip("JS", "JavaScript")}</div>
      <h4 class="group">Tools</h4>
      <div class="chips">${chip("3D", "Three.js")}${chip("Git", "Git")}${chip("VS", "VS Code")}</div>`,
  },
  {
    id: "services",
    title: "Services",
    label: "Services",
    prop: "signpost",
    color: 0xff9f43,
    position: [2.8, 0, -10.6],
    // TODO: edit these to what you actually offer
    html: `<div class="cards">
      ${infoCard("Web", "Websites", "A clean, mobile-friendly site for your business, portfolio, or event.")}
      ${infoCard("3D", "Interactive pages", "A memorable page that makes visitors stay, like this one.")}
      ${infoCard("Art", "Art", "Original artwork.")}
    </div>
    <h4 class="group">How it works</h4>
    <ol class="steps">
      <li><b>1</b><span>Tell me what you need</span></li>
      <li><b>2</b><span>Get a plan and a quote</span></li>
      <li><b>3</b><span>Review, revise, and launch</span></li>
    </ol>`,
  },
  {
    id: "now",
    pose: "/character/pose-sleeping.png",
    title: "What I'm Up to Now",
    label: "Right Now",
    prop: "nest",
    color: 0xb197fc,
    position: [7.8, 0, -7.8],
    html: `<ul class="rows">
      ${row("Moho-style 2D animation app", "Building")}
      ${row("Personal knowledge system for my studies", "Building")}
      ${row("This 3D profile", "Polishing")}
      ${row("My resume", "Preparing")}
    </ul>`,
  },
  {
    id: "contact",
    pose: "/character/pose-peace.png",
    title: "Contact",
    label: "Contact",
    prop: "mailbox",
    color: 0x69db7c,
    position: [10.6, 0, -2.8],
    html: `<p class="lead">Have a project in mind? Tell me what you need and I'll send back a plan and a quote.</p>
      <p style="margin-top:8px"><em class="status">Open for freelance projects</em></p>
      <div class="contact-buttons">
        <a href="${inquiry}">${icons.mail}<span>Start a project</span></a>
        <a href="https://github.com/developerkencandoit" target="_blank" rel="noopener">${icons.code}<span>GitHub</span></a>
        <!-- Add later: <a href="/resume.pdf" download>Resume</a> and your LinkedIn link -->
      </div>
      <p class="note">Or email me directly: devkendoit@gmail.com</p>`,
  },
];
