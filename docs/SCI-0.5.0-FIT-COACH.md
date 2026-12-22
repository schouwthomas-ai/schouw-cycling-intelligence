# SCI 0.5.0 — FIT activity data in weekly coaching

## Scope

SCI can summarize locally imported FIT activity summaries from the trailing seven days and use those counts to prefill the weekly check-in's swim, bike, and run fields.

The athlete must press **Use FIT data for last 7 days**. The values remain editable, and the athlete must review them before generating guidance. The strength count is deliberately left unchanged and remains a manual input.

## Counting rules

- Only activities with a parseable `startTime` inside the trailing seven-day window are considered.
- Running, cycling, and swimming activities map to the matching check-in fields.
- Other sports are reported as unmapped and are not silently classified as strength or endurance sessions.
- Activities outside the window, in the future, or with invalid timestamps are ignored.
- Counts are based only on FIT files imported into this browser. Missing imports are not inferred.

## Limitations and safeguards

- This does not create Garmin Connect authorization, live synchronization, or wellness ingestion.
- The FIT parser remains experimental and supports only a subset of FIT message types and fields.
- The coach still uses the athlete's manual readiness, fatigue, sleep, and pain check-in.
- FIT activity counts are session counts, not training load, intensity, recovery, or medical advice.
- Duplicate imports may be counted more than once; review the imported activity list and adjust the counts if necessary.
- The original FIT file and GPS track are not uploaded or retained by this workflow.
