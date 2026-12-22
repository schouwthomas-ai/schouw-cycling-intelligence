"use strict";

const STALE_AFTER_MS = 72 * 60 * 60 * 1000;

function sourceStatus({ lastSuccessfulSync = null, coverageStart = null, coverageEnd = null, now = Date.now() } = {}) {
  if (!lastSuccessfulSync) {
    return {
      status: "not_connected",
      label: "Not connected",
      lastSuccessfulSync: null,
      coverage: null
    };
  }

  const syncedAt = Date.parse(lastSuccessfulSync);
  if (!Number.isFinite(syncedAt)) {
    throw new Error("lastSuccessfulSync must be a valid ISO date");
  }

  const age = now - syncedAt;
  const status = age > STALE_AFTER_MS ? "stale" : "connected";

  return {
    status,
    label: status === "stale" ? "Stale data" : "Connected",
    lastSuccessfulSync: new Date(syncedAt).toISOString(),
    coverage: coverageStart && coverageEnd
      ? { start: coverageStart, end: coverageEnd }
      : null
  };
}

function fitImportStatus({ available = false, importedActivities = 0, lastImportAt = null } = {}) {
  if (!available) {
    return {
      status: "planned",
      label: "Not available yet",
      importedActivities: 0,
      lastImportAt: null
    };
  }

  return {
    status: "import_only",
    label: "FIT import available",
    importedActivities: Number.isInteger(importedActivities) && importedActivities >= 0
      ? importedActivities
      : 0,
    lastImportAt: lastImportAt || null
  };
}

function buildDataStatus({ wellness, activities, fit, now = Date.now() } = {}) {
  const wellnessStatus = sourceStatus({ ...(wellness || {}), now });
  const activityStatus = sourceStatus({ ...(activities || {}), now });
  const fitStatus = fitImportStatus(fit || {});

  const syncTimes = [wellnessStatus.lastSuccessfulSync, activityStatus.lastSuccessfulSync]
    .filter(Boolean)
    .map(Date.parse);
  const latestSync = syncTimes.length
    ? new Date(Math.max(...syncTimes)).toISOString()
    : null;

  const coverage = [wellnessStatus.coverage, activityStatus.coverage].filter(Boolean);

  return {
    connectionMode: "manual_prototype",
    sources: {
      wellness: wellnessStatus,
      activities: activityStatus,
      fit: fitStatus,
      manual: { status: "active", label: "Available", description: "Manual check-in in this browser" }
    },
    lastSuccessfulSync: latestSync,
    coverage: coverage.length ? coverage : null
  };
}

const SCIDataStatus = { STALE_AFTER_MS, sourceStatus, fitImportStatus, buildDataStatus };\nif (typeof module !== "undefined" && module.exports) module.exports = SCIDataStatus;\nif (typeof globalThis !== "undefined") globalThis.SCIDataStatus = SCIDataStatus;
