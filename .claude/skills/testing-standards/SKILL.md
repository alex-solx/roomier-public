---
name: testing-standards
description: getroomier.com testing law — every documented rule, boundary and failure path has a test; Tier 1 pure TypeScript >= 90% line coverage with no silent regression (Vitest); page behaviour proven with Playwright; .astro markup is an untested shell. Always apply when writing tests, changing behaviour, or judging whether work is done in this repository.
---

# Testing law

**Every documented rule, boundary and failure path has a test. Code that only wires or renders does not.**

No feature, bugfix or refactor is done until tests for the changed **behaviour** ship in the same change, `npm run verify` is green, and **Tier 1 coverage is ≥ 90 % and has not dropped** (a drop needs a stated reason, then `node scripts/coverage/check.mjs --update-baseline`).

| Tier        | What                                                                                                                                                                | Tool                                                | Bar                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 1 Logic     | Pure TS: `src/site.ts`, `src/lib/**`, `src/data/*/index.ts`, logic in `src/scripts/**` (parsers, maths), JSON-LD builders, URL rules, copy maps keyed by error code | Vitest, `tests/*.test.ts`                           | Exhaustive named tests; **≥ 90 %** lines over `scripts/coverage/tier1-files.txt`, no silent regression |
| 2 Behaviour | What a visitor sees and does: page loads, menus, players and fallbacks, tool success and every failure, redirects                                                   | Playwright, `e2e/*.spec.ts`, against the built site | Happy path + every visitor-triggerable failure                                                         |
| 3 Shell     | `.astro` markup, CSS, Markdown, assets                                                                                                                              | —                                                   | **Not unit-tested.** Extract decisions, maths and formatting into Tier 1 first                         |

- **Vitest**: `describe` / `it` / `expect`; `it.each` for tables; one behaviour per test, named for the rule; boundaries get their own tests.
- If you can delete the assertion and the test still passes, it is not a test.
- Inject effects (file system, clock, DOM, `fetch`) as parameters so Tier 1 tests need no mocks (`sourceFileFor(url, exists)`).
- **New Tier 1 file → add it to `scripts/coverage/tier1-files.txt` in the same change.**
- Browser tests never touch the network (`stubThirdParties` in `e2e/pages.ts`) and never count as visits.
- The committed smoke suite covers every published page (status, one `h1`, title, description, canonical, no sideways scroll, axe WCAG A/AA, no script or same-origin request errors) in desktop and mobile, Light and Dark. A new page is covered automatically once it is in `PAGES` (and, when a blog is added, once `publishedPaths` in `e2e/pages.ts` lists its posts).
- Story checks run as throwaway specs (skill `browser-verify`); promote one into `e2e/` only when it guards a regression worth keeping.

Commands: `npm run test`, `npx vitest run tests/<file>.test.ts`, `npm run test:coverage && npm run coverage:gate`, `npm run test:e2e`, `npx playwright test -g "<title>"`, and `npm run verify` for everything.

See `docs/testing-standards.md`.
