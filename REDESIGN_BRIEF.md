# Portfolio redesign brief

## Goal
A recruiter should learn within 10 seconds that I am an AI Engineer candidate, see two measured projects, and be able to open my resume. Use PORTFOLIO_AUDIT.md for context.

## Rules
- Work on a new git branch `redesign`. Do not push, merge or deploy.
- Use only the facts in this brief and in my existing code. Never invent metrics, links, features, screenshots or testimonials. If something is missing, hide that element and list it for me.
- Keep React, TypeScript, Vite and the data-in-`constants.tsx` structure.
- Work in the phases below. After each phase, summarise the changes and wait for my OK.

## Phase 1: fix the foundation
- Remove `*.json` from `.gitignore` and track `package.json`, `package-lock.json` and `tsconfig.json`. Add `.env*`, `dist/` and `.DS_Store`; untrack `.DS_Store`.
- Replace the Tailwind CDN with the locally installed Tailwind (config, PostCSS, `index.css`). Remove the importmap.
- Move static files into `public/`.
- Remove the `GEMINI_API_KEY` define in `vite.config.ts`, the unused `@google/genai` package, `metadata.json` and empty folders.
- Confirm `npm run build` passes.

## Phase 2: structure and content
Order: Hero, Featured projects, Experience, Other projects, Skills, Education and certifications, Contact, Footer.
Navbar: Projects, Experience, Skills, Contact, and a "Resume" button (replaces "Hire Me").

### Hero
- H1: Sk Akib Ahammed
- Role: AI Engineer
- Line: I build multi-agent systems and code search tools in Python, and measure how they perform.
- Status: Open to AI Engineer internships · B.Tech CSE, expected July 2028
- Buttons: View projects, Resume (`/resume.pdf`), GitHub, LinkedIn

Delete the stats strip (18+, 6, 30%, 8+).

### Featured project 1: Contrib
"Open-source for open-source"
- Code-aware BM25 search engine built on SQLite FTS5
- 77.8% Hit@5 and 0.631 MRR across 18 issue-to-file queries on the development set
- Repository indexing and caching for code search and Q&A with file citations
- Backend for issue analysis with optional LLM-generated patch recommendations
- Custom evaluation tooling to compare search configurations

### Featured project 2: ORCA
"Marine ecosystem reasoning with collaborative agents"
- Dependency-driven orchestration of 9 specialised agents with parallel tiers and per-agent tracing
- 52.54% lower median latency and 53.69% lower p95 latency than serial scheduling (30 requests per configuration, synthetic agents)
- FastAPI server with Qwen-powered query routing and response generation
- MLX KV/prefix caching to reuse system-prompt states

Always show the qualifiers "development set" and "synthetic agents" next to the numbers.

Each featured project is a large, full-width block with: problem, approach, result, stack, repo link, and a simple architecture diagram in SVG. Draw the diagram from the project's real code. If you cannot access the code, ask me; do not guess.

### Experience
Global Dream Connect (GDC), Associate, AI Development Department, June 2026 to September 2026
- Built a Python web scraper with intent-driven link prioritisation and page classification
- Designed pipelines for entity extraction, source attribution and deduplication
- Added error handling with caching and browser-based fallbacks
- Validated scraping logic against local test fixtures and fixed link-discovery issues

### Other projects
CodeGenesis, GreenPlate and Face Recognition Attendance System as compact cards. Remove the "30%" claim and "production-ready".

### Skills
Compact grouped text list, no tooltips.
- Languages: Python, Java, SQL, C
- LLM and agents: LangGraph, LangChain, LlamaIndex, CrewAI
- ML: scikit-learn, TensorFlow, NumPy, Pandas, model evaluation
- Backend and tools: FastAPI, Flask, SQLite FTS5, Docker, Git

### Education and certifications
- B.Tech in Computer Science and Engineering, Techno International Newtown (MAKAUT), Kolkata, expected July 2028
- IBM: Generative AI Fundamentals Specialization, Coursera, 2025
- Kaggle × Google: 5-Day AI Agents Intensive Course, December 2025
- AWS: Essentials of Prompt Engineering, July 2025
- Microsoft: AI and Machine Learning Algorithms and Techniques, July 2025
- Microsoft: Foundations of AI and Machine Learning, May 2025

### Contact and footer
- Heading: Get in touch
- Email (`mailto:` plus a copy button; remove the Gmail modal), LinkedIn, GitHub
- Do not show a phone number anywhere
- Remove "Aspiring"

## Phase 3: design
- Clean, technical and calm. Remove the Three.js scene and its packages, the blur blobs, pulsing dots and the solid purple banner.
- Dark: background `#0B0D12`, surface `#12151C`, text `#E8EAF0`, muted `#9AA3B2`, accent `#8B93FF`.
- Light: background `#FAFAF8`, surface `#FFFFFF`, text `#14161C`, muted `#555D6B`, accent `#4338CA`. Button text must meet contrast in both themes.
- Inter for text; JetBrains Mono for metrics and tags.
- Max width about 1100px, left-aligned headings, 12px card radius, 80px section spacing (56px on mobile).
- Desktop hero: text on the left; on the right a small "results" panel showing the Contrib and ORCA numbers with their qualifiers. On mobile it goes below the text. The name should fit on one line on desktop.
- Animation: subtle fades only; respect `prefers-reduced-motion`.
- Theme follows the system setting by default, with a toggle and no flash on load.

## Phase 4: quality
- Add meta description, canonical URL, Open Graph and Twitter tags, a 1200×630 preview image and `Person` structured data. Site: https://skakibahammed.netlify.app/
- Fix the sitemap anchors and update the README.
- Keyboard access, visible focus, skip link, labels on icon buttons.
- Optimise the headshot.
- Check at 390px, 768px and 1440px: no horizontal scroll or overlap. Provide screenshots; if you cannot take them, tell me.
- Run Lighthouse if available, aiming for 90+ in each category. Report real scores only.
