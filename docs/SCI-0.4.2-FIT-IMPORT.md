# SCI 0.4.2 — Local FIT activity import

## Scope

The dashboard accepts `.FIT` activity files and parses them locally in the browser. The original binary file and GPS track are not uploaded or retained. The app stores up to 30 aggregate activity summaries in local browser storage.

## Initial fields

Where present in standard FIT record/session messages, SCI extracts sport, start time, duration, distance, average speed, average and maximum heart rate, and average cadence. Missing values remain unavailable; SCI does not estimate them.

## Limitations

- This is an experimental first parser, not the full Garmin FIT SDK.
- It does not currently import GPS tracks, power metrics, laps, swim lengths, wellness data, or Garmin training load.
- Some FIT variants or developer-field-heavy files may not be fully represented.
- Imported summaries remain on the device/browser and are not synced between devices.
- FIT import does not create a Garmin account connection or live synchronization.

## Privacy

FIT parsing is performed in the browser. Only the extracted summary is saved to local storage, with a maximum of 30 entries. The user can clear browser site data to remove the locally stored summaries.
