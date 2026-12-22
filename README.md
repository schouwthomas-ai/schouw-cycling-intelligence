# Schouw Cycling Intelligence (SCI)

Personal cycling intelligence for Garmin Edge 1050 and Fenix 8.

## Current milestone

- **SCI Core 0.1.0:** heart-rate analysis, cadence analysis, experimental Effort Index, pacing guard, and ride analysis entry point.
- **SCI Dashboard 0.3:** cycling analysis plus an adaptive triathlon weekly check-in for readiness, fatigue, sleep, and swim/bike/run/strength session counts.
- **SCI Adaptive Coach 0.1:** transparent experimental rules engine that recommends recovery, holding load, or cautious progression.
- **SCI Data Engine 0.4.1:** source-aware status model for Garmin wellness, activities, FIT import, and manual check-ins, including 72-hour freshness diagnostics.
- **SCI FIT Import 0.4.2:** local browser import of Garmin FIT activity summaries. The original file and GPS track are not uploaded or stored.
- **SCI FIT Coach 0.5.0:** use imported FIT sessions from the last seven days to prefill swim, bike, and run counts in the weekly check-in. Strength remains manual.
- **Automated checks:** Node.js test suite and GitHub Actions workflow.

## App

Open the SCI app at the GitHub Pages site. The dashboard is a Progressive Web App (PWA): on iPhone, open it in Safari, tap Share, then Add to Home Screen. It can cache its app shell for offline opening after the first successful load.

SCI supports manual check-ins, local FIT activity-summary import, and optional FIT-based prefill of recent swim, bike, and run session counts. FIT parsing runs in the browser; only aggregate summaries are stored in that browser's local storage. SCI does not yet connect to Garmin, run a backend sync, or upload original FIT files.

## Run the core tests

Requires Node.js 18 or later:

```bash
npm test
```

## Triathlon Assistant

The first adaptive coaching prototype is a transparent rules engine. It uses manually entered readiness, fatigue, sleep quality, pain flag, and last week's session counts. It does not yet import Garmin data or use a remote AI model.

The coaching output is experimental decision support, not a medical assessment or a replacement for a qualified coach. It deliberately avoids increasing all disciplines at once and prioritizes recovery when the check-in indicates low readiness, high fatigue, poor sleep, or reported pain.

## Important metric note

The SCI Effort Index is an experimental internal score. It is not Garmin Training Load, FTP, a medical measure, or a validated physiological metric. It must be evaluated against real ride data before being used for training decisions.

## Planned direction

1. Validate the adaptive coaching rules and user experience.
2. Add secure Garmin data ingestion after confirming the available Garmin developer/API access and authorization requirements.
3. Extend FIT parsing and connect imported activity summaries to training analysis.
4. Evaluate a Connect IQ implementation for Edge 1050.

## SCI 0.4.2 FIT import

Choose a `.FIT` activity file in the dashboard and select **Import activity**. The first implementation reads standard record/session fields such as sport, duration, distance, heart rate, and cadence. It does not import GPS tracks, power analysis, or wellness data. It stores up to 30 aggregate summaries locally in the browser; clearing browser site data removes them. FIT support is experimental and files with unsupported layouts may be rejected.

## SCI 0.4.1 data status

The dashboard distinguishes connected, stale, not-connected, planned, import-only, and manual source states. A source is marked stale after 72 hours. The current app remains in manual prototype mode until a real authorized sync or FIT import is implemented. See [the data status specification](docs/SCI-0.4.1-DATA-STATUS.md).


## SCI 0.5.0 FIT coaching inputs

The weekly check-in can use imported FIT files from the trailing seven days to prefill swim, bike, and run session counts. The athlete explicitly applies the counts and can edit them before requesting guidance. Strength sessions remain manual; other sports are not automatically classified. See [the SCI 0.5.0 scope and safeguards](docs/SCI-0.5.0-FIT-COACH.md).


## SCI 0.6.0 personal training profile

The dashboard now builds a local training profile from imported FIT activity summaries. It shows swim, bike, and run session counts, recorded duration, and recorded distance for the last 7 days, the previous 7 days, and the last 28 days. It uses only imported summaries stored in the current browser; it does not infer missing metrics, calculate Garmin Training Load, or replace recovery/readiness assessment. The profile updates after each import and remains on the device.


## SCI Garmin Personal API backend foundation

A separate Cloudflare Worker foundation is being developed under `worker/` for the single-athlete Garmin Connect Personal API integration. It includes a protected server-side API-key verification route, a D1 readiness check, and an initial schema for normalized activity, wellness, and sync-run records. The Garmin key and admin token are Cloudflare secrets only; they must never be committed or exposed to the browser. The Personal API is read-only and for personal, non-commercial use. Historical sync and scheduled ingestion are not implemented yet. See [the backend setup and security notes](docs/SCI-GARMIN-PERSONAL-API.md).
