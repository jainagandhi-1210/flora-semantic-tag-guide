# Flora semantic tag guidance

Exploratory prototype for helping Zendesk designers choose consistent **Flora Tag** treatments from product meaning — not from color first.

## Run locally

```bash
npm install
npm run dev
```

Requires Zendesk npm registry access for `@zendesk-ui/react-components` (Flora).

## Sections

1. **Understand** — semantic families, color role vs emphasis
2. **Explore** — seeded Zendesk product examples
3. **Try it** — deterministic recommendation engine
4. **Framework** — reusable four-step model

## Architecture

Recommendation logic lives in `src/engine/` and is separate from UI:

- `classifySemanticFamily()`
- `determineColorRole()`
- `determineAttentionLevel()`
- `determineEmphasis()`
- `determineIconNeed()`
- `getFloraTagProps()`
- `recommend()`

V1 is fully deterministic. A future NL/AI layer can interpret ambiguous product context and feed the same engine — AI should not invent Flora visual treatments.

Seeded examples: `src/data/examples.ts` and `src/engine/seedRules.ts`.
