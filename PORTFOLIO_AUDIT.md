# Portfolio Website Audit — Sk Akib Ahammed

**Workspace:** `/Users/skakibahammed/code_playground/portfolio`  
**Audit date:** 2026-12-23  
**Mode:** Read-only (no project files were edited, deleted, installed, or upgraded; this file is the only new file created)  
**Goal context:** Redesign targeting hiring teams recruiting for AI engineering roles.

> Items that could not be verified directly in a browser or from files in this workspace are explicitly marked **not found** or **could not check**.

---

## 1. Tech Setup

| Aspect | Details (found in repo) |
| --- | --- |
| **Framework & Runtime** | React `^19.2.4` + React DOM `^19.2.4`, TypeScript `^5.7.2`, Vite `^6.0.0` (installed `v6.4.1`), ES modules (`"type": "module"`) |
| **Routing** | Single-page application (no router; hash-anchor scrolling only) |
| **Libraries (`package.json` dependencies)** | `@google/genai` (`latest` — **unused** anywhere in source), `@react-three/drei` (`^10.7.7`), `@react-three/fiber` (`^9.5.0`), `framer-motion` (`^12.34.0`), `lucide-react` (`^0.563.0`), `react` (`^19.2.4`), `react-dom` (`^19.2.4`), `three` (`^0.182.0`) |
| **Dev Dependencies (`package.json`)** | `@types/react` (`^19.0.0`), `@types/react-dom` (`^19.0.0`), `@types/three` (`^0.170.0`), `@vitejs/plugin-react` (`^4.3.1`), `autoprefixer` (`^10.4.17`), `postcss` (`^8.4.49`), `tailwindcss` (`^3.4.17`), `typescript` (`^5.7.2`), `vite` (`^6.0.0`) |
| **Styling approach** | Loaded at runtime via **Tailwind Play CDN** (`<script src="https://cdn.tailwindcss.com"></script>`) with inline `tailwind.config = { darkMode: 'class' }` in `index.html`. Local `tailwindcss`, `postcss`, and `autoprefixer` are installed in `devDependencies` but there is **no** `tailwind.config.*`, **no** `postcss.config.*`, and **no** `index.css` file (even though `index.html` links `/index.css`). A tiny inline `<style>` block sets `font-family: 'Inter', sans-serif`, `scroll-behavior: smooth`, and an unused `.glass` utility class. |
| **Build & dev scripts (`package.json`)** | `npm run dev` → `vite` (configured in `vite.config.ts` on `0.0.0.0:3000`)<br>`npm run build` → `tsc && vite build`<br>`npm run preview` → `vite preview` |
| **TypeScript check** | `npx tsc --noEmit` exited with code `0` (no type errors). |
| **Production build check** | **could not check** cleanly without modifying `dist/` (read-only rule). Existing `dist/` contains only `.DS_Store` and an empty `dist/assets/` directory. |
| **Git remote** | `origin` → `https://github.com/AkibDa/portfolio` (branch `main`, HEAD `ec9fbd1`) |
| **Deployment** | **Netlify** — `README.md` references live URL `https://skakibahammed.netlify.app/` and deploy badge for site `skakibahammed`. Live URL returned HTTP `200`. No `netlify.toml` or `.github/` CI workflow file is present in this repo. |
| **Note on `.gitignore`** | `.gitignore` contains only `node_modules` and `*.json`. As a result, `package.json`, `package-lock.json`, `tsconfig.json`, and `metadata.json` are **not tracked in Git**. |
| **Note on `README.md`** | Outdated: states the site is built with "HTML5, CSS3, JavaScript (ES6)" and does not mention React, TypeScript, Vite, Tailwind, Three.js, or Framer Motion. |

### Folder Structure (excluding `node_modules`, `.git`, `.agents`)

