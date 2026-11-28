# MYG Portfolio — Claude Development Plan

**Audit first. No code changes until the audit and roadmap are approved.**
Repository: nicewo/mygultekin-site
## Mission
Make this repository reproducible, stable, maintainable and accurately documented. Preserve existing useful behavior; avoid speculative rewrites.
## Phase 0: Audit only
Read README/docs/source/project files/configuration/history. Verify README claims. Classify features implemented/partial/placeholder/broken/unverified. Run available build/tests and record exact commands/results. Check secrets, .gitignore, dependency/runtime versions, TODOs, duplicated/dead code and unsafe defaults. Report evidence with paths, blockers, risks and unknowns. Do not edit files.
## Specific audit focus
Static site build/validation, responsive/mobile, accessibility, performance, SEO, broken links, portfolio content accuracy, Firebase auth/panel rules, PWA cache, deployment smoke tests and privacy.
## Phase 1: Hygiene and baseline
After approval: fix confirmed documentation/config hygiene, dependency pinning, ignore rules, reproducible build/test baseline; CI if justified.## Phase 2: Prioritized implementation
Derive tasks from findings. For each task specify priority, rationale, dependencies, scope, risk/effort and acceptance criteria. Correctness/security/reliability before polish.\## Phase 3: Tests and verification
Add regression/unit/integration tests. Cover normal/failure paths, edge cases and persistence. Label anything not verified in target environment/hardware.\## Phase 4: Documentation and release readiness
Setup/build/run/test, troubleshooting, known limitations, release checklist and deployment steps. Never include secrets.\## Claude workflow
1. Audit only, no edits. 2. Report evidence and roadmap. 3. Wait for approval. 4. Implement one milestone at a time, scoped commits. 5. Run checks after each milestone and report actual results. 6. Ask before destructive changes, migrations, deployments, hardware actions or breaking changes. 7. Update this plan only with verified progress.
## Acceptance
Documented reproducible build/tests; clear scope; critical risks fixed or tracked; core behavior verified; limitations honest
## Checklist
- [x] Audit - [x] Roadmap approved - [x] Hygiene baseline - [ ] Milestones verified - [x] Release docs
## First task for Claude
Read this plan and the entire repo. Return evidence-based audit and roadmap only. Make no edits.
## Progress (2026-11-28)
Audit done; approved by owner. Applied in one maintenance pass:
- ops/vp100dev-web-ssh.sh: Funnel kept (owner requirement) but ttyd and VP100 UI sit behind Caddy (Basic Auth + HttpOnly session cookie for /ws and /token, for iOS WebSocket); password never on ttyd cmdline/env; 401 self-check before Funnel. Caddy auth scheme tested locally. Not yet run on vp100dev.
- GitHub Pages copy redirects to the Firebase site (index.html, 404.html).
- firebase.json: docs/, scripts/, README banner no longer deployed; security headers added.
- Content: release badge v0.2.19 + CI injection (scripts/inject-release.sh, daily scheduled deploy), unshared repos labelled KAYNAK KAPALI, typo, Person JSON-LD, 1200x630 og-image, robots.txt, sitemap.xml, manifest orientation removed, menu aria-controls.
- Deps: Firebase JS SDK 13.4.0, actions/checkout@v7. README rewritten.
Open: Firestore rules still deployed manually; GitHub Pages should be unpublished in repo settings; panel login after header change must be smoke-tested on the live site.
