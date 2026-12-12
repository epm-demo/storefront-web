# storefront-web

Larder, the customer SPA for the supplier ordering platform (React, TypeScript, Vite).

## Conventions

- All user-facing copy lives in `src/messages.ts`.
- Styling uses CSS variables from `src/styles/tokens.css`.
- No UI component libraries.
- Never hand-edit `src/api/schema.d.ts`; change `api/openapi.yaml` and run `npm run gen:api`.
- Work on a feature branch and merge into `develop`. `main` is reserved for production.
- No secrets, keys or cloud account ids in the repository, including config defaults and test fixtures.
