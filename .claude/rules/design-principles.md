# Design principles: reuse without over-engineering

Routing rationale: every code change either reuses, duplicates, or abstracts, so this loads every session. **General** (candidate for the shared layer).
Source of truth: [docs/architecture/04-design-principles.md](../../docs/architecture/04-design-principles.md) — read its "In this repository" section for where shared code lives.

## Must

- Search the repository for the same behavior (names, synonyms, input type, wrapped platform API) before writing a new function, type, constant, or component; reuse what exists.
- Extract shared code when the same knowledge must change together in two places, or the same logic appears three times; put it in the lowest module all callers may depend on.
- When extracting, replace every existing copy in the same change and test the helper once where it lives.
- Report reused code, extracted helpers (with replaced copies), and duplicates kept on purpose.

## Never

- Never merge code that only looks alike but changes for different reasons, or that needs a flag/mode/callback used by one caller to share.
- Never widen a public API only to dedupe internal, demo, or test code.
- Never add options, extension points, interfaces, factories, tokens, or generic parameters with a single use "for later", or a layer that only forwards calls.
- Never make a lower module depend on a higher one to share code.

## Validate

- Reviewers and the verifier check new helpers against existing ones (`grep -rn "^export function" projects --include="*.helpers.ts"`) and the report's reuse list.