```text
.
├── .gitignore
├── App.tsx                       # Root app state (dark mode, Gmail modal), layout, CTA section
├── README.md                     # Outdated (describes plain HTML/CSS/JS site)
├── components/
│   ├── FloatingGeometry.tsx      # Three.js distorted sphere, wireframe icosahedron, 200 particles
│   ├── Footer.tsx                # Footer with bio, social icons, navigation & external links
│   ├── GmailConfirmModal.tsx     # Accessible confirmation modal before opening Gmail compose
│   ├── Hero.tsx                  # Intro copy, CTA, social icons, Three.js <Canvas>
│   ├── Navbar.tsx                # Floating pill navbar, scroll progress bar, dark toggle, mobile drawer
│   ├── Projects.tsx              # 3-column project cards grid
│   ├── Skills.tsx                # 4-column skill category cards with hover tooltips
│   ├── Stats.tsx                 # 4-column numeric stats strip
│   ├── demo/                     # Empty directory
│   └── ui/                       # Empty directory
├── constants.tsx                 # PERSONAL_INFO, ACHIEVEMENTS, PROJECTS, SKILL_CATEGORIES
├── dist/                         # Untracked; contains only .DS_Store and empty assets/
├── googled2dba9e63b930e56.html   # Google Search Console verification file
├── headshot.png                  # 554×554 RGBA PNG (351 KB) — favicon & navbar avatar
├── index.html                    # HTML entry, Tailwind CDN, Google Fonts, importmap, /index.css link
├── index.tsx                     # React root mount
├── metadata.json                 # AI Studio template metadata (untracked due to *.json ignore)
├── package-lock.json             # Lockfile (untracked due to *.json ignore)
├── package.json                  # Project manifest (untracked due to *.json ignore)
├── robots.txt                    # Points to sitemap on skakibahammed.netlify.app
├── sitemap.xml                   # Lists /, /#about, /#projects, /#contact (lastmod 2025-04-30)
├── tsconfig.json                 # TS config (untracked due to *.json ignore)
├── types.ts                      # Project, Skill, SkillCategory, Achievement interfaces
└── vite.config.ts                # Vite config (port 3000, GEMINI_API_KEY define, @ alias)
```

---

## 2. Content (Every Page and Section in Order)

The site is a **single page** rendered in `App.tsx`. There are **no** separate About, Experience, Education, Certifications, or Contact form pages/sections.

### 2.1 Document Title & Metadata (`index.html`)
- `<title>`: `Sk Akib Ahammed | AI Systems Engineer`
- Favicon: `/headshot.png`

### 2.2 Navbar (`components/Navbar.tsx`)
- Scroll progress bar (top fixed indigo bar)
- Home link (`href="#home"`): headshot image (`alt="Profile"`)
- Desktop nav links:
  - `Skills` (`#skills`)
  - `Projects` (`#projects`)
  - `Contact` (opens `GmailConfirmModal`; `href` is Gmail compose link to `ahammedskakib@gmail.com`)
- Controls: Dark/light mode toggle button (icon only), `Hire Me` button (opens `GmailConfirmModal`)
- Mobile dropdown: `Skills`, `Projects`, `Contact`, `Hire Me`

### 2.3 Hero Section (`#home`, `components/Hero.tsx` + `constants.tsx`)
- Status label: `Available for Opportunities`
- Heading (`<h1>`): `I'm Sk Akib Ahammed` (`I'm Sk` neutral, `Akib Ahammed` indigo)
- Role (`<h2>`): `AI Systems Engineer` (`constants.tsx: PERSONAL_INFO.role`)
- Tagline: `Designing autonomous multi-agent systems and production-grade LLM pipelines.` (`constants.tsx: PERSONAL_INFO.tagline`)
- Introduction: `I build intelligent systems that combine generative AI, multi-agent orchestration, and scalable backend engineering. My focus is on shipping production-ready AI solutions — from agentic workflows to real-world automation pipelines that solve practical problems.` (`constants.tsx: PERSONAL_INFO.introduction`)
- Primary button: `View Projects` (`#projects`)
- Icon links:
  - `Email` (opens `GmailConfirmModal` → `https://mail.google.com/mail/?view=cm&fs=1&to=ahammedskakib@gmail.com`)
  - `GitHub` (`https://github.com/AkibDa`)
  - `LinkedIn` (`https://www.linkedin.com/in/skakibahammed`)
- Right column: interactive Three.js floating geometry canvas (`components/FloatingGeometry.tsx`)
- Note: `PERSONAL_INFO.location` (`"Kolkata, India"`) is defined in `constants.tsx` line 9 but **not displayed anywhere** on the site.

### 2.4 Stats Strip (no `id`, `components/Stats.tsx` + `constants.tsx: ACHIEVEMENTS`)
- `18+` — `AI & Backend Projects Built`
- `6` — `Production-Ready Deployments`
- `30%` — `LLM Workflow Optimization`
- `8+` — `Professional Certifications`

