"use strict";

const DAY_MS = 24 * 60 * 60 * 1000;
const SPORT_MAP = {
  swimming: "swim", swim: "swim",
  cycling: "bike", bike: "bike",
  running: "run", run: "run"
};

function summarizeFitTrainingProfile(history, now = Date.now()) {
  if (!Array.isArray(history)) throw new Error("FIT history must be an array.");
  if (!Number.isFinite(now)) throw new Error("A valid reference time is required.");

  const windows = {
    recent7: { from: now - 7 * DAY_MS, to: now },
    previous7: { from: now - 14 * DAY_MS, to: now - 7 * DAY_MS },
    recent28: { from: now - 28 * DAY_MS, to: now },
    recent90: { from: now - 90 * DAY_MS, to: now },
    allTime: { from: -Infinity, to: now }
  };
  const makeTotals = () => ({
    swim: { sessions: 0, minutes: 0, kilometers: 0, durationActivities: 0, distanceActivities: 0 },
    bike: { sessions: 0, minutes: 0, kilometers: 0, durationActivities: 0, distanceActivities: 0 },
    run: { sessions: 0, minutes: 0, kilometers: 0, durationActivities: 0, distanceActivities: 0 },
    unclassified: 0
  });
  const totals = {
    recent7: makeTotals(),
    previous7: makeTotals(),
    recent28: makeTotals(),
    recent90: makeTotals(),
    allTime: makeTotals()
  };

  for (const activity of history) {
    if (!activity || typeof activity.startTime !== "string") continue;
    const timestamp = Date.parse(activity.startTime);
    if (!Number.isFinite(timestamp) || timestamp > now) continue;
    const sport = SPORT_MAP[String(activity.sport || "").toLowerCase()];
    const matching = Object.entries(windows).filter(([, window]) =>
      timestamp > window.from && timestamp <= window.to
    );
    for (const [name] of matching) {
      if (!sport) {
        totals[name].unclassified += 1;
        continue;
      }
      const item = totals[name][sport];
      item.sessions += 1;
      if (Number.isFinite(activity.durationSeconds) && activity.durationSeconds >= 0) {
        item.minutes += activity.durationSeconds / 60;
        item.durationActivities += 1;
      }
      if (Number.isFinite(activity.distanceMeters) && activity.distanceMeters >= 0) {
        item.kilometers += activity.distanceMeters / 1000;
        item.distanceActivities += 1;
      }
    }
  }

  for (const window of Object.values(totals)) {
    for (const sport of ["swim", "bike", "run"]) {
      window[sport].minutes = Math.round(window[sport].minutes);
      window[sport].kilometers = Math.round(window[sport].kilometers * 100) / 100;
    }
  }

  return { windows: totals, generatedAt: new Date(now).toISOString(), source: "local_fit_history" };
}

const SCIFitTrainingProfile = { summarizeFitTrainingProfile };
if (typeof module !== "undefined" && module.exports) module.exports = SCIFitTrainingProfile;
if (typeof globalThis !== "undefined") globalThis.SCIFitTrainingProfile = SCIFitTrainingProfile;
