"use strict";

const DAY_MS = 24 * 60 * 60 * 1000;

function summarizeFitTrainingWeek(history, now = Date.now(), days = 7) {
  if (!Array.isArray(history)) throw new Error("FIT history must be an array.");
  if (!Number.isFinite(now) || !Number.isInteger(days) || days < 1 || days > 31) {
    throw new Error("A valid reference time and a window of 1–31 days are required.");
  }

  const from = now - days * DAY_MS;
  const counts = { swim: 0, bike: 0, run: 0 };
  let includedActivities = 0;
  let unclassifiedActivities = 0;

  for (const activity of history) {
    if (!activity || typeof activity.startTime !== "string") continue;
    const timestamp = Date.parse(activity.startTime);
    if (!Number.isFinite(timestamp) || timestamp <= from || timestamp > now) continue;

    const sport = String(activity.sport || "").toLowerCase();
    if (sport === "swimming" || sport === "swim") counts.swim += 1;
    else if (sport === "cycling" || sport === "bike") counts.bike += 1;
    else if (sport === "running" || sport === "run") counts.run += 1;
    else { unclassifiedActivities += 1; continue; }
    includedActivities += 1;
  }

  return {
    windowDays: days,
    from: new Date(from).toISOString(),
    to: new Date(now).toISOString(),
    counts,
    includedActivities,
    unclassifiedActivities
  };
}

const SCIFitTrainingData = { summarizeFitTrainingWeek };
if (typeof module !== "undefined" && module.exports) module.exports = SCIFitTrainingData;
if (typeof globalThis !== "undefined") globalThis.SCIFitTrainingData = SCIFitTrainingData;