### 2.5 Skills Section (`#skills`, `components/Skills.tsx` + `constants.tsx: SKILL_CATEGORIES`)
- Badge: `Stack & Tools`
- Heading (`<h2>`): `Technical Expertise`
- Subtitle: `A curated selection of technologies I leverage to build production-grade AI systems.` / `Hover over any skill for details.`
- Categories and exact items (core/highlighted marked with ⭐):
  1. **Programming**
     - ⭐ **Python** — `Core language for AI systems, backend APIs, and automation.`
     - **C** — `Strong foundation in systems-level programming.`
     - **Java** — `Object-oriented application development.`
  2. **AI Engineering**
     - ⭐ **LangGraph** — `Multi-agent orchestration and graph-based AI workflows.`
     - **LLM Integration** — `Designing structured prompt pipelines and dynamic model routing.`
     - **scikit-learn** — `Classical machine learning and model evaluation.`
     - **TensorFlow** — `Neural network development and experimentation.`
     - **Streamlit** — `Rapid AI application prototyping.`
  3. **Backend & APIs**
     - ⭐ **FastAPI** — `High-performance API architecture and async services.`
     - **Flask** — `Lightweight backend services and rapid prototyping.`
     - **SQL** — `Relational data modeling and query optimization.`
     - **Tailwind CSS** — `Modern responsive UI styling.` *(categorized under Backend & APIs)*
  4. **DevOps & Tooling**
     - ⭐ **Docker** — `Containerization and environment reproducibility.`
     - **Git** — `Version control and collaborative development workflows.`
     - **Postman** — `API testing and contract validation.`
     - **Jupyter** — `Experimentation and model research.`

### 2.6 Projects Section (`#projects`, `components/Projects.tsx` + `constants.tsx: PROJECTS`)
- Heading (`<h2>`): `Selected Projects`
- Subtitle: `Showcasing my work in multi-agent orchestration, computer vision, and AI-assisted cloud backends.`
- 3 project cards (full details in Section 3 below).

### 2.7 Call-to-Action Banner (no `id`, `App.tsx:55-82`)
- Heading (`<h2>`): `Ready to build something intelligent together?`
- Copy: `I'm currently seeking opportunities to contribute to impactful AI products and work with advanced model ecosystems.`
- Buttons:
  - `Send an Email` (opens `GmailConfirmModal`)
  - `Connect on LinkedIn` (`https://www.linkedin.com/in/skakibahammed/` — hardcoded in `App.tsx:77`, not pulled from `PERSONAL_INFO.linkedin`)

### 2.8 Footer (`components/Footer.tsx`)
- Name: `Sk Akib Ahammed`
- Bio: `Aspiring AI Engineer focused on building robust, scalable, and intelligent software for the future.`
- Social icon links: LinkedIn, GitHub, Mail (direct Gmail compose link — does **not** use `GmailConfirmModal`)
- `Navigation`: `Home` (`#`), `Projects` (`#projects`), `Skills` (`#skills`)
- `Links`:
  - `Resume` (`https://docs.google.com/document/d/1dGxAjM69Vr1k8TY1NyhJSL9UILJeYZi_Mmf87mmkvLU/edit?usp=sharing`)
  - `LinkedIn` (`https://www.linkedin.com/in/skakibahammed`)
  - `GitHub` (`https://github.com/AkibDa`)
- Copyright: `© <current year> Sk Akib Ahammed. All rights reserved. Built with React & Three.js.`

### 2.9 Confirmation Modal (`components/GmailConfirmModal.tsx`)
- Title: `Open Gmail?`
- Message: `You're about to open Gmail to send me a message. Would you like to continue?`
- Actions: `Cancel`, `Continue`

### 2.10 Sections Missing / Not Found
- **Experience:** not found
- **Education:** not found
- **Certifications (list/details):** not found (only the count `"8+"` appears in Stats)
- **About section (`#about`):** not found (even though `sitemap.xml` lists `/#about`)
- **Contact section/form (`#contact`):** not found (even though `sitemap.xml` lists `/#contact`)
- **Resume download/PDF or navbar link:** not found (only a Google Doc edit link in the footer)

---

## 3. Projects

All project data lives in `constants.tsx` (`PROJECTS`).

| Project | Description | Tech Stack (tags) | Results / Metrics / Highlights (`achievements`) | Images | Demo Link | Repo Link |
| --- | --- | --- | --- | --- | --- | --- |
| **CodeGenesis** | Autonomous multi-agent software development system powered by LangGraph orchestration. | `Python`, `LangGraph`, `OpenAI`, `Anthropic` | • Graph-based agent orchestration simulating full SDLC lifecycle<br>• Self-correcting debug-test-fix agent loops<br>• Dynamic LLM routing **improving task accuracy by 30%** (no benchmark/eval details shown) | not found | not found | `https://github.com/AkibDa/Code_Genesis` (HTTP `200`) |
| **GreenPlate** | AI-assisted food management backend built with FastAPI and Gemini. | `FastAPI`, `Firebase`, `Google Gemini`, `Docker` | • Role-based access control for multi-stall operations<br>• LLM-powered menu data extraction using Gemini<br>• Dockerized production-ready backend architecture | not found | not found | `https://github.com/GreenPlateByCodeNewbies/backend` (HTTP `200`) |
| **Face Recognition Attendance System** | Computer vision-based attendance automation backend with real-time processing. | `Flask`, `OpenCV`, `MongoDB`, `Python` | • Face embedding and similarity matching pipeline<br>• RESTful APIs for real-time image inference<br>• Optimized backend handling concurrent image uploads | not found | not found | `https://github.com/sup-vision/Recognition` (HTTP `200`) |

