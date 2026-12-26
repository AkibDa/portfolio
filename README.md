# Sk Akib Ahammed — AI Engineer Portfolio

Personal portfolio website live at [https://skakibahammed.netlify.app/](https://skakibahammed.netlify.app/).  
[![Netlify Status](https://api.netlify.com/api/v1/badges/22bff30a-d426-4db7-abb1-b4187d5d917f/deploy-status)](https://app.netlify.com/sites/skakibahammed/deploys)

## Overview

Single-page portfolio highlighting measured AI engineering work (**Contrib** and **ORCA**), experience, earlier projects, skills, education, certifications, and contact links.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 6**
- **Tailwind CSS 3** (local PostCSS build, semantic light/dark CSS tokens)
- **Framer Motion** (subtle opacity fades respecting `prefers-reduced-motion`)
- **Lucide React** icons

## Content & Structure

- `constants.tsx` — single source of truth for personal info, featured projects, experience, other projects, skills, education, and certifications.
- `types.ts` — TypeScript interfaces for portfolio data.
- `components/` — modular section components (`Navbar`, `Hero`, `FeaturedProjects`, `ArchitectureDiagrams`, `Experience`, `OtherProjects`, `Skills`, `Education`, `Contact`, `Footer`).
- `public/` — static assets copied directly into `dist/` (resume PDF, optimized headshot, Open Graph image, `robots.txt`, `sitemap.xml`, Search Console verification).

## Development & Build

```bash
npm install
npm run dev      # Start Vite dev server on http://localhost:3000
npm run build    # Type-check with tsc and build to dist/
npm run preview  # Preview the production build locally
```

## Deployment

Deployed on **Netlify** from `npm run build` publishing `dist/`.

## License

MIT
