# Portfolio audit: fix plan

**Status: proposed.** The numbers below match the ten audit findings. Keep the first pixel dawn, the Contact aurora, and the single pause/play button. The homepage and Blog stay dark only. Placeholder content and layout redesign are out of scope.

Start with **#1**; it affects visitors today and needs no product decision. Before implementing **#3, #6, or #10**, confirm whether any deployed build uses the optional profile or tech API. Before **#5**, confirm the real host and public URL. Neither decision blocks the other fixes.

## Must fix

- [ ] **#1 — Make the hero introduction readable without changing the landscape.** In `src/components/home.astro`, put a dark backing directly behind the intro text lines, not across the hero. Keep the sun, ridges, and cloud positions unchanged. **Pass:** sample the rendered foreground and backing behind the letters, including “system security,” at actual viewport sizes 853×1000, 1600×1000, and 433×937. Body text must reach 4.5:1 at normal and doubled text size, paused and moving.

- [ ] **#2 — Stop treating profile text as HTML.** In `home.astro`, render the existing `intro` field as escaped text instead of passing `introHtml` to `set:html`. Keep any intentional emphasis in the local template. Update `src/utils/profile.ts` and `src/data/home.json` to match the chosen data path. **Pass:** a test intro containing the literal text `<em>example</em>` displays as text, not as an HTML element.

- [ ] **#3 — Make the data source explicit and reliable.** Prefer local JSON if no deployment needs the API: remove the optional fetches from `src/utils/profile.ts` and `src/components/tech.astro`, and retire the API instructions in `.env.example`. If the feed is needed, document `PUBLIC_API_BASE_URL`, bound the fetch time, and check the HTTP status and the fields actually used before rendering. Fall back to local data on failure. **Pass:** local-only builds make no API requests. If the API stays, test a valid response, a JSON 503 error, and a malformed success response; every build must finish with the expected content and exit successfully. The earlier Windows API test emitted pages but exited nonzero, so generated HTML alone is not a pass.

- [ ] **#4 — Update vulnerable build dependencies separately.** Record a fresh `npm audit` baseline, update affected packages in `package.json` and `package-lock.json`, and avoid `npm audit fix --force`. **Pass:** from a clean install, run `npm run astro -- check`, `npm run build`, and `npm audit`. Open the built homepage and Blog and verify optimized images load. Record any remaining high or critical advisory and its affected usage; do not mark it resolved just because the build passes.

## Should fix

- [ ] **#5 — Give contributors one correct deployment path.** Once the host is confirmed, put its verified absolute URL in `README.md`. For root-hosted Netlify or Vercel, remove `.github/workflows/deploy.yml` only after confirming it is unused. For GitHub project Pages, change the workflow trigger from `master` to `main`, configure the repository base path in `astro.config.mjs`, and fix root-relative navigation, Blog links, asset URLs, and homepage route checks. **Pass:** serve a preview at the intended base path; follow Home → Blog → Portfolio, open a direct Blog URL, and check images, favicon, and homepage motion control. No production deployment is part of this plan.

- [ ] **#6 — Use one profile for the title, hero, and Contact.** Implement with #3. In `src/pages/index.astro`, load one profile and pass it to `home.astro` and `contact.astro`; keep Contact’s `showInContact` filter. **Pass:** change one visible social URL in a test profile. Both sections show the new URL and neither contains the old one. Expect zero profile requests for local JSON, or one per homepage build for a retained API.

- [ ] **#7 — Keep Blog dates stable across build machines.** Set `timeZone: 'UTC'` in the date formatters in both `src/pages/blog.astro` and `src/pages/blog/[slug].astro`. **Pass:** in an isolated fixture, build a published post dated `2026-06-10` under UTC and `America/Los_Angeles`. Both the list and article must show June 10 in both builds. Leave the real draft unpublished.

- [ ] **#8 — Keep two small regression checks in the repo.** Add one browser check for shared motion and one check against the built Blog. **Pass:** the visible hero changes while playing, stops after pause, stays paused on reload, and resumes on request; Contact honors the same setting and system reduced motion keeps both scenes still. A draft must be absent from the list **and** have no generated article; a published fixture must appear in both. Document one command to run the checks.

## Cleanup after the behavior is covered

- [ ] **#9 — Remove retired light-mode code.** Delete the unused `src/components/theme-toggle.astro`, four light palette blocks in `src/styles/global.css`, and the light-only texture rule in `src/pages/index.astro`. Keep the dark palette and first-dawn renderer intact. **Pass:** homepage and Blog stay dark with a light OS preference and an old saved light setting. Neither page has a theme switch; homepage pause/play still works.

- [ ] **#10 — Remove unused icon collections.** After #3, check icon names in local content and any retained live feed. Remove `@iconify-json/devicon-plain` and `@iconify-json/vscode-icons` from the manifest and lockfile only if neither source uses them. **Pass:** a clean install and build succeed, and navigation, project, tech, and contact icons still render.

**Finish:** Run the build, Astro checks, and the new regression checks on the combined changes. Keep any failed or unverified check open. Do not publish, change hosting, or replace project content as part of verification.