---

## 4. Design System (From Source Code)

| Aspect | Observed Implementation |
| --- | --- |
| **Color Palette (Light Mode)** | Background: `bg-white` (`#ffffff`), alternating `bg-gray-50/50` (`#f9fafb` @ 50%) and card `bg-gray-50` (`#f9fafb`).<br>Text: `text-gray-900` (`#111827`), `text-gray-800` (`#1f2937`), `text-gray-700` (`#374151`), `text-gray-600` (`#4b5563`), `text-gray-500` (`#6b7280`), `text-gray-400` (`#9ca3af`).<br>Primary accent: Tailwind **indigo** — `indigo-600` (`#4f46e5`), `indigo-500` (`#6366f1`), `indigo-700` (`#4338ca`), `indigo-50` (`#eef2ff`), `indigo-100` (`#e0e7ff`), `indigo-200` (`#c7d2fe`), `indigo-950` (`#1e1b4b`).<br>Decor blur blobs: `indigo-200` + `blue-100` at 30% section opacity.<br>CTA band: solid `bg-indigo-600` with white button and `bg-indigo-950` button.<br>Footer: always dark `bg-gray-950` (`#030712`) regardless of theme. |
| **Color Palette (Dark Mode)** | Background: `bg-gray-950` (`#030712`), cards `bg-gray-900` (`#111827`), badges/buttons `bg-gray-800` (`#1f2937`).<br>Text: `text-white`, `text-gray-100`, `text-gray-200`, `text-gray-300`, `text-gray-400`, `text-gray-500`, `text-gray-600` (footer copyright).<br>Accent: `indigo-400` (`#818cf8`), `indigo-300` (`#a5b4fc`), `indigo-500` (`#6366f1`), `indigo-700` (`#4338ca` CTA), `indigo-900/30` badge fills. |
| **3D Material Palette (`FloatingGeometry.tsx`)** | Distorted sphere: `#6366f1` with emissive `#4f46e5`; wireframe icosahedron: `#818cf8`; particles (200): `#c7d2fe` additive blending; point lights `#4f46e5` and `#818cf8`. |
| **Fonts** | Google Font **Inter** (`300`, `400`, `500`, `600`, `700`) loaded via `<link>` in `index.html`; fallback `sans-serif`. No display or monospace font paired. |
| **Type Sizes** | Hero `h1`: `text-5xl md:text-7xl` (48px / 72px), `font-bold`, `leading-tight`.<br>Hero `h2` (role): `text-2xl md:text-3xl` (24px / 30px), `font-medium`.<br>Hero tagline: `text-sm md:text-base` (14px / 16px).<br>Hero intro: `text-lg` (18px), `leading-relaxed`.<br>Stats values: `text-4xl md:text-5xl` (36px / 48px), `font-bold`.<br>Skills `h2`: `text-4xl md:text-5xl`; Projects `h2`: `text-3xl md:text-4xl` (inconsistent scale between sibling sections).<br>CTA `h2`: `text-4xl md:text-5xl`.<br>Card `h3`: Skills `text-xl` (20px), Projects `text-2xl` (24px).<br>Badges/tags/labels: `text-xs` (12px) or `text-sm` (14px); tooltip eyebrow `text-[10px]` (10px). |
| **Spacing & Radii** | Section padding: `py-24 px-6 lg:px-24` (Stats uses `py-16`).<br>Max container widths: `max-w-7xl` (Stats, Skills, Projects, Footer), `max-w-4xl` (CTA).<br>Large card radius: `rounded-[2.5rem]` (40px) on Skills & Projects cards; `rounded-full` on navbar pill (desktop), badges, CTA buttons, icon buttons; `rounded-2xl` on mobile navbar, tooltips, and modal.<br>Hero padding: `pt-20 pb-12` (`min-h-[90vh]`). |
| **Layout** | Floating centered pill navbar on desktop / full-width floating rounded card on mobile.<br>Hero: 2-column flex (`flex-col md:flex-row`).<br>Stats: `grid-cols-2 md:grid-cols-4`.<br>Skills: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`.<br>Projects: `grid-cols-1 lg:grid-cols-3`.<br>Footer: flex row on `md+` with 2-column link grid. |
| **Animations** | Framer Motion: scroll progress spring bar (`useScroll` + `useSpring`), navbar entrance slide-down, Hero left slide-in & right scale-in, `whileInView` (`viewport={{ once: true }}`) reveals across Stats/Skills/Projects, hover lift (`y: -12`) on project cards, spring tooltips on skill badges, animated mobile menu drawer & Gmail modal, `layoutId="activeUnderline"` on desktop nav links.<br>CSS/Tailwind: `animate-ping` pulsing dots on 4 highlighted skills.<br>Three.js: continuous `frameloop="always"`, `<Float>`, `MeshDistortMaterial`, `OrbitControls` with `autoRotate`, pointer-driven lerp.<br>Reduced motion: **no** `prefers-reduced-motion` support found. |
| **Light / Dark Mode** | Class-based (`darkMode: 'class'`). State stored in `localStorage.darkMode`. Defaults to **light mode** (`false`) when unset — ignores OS `prefers-color-scheme`. No inline script in `index.html` to apply `.dark` before React hydrates (causes potential flash of light mode on reload). |

---

## 5. Visual Check (Desktop 1440px & Mobile 390px)

- **Dev server:** Successfully started via `npm run dev` (`VITE v6.4.1 ready in 332 ms` at `http://localhost:3000/`). Stopped after the audit.
- **Screenshots (1440px desktop & 390px mobile):** **could not check.** The browser automation tool failed to connect to Chrome with:
  - `ENOENT: no such file or directory, open '/Users/skakibahammed/Library/Application Support/Google/Chrome/DevToolsActivePort'`
  - Chrome remote debugging is not currently enabled on this machine. No retries, workarounds, or package installs were performed (per read-only guidelines).
