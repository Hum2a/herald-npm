# Documentation Rules

## Code documentation

- Every public export: JSDoc with `@example`
- Every adapter: JSDoc with minimal example and optional advanced example
- Keep prose minimal — code first, explanation after

## Docs site

- Every adapter has a dedicated page under `/docs/adapters/[name]`
- Custom adapters documented at `/docs/adapters/custom`
- Every storage recipe has a dedicated page under `/docs/seen-state/[stack]`
- Styling guide at `/docs/styling`
- Every example on the docs site must be runnable — no pseudo-code
- The `/docs/llms` page is a complete, prose summary of all Herald concepts

## Contributor docs

- `docs/PLAYGROUND.md` — consumer test app
- `docs/SCRIPTS.md` — root script catalog
- `docs/STYLING.md` — CSS attribute reference

## llms.txt

Update `docs/llms.txt` whenever:
- A new adapter is added
- A public interface changes
- A new seen state preset is added
- The `herald()` config shape changes

## Writing style

- Assume the reader is a competent developer
- Write from what the developer controls, not how Herald is implemented internally
- Active voice: "Pass a `seen` adapter" not "A `seen` adapter should be passed"
- Code examples use real variable names, not `foo` or `bar`
- Stack-specific examples are labelled clearly: "Next.js + Prisma", "SvelteKit + Drizzle"
