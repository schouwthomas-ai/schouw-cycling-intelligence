# SCI 0.4 — Garmin Data Engine

## Goal

Create a reliable, privacy-conscious data layer for the SCI adaptive Quarter Triathlon coach. The app must distinguish measured Garmin data from manually entered values and must never pretend a sync succeeded when it did not.

## Current baseline

- SCI Dashboard 0.3 is a static-hosted Progressive Web App (PWA).
- The current ride analysis and weekly coach use manual browser inputs.
- The connected Garmin data source can currently provide daily wellness summaries, including sleep, HRV, resting heart rate, stress and Body Battery.
- The recent activity query returned zero activities for 2026-12-15 through 2026-12-22. Activity ingestion therefore needs explicit connection/status diagnostics.
- The current PWA stores its app shell for offline opening; it has no backend, authenticated user store, or Garmin sync service.

## Integration decision

Target an authorized Garmin integration. Before implementation, confirm the applicable Garmin developer program/API access, product eligibility, permissions, data scopes, terms, and approval process. Do not scrape Garmin Connect, automate its private web interface, ask the athlete for their Garmin password, or put API credentials in browser code or this repository.

Until authorized activity access is available, support a clearly labelled manual FIT-file import as a bridge. Keep wellness summaries from an authorized connected source separate from FIT-imported activity data.

## Data contract

Normalize incoming records into a source-aware model:

### Athlete wellness snapshot

- observed_at (UTC timestamp)
- resting_heart_rate_bpm
- sleep_duration_minutes and sleep_score (when supplied)
- hrv_nightly_ms (when supplied)
- stress_average (when supplied)
- body_battery_charged and body_battery_drained (when supplied)
- source, source_record_id, imported_at

Missing values remain null; do not infer them.

### Training activity

- source_activity_id and source
- sport / sub_sport
- started_at (UTC), duration_seconds
- distance_meters
- average and maximum heart rate
- average cadence
- elevation gain
- power metrics when supplied
- training effect / load only when supplied by source
- FIT file provenance when imported

Preserve the original source values and units where practical. Do not label SCI's experimental Effort Index as Garmin Training Load, FTP, or a validated physiological metric.

## Sync architecture

1. Browser PWA talks only to an SCI backend over authenticated HTTPS.
2. Backend owns Garmin authorization, token refresh, secrets, webhook/polling handling, and provider-specific API calls.
3. Provider adapters map Garmin responses and FIT imports into the normalized data contract.
4. Store source IDs and sync cursors so imports are idempotent and can be retried safely.
5. Record last successful sync, last attempted sync, data coverage, permission errors, and per-source status.
6. Show stale/missing data explicitly in the app; never silently replace it with fabricated defaults.

No credentials, access tokens, refresh tokens, or personal activity files should be committed to Git.

## First implementation milestones

### 0.4.1 — Data readiness and status
- Add a data-source status model: Connected, Needs authorization, Import only, Stale, or Error.
- Display last successful sync and date coverage.
- Add a diagnostic state for the current case where wellness data is available but the activity query returns no records.

### 0.4.2 — FIT import bridge
- Add an explicit FIT file upload/import flow.
- Validate file type and parsing errors.
- Preview activity date, sport, duration, distance and available metrics before saving.
- Deduplicate repeated imports using stable source/file identifiers.
- Clearly label these records as FIT imports.

### 0.4.3 — Authorized Garmin activity sync
- Implement only after API access, scopes, and terms are confirmed.
- Keep provider credentials on the server.
- Add retry handling, audit logs, revocation, and deletion/export controls.

### 0.4.4 — Coach integration
- Use normalized activity and wellness history in the adaptive coach.
- Explain which data informed each recommendation and how fresh it is.
- Keep symptom/pain checks conservative; the coach is not a medical diagnostic tool.

## Acceptance criteria

- The app never claims Garmin is connected unless an authenticated sync has succeeded.
- The athlete can see source, freshness, and date coverage for every data category.
- Duplicate activity imports do not create duplicate workouts.
- Missing metrics remain missing rather than being estimated.
- API secrets never reach the client bundle, logs, or Git history.
- The coach can operate in a clearly labelled manual/import-only mode when live sync is unavailable.
