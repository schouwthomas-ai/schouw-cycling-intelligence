# SCI 0.4.1 — Data status model

## Purpose

SCI must show the difference between data available inside this app, data available elsewhere, and integrations that are not implemented. The dashboard must never imply that Garmin is connected simply because the athlete uses Garmin Connect or another connected service.

## Source states

- `connected`: a successful source sync exists and is no older than 72 hours.
- `stale`: a successful sync exists but is older than 72 hours.
- `not_connected`: no successful sync timestamp exists.
- `planned`: the source workflow is not implemented yet.
- `import_only`: a future FIT import path is available, without implying live Garmin sync.
- `active`: manual check-in is available in the browser.

## Data integrity rules

- No successful sync timestamp means “Never”, not a guessed date.
- Missing coverage remains “None received”.
- Coverage is shown only when both start and end dates are supplied.
- Invalid sync timestamps are rejected.
- The model does not invent sleep, HRV, heart rate, activity, power, or training-load values.
- The current dashboard remains in `manual_prototype` mode until a real authorized integration exists.

## Freshness

A source is considered stale after 72 hours. This is a dashboard freshness indicator, not a medical or training-readiness threshold.

## Current implementation boundary

SCI 0.4.1 adds the reusable status model, dashboard diagnostics, and unit tests. It does not add a backend, Garmin authorization, API credentials, automatic sync, or FIT upload. Those remain separate milestones.
