# SCI Garmin Personal API foundation

This is the first backend slice for the single-athlete SCI installation. It is designed for Garmin's **Personal API** and must remain personal and non-commercial under Garmin's terms.

## Current scope

- Cloudflare Worker entry point in `worker/src/index.js`.
- Public `GET /health` checks the D1 binding with a harmless `SELECT 1`.
- Protected `GET /api/garmin/status` reports configuration presence only.
- Protected `POST /api/garmin/test` exchanges the server-side Garmin Personal API key for a short-lived access token and reports success/failure only. It never returns, logs, or persists the token.
- D1 schema migration for sync diagnostics, normalized activities, and daily wellness snapshots.

This is not yet a historical sync or scheduled sync. Activity and wellness ingestion will be added only after the key exchange is tested against the real account and the endpoint response shape is confirmed.

## Cloudflare secrets and binding

Configure these in the Worker production environment:

- D1 binding: variable name `SCI_DB`, database `sci-garmin-db`.
- Secret `GARMIN_API_KEY`: the Personal API key created by the athlete in Garmin Connect. Never commit it or paste it into chat.
- Secret `SCI_ADMIN_TOKEN`: a long, random bearer token used to protect private API routes. Keep it private; do not put it in the public dashboard.

Allow the dashboard origin `https://schouwthomas-ai.github.io` only. The Worker does not enable wildcard CORS.

## Routes

- `GET /health` — public service/database readiness.
- `GET /api/garmin/status` — requires `Authorization: Bearer <SCI_ADMIN_TOKEN>`.
- `POST /api/garmin/test` — same authorization; requires `GARMIN_API_KEY`.

## Deploy and migrate

The Worker is currently created in Cloudflare's dashboard. Apply `worker/migrations/0001_initial.sql` to the D1 database using the Cloudflare D1 console. Add the secrets in Worker Settings → Variables and Secrets.

The current dashboard-created Worker is manually deployed. Do not connect this Worker to the GitHub Pages deployment workflow. For repeatable deployments, add a separate Worker-specific Wrangler configuration after obtaining the D1 database ID from Cloudflare; never guess that ID.

## Security

- Never commit Garmin API keys, access tokens, or the admin bearer token.
- Never expose Garmin credentials to browser JavaScript.
- The Personal API access token is valid for up to 24 hours; Garmin does not provide refresh tokens. Obtain a fresh token with the Personal API key when needed.
- The Personal API is read-only and intended for one user's personal, non-commercial use.
