# storefront-web

Larder: the customer web app for the supplier ordering platform. A single-page app (React, TypeScript, Vite) that talks to the Storefront service API and is built as static files only.

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Dev server with `/api` proxied to `http://localhost:8080` |
| `npm run build` | Typecheck and build to `dist/` |
| `npm run typecheck` | `tsc -b --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | Vitest |
| `npm run gen:api` | Regenerate `src/api/schema.d.ts` from `api/openapi.yaml` |
| `npm run check:api` | Fail if `src/api/schema.d.ts` is out of date |
| `npm run check:dist` | Fail if `dist/` is missing or contains dev-only sign-in code |

## Running locally

1. Start Storefront with its `local` profile on `:8080`. That profile accepts unsigned tokens.
2. Copy `.env.example` to `.env.local` and fill in the values.
3. `npm install && npm run dev`. The dev server proxies `/api` to Storefront; set `STOREFRONT_URL` in `.env.local` to point it elsewhere (default `http://localhost:8080`).
4. Use the dev-only sign-in and enter the Cognito user `sub` of an existing client.

## Configuration

| Variable | Meaning |
|----------|---------|
| `VITE_API_BASE_URL` | API base path, `/api` by default |
| `VITE_SUPPLIER_NAME` | Supplier name shown in the app |
| `VITE_OIDC_AUTHORITY` | OIDC issuer, `https://cognito-idp.<region>.amazonaws.com/<user-pool-id>` |
| `VITE_OIDC_CLIENT_ID` | Cognito app client id |
| `VITE_OIDC_REDIRECT_URI` | Sign-in callback URL. Must point to the app's `/callback` path, e.g. `https://<app-domain>/callback`, and be registered in the Cognito app client's callback URLs |
| `VITE_OIDC_POST_LOGOUT_REDIRECT_URI` | Where to land after sign-out. Must be registered as an allowed sign-out URL in the Cognito app client |
| `VITE_OIDC_LOGOUT_URL` | Cognito hosted logout URL, `https://<domain>/logout` |
| `VITE_OIDC_SCOPES` | Requested scopes, `"openid email"` |

## Deployment

The build is static files served behind CloudFront, with `/api` forwarded to Storefront and an SPA fallback to `index.html`. The infrastructure for this is a separate (infra) ticket.

## API contract

`api/openapi.yaml` is copied from the Storefront branch `storefront-service` at commit `04e4182` plus uncommitted working-tree edits that add `productName`, `lineTotal` and `total` to orders. It is not reproducible from a pushed commit yet. Re-sync it and update this note once that Storefront change lands on `develop`. Regenerate types with `npm run gen:api`.