- **Live console errors, computed font sizes, horizontal overflow, and visual tooltip clipping:** **could not check** in a live browser for the same reason.
- **What was inspected visually from disk:** `headshot.png` (554×554 PNG) shows a crisp studio headshot already cropped inside a circle over a solid dark charcoal square background (not transparent corners).
- **To enable screenshots in a follow-up:** Open Google Chrome, enable remote debugging at `chrome://inspect/#remote-debugging`, and re-run the visual check.

---

## 6. Problems Found

### 6.1 Critical Build, Deploy & Repo Hygiene Issues
1. **Broken `/index.css` reference (`index.html:44`):** Links `<link rel="stylesheet" href="/index.css">`, but no `index.css` exists in the repo (causes a 404 request on load).
2. **`.gitignore` ignores `*.json`:** `package.json`, `package-lock.json`, `tsconfig.json`, and `metadata.json` are untracked in Git. A fresh clone or standard Git-triggered Netlify build cannot install dependencies or build reliably from what is committed. Also `.DS_Store` is committed in Git, and `dist/` is untracked.
3. **Static root files outside `public/`:** `headshot.png`, `robots.txt`, `sitemap.xml`, and `googled2dba9e63b930e56.html` live at the repo root with no `public/` directory. Standard `vite build` does **not** copy arbitrary root files into `dist/`, so those URLs break on a pure Vite build output unless moved into `public/` or copied manually.
4. **Conflicting runtime setup in `index.html`:** Loads Tailwind from `https://cdn.tailwindcss.com` (not recommended for production; no tree-shaking, slower first paint, console warning) **and** includes an `<script type="importmap">` pointing to `esm.sh` alongside local Vite bundling and `node_modules`.
5. **Unused heavy/AI-template dependencies & artifacts:**
   - `@google/genai` (`"latest"`) in `package.json` is never imported.
   - `metadata.json` declares `"requestFramePermissions": ["camera", "microphone"]` though the site uses neither.
   - Empty directories `components/demo/` and `components/ui/`.
   - `README.md` describes an obsolete plain HTML/CSS/JS site.

