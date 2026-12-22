# Schouw Cycling Intelligence (SCI)

Personal cycling intelligence for Garmin Edge 1050 and Fenix 8.

## Current milestone

- **SCI Core 0.1.0:** heart-rate analysis, cadence analysis, experimental Effort Index, pacing guard, and ride analysis entry point.
- **SCI Dashboard 0.3:** cycling analysis plus an adaptive triathlon weekly check-in for readiness, fatigue, sleep, and swim/bike/run/strength session counts.
- **SCI Adaptive Coach 0.1:** transparent experimental rules engine that recommends recovery, holding load, or cautious progression.
- **Automated checks:** Node.js test suite and GitHub Actions workflow.

## App

Open the SCI app at the GitHub Pages site. The dashboard is a Progressive Web App (PWA): on iPhone, open it in Safari, tap Share, then Add to Home Screen. It can cache its app shell for offline opening after the first successful load.

The current version uses manual check-in inputs. The adaptive coach is a transparent experimental rules engine; it does not yet connect to Garmin or upload data.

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
3. Import and analyze Garmin FIT activity data as an initial data path.
4. Evaluate a Connect IQ implementation for Edge 1050.
