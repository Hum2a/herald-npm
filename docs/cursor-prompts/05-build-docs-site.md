# Prompt Kit 05 — Build the Docs Site

## Context

You are building the Herald documentation and marketing site in `apps/web`.
It is built with React + Vite, deployed to Cloudflare Pages, and dogfoods
Herald itself for its own "What's New" section.

## Before you start

Read:
1. `.cursor/rules/007-documentation.mdc`
2. `docs/llms.txt` — full API reference
3. `docs/STORAGE.md` — storage recipes to include
4. `docs/ADAPTERS.md` — adapter docs

## Site structure

```
apps/web/src/pages/
├── /                          Landing page
├── /docs/getting-started/     Install, quick-start, concepts
├── /docs/adapters/            One page per adapter
├── /docs/seen-state/          Storage recipes per stack
├── /docs/components/          Component API reference
├── /docs/api-reference/       Full TypeScript interfaces
├── /docs/llms                 LLM-readable project summary
├── /examples/                 Live interactive demos
└── /changelog                 Herald dogfooding itself
```

## Design direction

- Clean, technical, high-contrast
- Code-first — large syntax-highlighted examples dominate
- Minimal prose — every sentence earns its place
- The changelog page should use `<HeraldWidget>` with a real adapter

## Definition of done

- [ ] Landing page with install command, short value prop, links to docs
- [ ] Getting started guide covers install → first entry in under 10 minutes
- [ ] All built-in adapters have docs pages with runnable examples
- [ ] All storage recipes from `docs/STORAGE.md` have dedicated pages
- [ ] `/docs/llms` page exists with full prose summary
- [ ] `/changelog` uses HeraldWidget pointing at the release JSON files
- [ ] Deployed to Cloudflare Pages via `docs.yml` workflow