### 6.2 Links & Navigation
- **External link HTTP checks (via `curl -L`):**
  - `https://skakibahammed.netlify.app/` → `200`
  - `https://github.com/AkibDa` → `200`
  - `https://github.com/AkibDa/Code_Genesis` → `200`
  - `https://github.com/GreenPlateByCodeNewbies/backend` → `200`
  - `https://github.com/sup-vision/Recognition` → `200`
  - `https://docs.google.com/document/d/1dGxAjM69Vr1k8TY1NyhJSL9UILJeYZi_Mmf87mmkvLU/edit?usp=sharing` → `200` *(note: uses `/edit?usp=sharing` — an editable-view Google Doc URL rather than a clean PDF/preview link)*
  - `https://api.netlify.com/api/v1/badges/22bff30a-d426-4db7-abb1-b4187d5d917f/deploy-status` → `200`
  - `https://www.linkedin.com/in/skakibahammed/` → **`999`** (LinkedIn's standard anti-bot response to `curl`; **could not check** whether the profile loads normally in a browser).
- **Broken internal sitemap anchors (`sitemap.xml`):** Lists `/#about` and `/#contact`, neither of which exists in the DOM (only `#home`, `#skills`, `#projects` exist), and omits `#skills`. `<lastmod>` is stale (`2025-04-30`).
- **Footer link issues (`components/Footer.tsx`):**
  - `Home` uses `href="#"` instead of `#home`.
  - `Resume`, `LinkedIn`, and `GitHub` under "Links" lack `target="_blank" rel="noreferrer"`.
  - Footer `Mail` icon bypasses `GmailConfirmModal`, inconsistent with Navbar, Hero, and CTA.
- **Email UX:** Every email action forces Gmail web compose (`mail.google.com`) via modal instead of offering a standard `mailto:` link or copy-email button.
- **Duplicate hardcoded URL:** `App.tsx:77` hardcodes `https://www.linkedin.com/in/skakibahammed/` instead of using `PERSONAL_INFO.linkedin`.
- **Missing live demo links** on all 3 projects (and `project.link || "#"` falls back to `#` in `components/Projects.tsx:39`).

### 6.3 Placeholder Text, Typos & Content Inconsistencies
- **No lorem ipsum or placeholder copy found.**
- **Role title mismatch across the repo:**
  - `index.html` & `Hero.tsx` (`PERSONAL_INFO.role`): `AI Systems Engineer`
  - `Footer.tsx:14`: `Aspiring AI Engineer` *(weakens positioning for hiring teams)*
  - `package.json` & `metadata.json`: `AI Product Engineer`
- **Miscategorized skill (`constants.tsx:85`):** `Tailwind CSS` is placed under `Backend & APIs`.
- **Unsubstantiated Stats (`components/Stats.tsx`):** Claims `18+` projects (only 3 shown), `6` production deployments (0 live demos linked), `30%` LLM workflow optimization (tied vaguely to CodeGenesis "task accuracy by 30%" with no benchmark/dataset), and `8+` certifications (0 listed).
- **Unused data:** `PERSONAL_INFO.location` (`"Kolkata, India"`) is defined in `constants.tsx` but never rendered.

### 6.4 Code & Potential Layout Bugs (Found by Inspection)
- **Navbar active underline bug (`components/Navbar.tsx:139-143`):** Renders `<motion.span layoutId="activeUnderline" ... />` on *every* nav link at once (toggling `opacity`) instead of conditionally mounting it only on the active link, which defeats shared-layout animation.
- **Tight mobile hero top spacing (`components/Hero.tsx:18`):** `pt-20` (80px) leaves minimal clearance below the fixed mobile navbar (`top-4` + header height ≈ 72–76px). *(Live overlap could not check without browser.)*
- **Potential mobile tooltip overflow (`components/Skills.tsx:45`):** Tooltips use fixed width `w-56` centered above each badge (`left-1/2 -translate-x-1/2`), which can clip outside a 390px viewport for badges near card edges. *(Live clipping could not check without browser.)*
- **`scroll-behavior: smooth` placed on `body` (`index.html:20`)** instead of `html` (many browsers ignore smooth scrolling when set on `body` instead of the root scrolling element).
- **Three.js issues (`components/FloatingGeometry.tsx` & `components/Hero.tsx`):**
  - Uses `state.mouse` (deprecated in R3F in favor of `state.pointer`).
  - Allocates `new THREE.Vector3(x, y, 0)` on every frame inside `useFrame`.
  - `frameloop="always"` runs GPU work continuously even when scrolled past the hero.
  - No WebGL error boundary or static fallback if WebGL is unavailable.
- **`localStorage` safety (`App.tsx:16-17`):** `JSON.parse(saved)` is unguarded (throws if value is corrupted).
- **Framer Motion config (`components/Skills.tsx:42`):** Passes `duration: 0.2` alongside `type: "spring"` with `stiffness`/`damping` (ignored/redundant).
- **Inconsistent section heading scale:** Skills uses `text-4xl md:text-5xl`, Projects uses `text-3xl md:text-4xl`.

### 6.5 Assets & Performance
- **`headshot.png` is oversized for its usage:** 554×554 RGBA PNG (**351 KB**) loaded both as favicon and as a `32×32` (`h-8 w-8`) navbar avatar. Converting to WebP/AVIF + sized thumbnails would cut payload dramatically.
- **Runtime Tailwind Play CDN** (`cdn.tailwindcss.com`) adds blocking JS compilation cost on every visit instead of purged static CSS.
- **Redundant `esm.sh` importmap** alongside bundled Vite assets.
- **Unconditional Three.js / R3F bundle** on first paint (and continuous `dpr={[1, 2]}` rendering), with no lazy-loading (`React.lazy`) or visibility pausing.

### 6.6 Console Errors
- **could not check** in a live browser (Chrome remote debugging unavailable).
- Static indicators likely to produce console warnings/errors when opened in a browser:
  - 404 for missing `/index.css` (`index.html:44`).
  - Tailwind Play CDN production warning (`cdn.tailwindcss.com should not be used in production`).
  - Possible Three.js/R3F deprecation warnings for `state.mouse`.

### 6.7 Accessibility Issues
**WCAG Contrast Ratios (computed from Tailwind v3 hex values used in code):**

| Element | Location | Colors | Ratio | AA Status |
| --- | --- | --- | --- | --- |
| Footer copyright text | `Footer.tsx:48` | `gray-600` (`#4b5563`) on `gray-950` (`#030712`) | **2.66:1** | **Fail** (needs ≥ 4.5:1) |
| Project external link icon (light) | `Projects.tsx:42` | `gray-400` (`#9ca3af`) on `white` (`#ffffff`) | **2.54:1** | **Fail** (needs ≥ 3:1 UI) |
| Project external link icon (light, card bg) | `Projects.tsx:42` | `gray-400` (`#9ca3af`) on `gray-50` (`#f9fafb`) | **2.43:1** | **Fail** (needs ≥ 3:1 UI) |
| Hero tagline & Skills hint (light) | `Hero.tsx:55`, `Skills.tsx:107` | `indigo-500` (`#6366f1`) on `white` (`#ffffff`) | **4.47:1** | **Borderline fail** (needs ≥ 4.5:1) |
| Project external link icon (dark) | `Projects.tsx:42` | `gray-500` (`#6b7280`) on `gray-800` (`#1f2937`) | **3.04:1** | Barely passes 3:1 |
| Footer heading | `Footer.tsx:31,39` | `indigo-500` (`#6366f1`) on `gray-950` (`#030712`) | 4.51:1 | Barely passes 4.5:1 |
| Primary text & buttons | Hero, Skills, CTA | `indigo-600`/white (6.29:1), `gray-600`/white (7.56:1), `gray-400`/`gray-950` (7.93:1) | ≥ 6.29:1 | Pass |

**Other Accessibility Issues:**
- **Missing accessible names (`aria-label`) on icon-only controls:**
  - `Navbar.tsx:109` — mobile dark mode toggle `<button>`
  - `Navbar.tsx:116` — mobile menu toggle `<button>` (also missing `aria-expanded` & `aria-controls`)
  - `Navbar.tsx:158` — desktop dark mode toggle `<button>`
  - `Projects.tsx:38` — external link `<a>` on every project card
  - `Footer.tsx:17,20,23` — LinkedIn, GitHub, and Mail social `<a>` links
- **Alt text (`Navbar.tsx:100`):** Profile image has generic `alt="Profile"` inside the home link (which otherwise has no text label). Should identify the link destination/person (e.g., `"Sk Akib Ahammed — Home"`).
- **Keyboard & touch accessibility (`Skills.tsx`):** Skill tooltips only respond to `onMouseEnter`/`onMouseLeave`. Non-interactive `<div>` badges cannot be focused with Tab, have no `aria-describedby`, and cannot reveal details on touch devices (despite text saying `"Hover over any skill for details."`).
- **Modal focus management (`GmailConfirmModal.tsx`):** Has `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, and Escape-to-close, but lacks initial focus move, focus trap, focus restoration on close, and body scroll lock.
- **Heading hierarchy:** `Stats.tsx:20` uses `<h3>` for numeric KPIs with no `<h2>` in that section.
- **Missing skip link** (`Skip to main content`).
- **Missing `prefers-reduced-motion` support** for Framer Motion, `animate-ping`, and continuous 3D rotation.
- **Keyboard tab order / visible focus rings in browser:** **could not check** in live browser.

### 6.8 Missing SEO & Social Preview Tags (`index.html`)
- `<meta name="description">`: **not found**
- Canonical `<link rel="canonical">`: **not found**
- Open Graph tags (`og:title`, `og:description`, `og:image`, `og:url`, `og:type`): **not found**
- Twitter Card tags (`twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`): **not found**
- `<meta name="theme-color">`: **not found**
- Structured data (`application/ld+json` `Person` schema): **not found**
- `robots.txt` and `sitemap.xml` exist at root (not `public/`), and `sitemap.xml` has broken anchors (`#about`, `#contact`) and stale `lastmod`.

---

## 7. Privacy & Sensitive Data Check

- **API keys, tokens, passwords, private keys:** **not found** in the working tree or tracked filenames in git history.
- **`.env` / `.env.*` files:** **not found** in the repository. *(However, `.gitignore` does not exclude `.env*`, so a future `.env` file could accidentally be committed.)*
- **Phone numbers:** **not found.** (Regex check only matched the word `"microphone"` in `metadata.json:6`.)
- **Potential secret-leak configuration (`vite.config.ts:14-15`):** Defines `'process.env.API_KEY'` and `'process.env.GEMINI_API_KEY'` via `JSON.stringify(env.GEMINI_API_KEY)`. Neither is used in the app, and if `GEMINI_API_KEY` is ever set in the environment during a build, Vite would inline that secret into the public client bundle.
- **Public personal email (`constants.tsx:10`):** Contains your contact email address intentionally displayed/used in Gmail compose links (not a secret, listed here for completeness).
- **Google Search Console verification (`googled2dba9e63b930e56.html`):** Public verification token by design (not a secret).
- **Permissions metadata (`metadata.json:6`):** Lists `"camera"` and `"microphone"` frame permissions (unused by the site; likely from AI Studio template).
- **`package-lock.json`:** Only benign maintainer contact text inside a deprecated `glob` package notice (line 2400) and integrity hashes/references (no user secrets).

---

## 8. Projects Not on the Site (This Workspace Only)

Checked strictly inside `/Users/skakibahammed/code_playground/portfolio`.

- **No other project folders exist in this workspace** — this workspace contains only the portfolio site itself (plus empty `components/demo/` and `components/ui/`, untracked `dist/`, and `.agents/` skills).

---

## 9. Mismatches vs. Resume Facts

| Resume Fact | Currently on Site | Status / Gap |
| --- | --- | --- |
| **B.Tech CSE, Techno International Newtown (MAKAUT), expected July 2028** | No education section or mention anywhere in code (`constants.tsx`, `Hero.tsx`, `Footer.tsx`, etc.). | **Missing** |
| **AI Development Associate, Global Dream Connect, June to September 2026** | No experience section or mention of Global Dream Connect anywhere in code. | **Missing** |
| **Project "Contrib": code-aware BM25 search (SQLite FTS5), 77.8% Hit@5, 0.631 MRR on 18 development-set queries** | Not listed in `PROJECTS` (`constants.tsx`). SQLite / FTS5 / BM25 / IR evaluation are not mentioned in Skills or Stats either. | **Missing** |
| **Project "ORCA": 9 marine agents; parallel scheduling cut median latency 52.54% vs serial, measured with synthetic agents** | Not listed in `PROJECTS` (`constants.tsx`). | **Missing** |

**Additional positioning mismatch:**
- All 3 projects currently featured (`CodeGenesis`, `GreenPlate`, `Face Recognition Attendance System`) omit your strongest measurable AI engineering projects (`Contrib` and `ORCA`), and `Footer.tsx` says `"Aspiring AI Engineer"` rather than aligning with `"AI Systems Engineer"` and your experience as an AI Development Associate.
- `Stats.tsx` headlines `"30% LLM Workflow Optimization"`, `"18+ AI & Backend Projects Built"`, `"6 Production-Ready Deployments"`, and `"8+ Professional Certifications"`, which are unverified on the page and disconnected from the concrete, defensible metrics on your resume (`77.8% Hit@5`, `0.631 MRR`, `52.54%` median latency reduction).

---

## 10. What Already Works Well (Keep)

- **Clean data separation:** `constants.tsx` + `types.ts` centralize personal info, stats, projects, and skills cleanly, making content updates straightforward.
- **Focused, scannable component structure:** Small, readable React + TypeScript components (`Hero`, `Stats`, `Skills`, `Projects`, `Navbar`, `Footer`, `GmailConfirmModal`) with zero TypeScript errors (`tsc --noEmit` passes).
- **Strong core aesthetic direction:** Indigo accent palette on crisp neutral light/dark surfaces with Inter typography and restrained card spacing feels modern and appropriate for an AI engineering portfolio.
- **Working dark/light mode plumbing** with `class` strategy and `localStorage` persistence (just needs `prefers-color-scheme` default, `try/catch`, and an anti-FOUC inline script).
- **Solid modal accessibility foundation (`GmailConfirmModal.tsx`):** Already implements `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, Escape-to-close, and backdrop click dismissal.
- **All GitHub repos, live Netlify URL, and Google Doc resume link resolve with HTTP `200`.**
- **Nice interaction polish:** Scroll progress bar, smooth section observer in `Navbar`, and highlighted `"core specialization"` skill badges give clear visual hierarchy (once tooltips are made keyboard/touch accessible).
- **Search indexing scaffolding already started:** `robots.txt`, `sitemap.xml`, and Google Search Console verification file are already present (just need moving to `public/` and updating).
- **Strong, sharp headshot** (`headshot.png`) ready to be re-exported as optimized WebP/AVIF variants for avatar/OG/favicon use.
