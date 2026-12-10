// One entry per station on the island. Edit the text here.
// position = [x, y, z]. Keep y at 0. They sit on an arc behind the starting point.

export const sections = [
  {
    id: "about",
    title: "About",
    label: "About",
    prop: "doghouse",
    color: 0xffd23f,
    position: [-10.6, 0, -2.8],
    html: `<p>Hi, I'm Kenneth, a BSIT student at Batangas State University who likes building things that look as good as they work. I'm learning to become a full stack developer, and I draw, so my projects have a personality of their own.</p>`,
  },
  {
    id: "projects",
    title: "Projects",
    label: "Projects",
    prop: "typewriter",
    color: 0xff6b6b,
    position: [-7.8, 0, -7.8],
    html: `<p>3D Profile Website (Three.js) · WebShield (CC100 group project) · Communicore Website · 2D animation app (in progress)</p>`,
  },
  {
    id: "skills",
    title: "Skills",
    label: "Skills",
    prop: "toolbox",
    color: 0x4dabf7,
    position: [-2.8, 0, -10.6],
    html: `<p>HTML · CSS · JavaScript · Three.js · Git · VS Code</p>`,
  },
  {
    id: "services",
    title: "Services",
    label: "Services",
    prop: "signpost",
    color: 0xff9f43,
    position: [2.8, 0, -10.6],
    html: `<p>Portfolio and landing page websites · Interactive 3D web pages · Hand-drawn art for your site</p>`,
  },
  {
    id: "now",
    title: "What I'm Up to Now",
    label: "Right Now",
    prop: "nest",
    color: 0xb197fc,
    position: [7.8, 0, -7.8],
    html: `<p>Building a Moho-style 2D animation app · Making a personal knowledge system for my studies · Polishing this 3D profile · Preparing my resume</p>`,
  },
  {
    id: "contact",
    title: "Contact",
    label: "Contact",
    prop: "mailbox",
    color: 0x69db7c,
    position: [10.6, 0, -2.8],
    html: `<p>Got a project or an opening? Send me a message.</p>
      <div class="contact-buttons">
        <a href="mailto:devkendoit@gmail.com">Email me</a>
        <a href="https://github.com/developerkencandoit" target="_blank" rel="noopener">GitHub</a>
      </div>`,
  },
];
