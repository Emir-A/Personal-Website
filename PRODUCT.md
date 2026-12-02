# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Product Purpose

Emyr Fauzan’s personal website. It began as a course project and is now intended to stand on its own as a long-term home for his profile, work, and writing. The course is part of its history, not the site’s purpose going forward.

## Users

Visitors can learn about Emyr, browse his work, and find ways to get in touch. A primary audience has not yet been selected; do not assume the site is primarily for recruiters or course evaluators.

## Capabilities and Constraints

- The homepage presents an introduction, experience and education, projects and their links, technologies, and contact information. The blog is a separate area for writing.
- Preserve Astro and the responsive navigation. The homepage and Blog are dark only, without a theme switch. The homepage uses the first pixel dawn and keeps its pause/play control. Background effects must not obscure content or prevent interaction and should have a still version for reduced motion.
- The most important visitor action is undecided. Keep projects, résumé access, contact, and writing discoverable without treating any one of them as the confirmed objective. Verify links and assets before presenting them as available.

## Evidence on Hand

- Profile and project entries: `src/data/home.json` and `src/data/projects.json`.
- Experience and technology entries: `src/data/career.json` and `src/data/tech.json`.
- Blog source: `src/content/blog/`. Verify publication status and distinguish sample content from actual writing.
- Project origin and template attribution: `README.md` and `LICENSE`.

## Product Principles

- Present this as a personal site first, not as a course submission or a recruiter funnel by default.
- Let visitors explore the work and follow real source links where available; do not invent evidence or claims.
- Keep content easy to find and read before adding visual effects.
