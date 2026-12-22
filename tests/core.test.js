"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { analyzeHeartRate } = require("../src/core/heart_rate");
const { analyzeCadence } = require("../src/core/cadence");
const { calculateEffortIndex } = require("../src/core/effort_index");
const { checkPacing } = require("../src/intelligence/pacing_guard");
const { analyzeRide } = require("../src/app");

test("heart rate analysis calculates average, maximum and intensity", () => {
  assert.deepEqual(analyzeHeartRate([120, 140, 160], 200), {
    averageBpm: 140,
    maxBpm: 160,
    intensityPercent: 70
  });
});

test("cadence analysis calculates average and maximum", () => {
  assert.deepEqual(analyzeCadence([80, 90, 100]), {
    averageRpm: 90,
    maxRpm: 100
  });
});

test("effort index calculates an experimental score", () => {
  assert.equal(calculateEffortIndex({
    averageHeartRate: 140,
    maxHeartRate: 200,
    durationMinutes: 60
  }), 70);
});

test("pacing guard detects effort above target", () => {
  assert.equal(checkPacing(155, 130, 145).status, "ABOVE_TARGET");
});

test("invalid heart rate samples are rejected", () => {
  assert.throws(() => analyzeHeartRate([], 200), /required/);
  assert.throws(() => analyzeHeartRate([220], 200), /Invalid/);
});

test("ride analysis combines SCI modules", () => {
  const result = analyzeRide({
    heartRateSamples: [130, 140, 150],
    maxHeartRate: 200,
    cadenceSamples: [80, 90, 100],
    durationMinutes: 60,
    targetHeartRate: { min: 130, max: 145 }
  });

  assert.equal(result.heartRate.averageBpm, 140);
  assert.equal(result.cadence.averageRpm, 90);
  assert.equal(result.effortIndex, 70);
  assert.equal(result.pacing.status, "ON_TARGET");
});


const { assessTrainingWeek } = require("../src/intelligence/adaptive_coach");

test("adaptive coach recommends recovery when readiness is low", () => {
  const result = assessTrainingWeek({
    readiness: 2, fatigue: 3, sleep: 3, painFlag: false,
    lastWeek: { swim: 2, bike: 1, run: 3, strength: 1 }
  });
  assert.equal(result.status, "RECOVERY");
  assert.match(result.title, /Recovery/);
});

test("adaptive coach prioritizes recovery when pain is reported", () => {
  const result = assessTrainingWeek({
    readiness: 5, fatigue: 1, sleep: 5, painFlag: true,
    lastWeek: { swim: 2, bike: 1, run: 3, strength: 1 }
  });
  assert.equal(result.status, "RECOVERY_CHECK");
  assert.match(result.nextSteps[0], /intensity/);
});

test("adaptive coach progresses only one discipline when readiness is good", () => {
  const result = assessTrainingWeek({
    readiness: 5, fatigue: 1, sleep: 4, painFlag: false,
    lastWeek: { swim: 2, bike: 0, run: 3, strength: 1 }
  });
  assert.equal(result.status, "READY");
  assert.equal(result.priority, "bike");
  assert.match(result.adjustment, /one thing only/);
});

test("adaptive coach holds load when check-in is moderate", () => {
  const result = assessTrainingWeek({
    readiness: 3, fatigue: 3, sleep: 3, painFlag: false,
    lastWeek: { swim: 2, bike: 1, run: 2, strength: 1 }
  });
  assert.equal(result.status, "HOLD");
});

test("adaptive coach rejects invalid check-in values", () => {
  assert.throws(() => assessTrainingWeek({
    readiness: 6, fatigue: 3, sleep: 3, painFlag: false,
    lastWeek: { swim: 2, bike: 1, run: 2, strength: 1 }
  }), /readiness/);
});


const { buildDataStatus, sourceStatus, fitImportStatus } = require("../src/intelligence/data_status");

test("data status clearly reports manual prototype mode when no sources have synced", () => {
  const result = buildDataStatus({ now: Date.parse("2026-12-22T12:00:00Z") });
  assert.equal(result.connectionMode, "manual_prototype");
  assert.equal(result.sources.wellness.status, "not_connected");
  assert.equal(result.sources.activities.status, "not_connected");
  assert.equal(result.sources.fit.status, "planned");
  assert.equal(result.sources.manual.status, "active");
  assert.equal(result.lastSuccessfulSync, null);
  assert.equal(result.coverage, null);
});

test("data status marks a recent authorized sync as connected and preserves coverage", () => {
  const result = sourceStatus({
    lastSuccessfulSync: "2026-12-22T10:00:00Z",
    coverageStart: "2026-12-15",
    coverageEnd: "2026-12-22",
    now: Date.parse("2026-12-22T12:00:00Z")
  });
  assert.equal(result.status, "connected");
  assert.deepEqual(result.coverage, { start: "2026-12-15", end: "2026-12-22" });
});

test("data status marks sync older than 72 hours as stale", () => {
  const result = sourceStatus({
    lastSuccessfulSync: "2026-12-18T10:00:00Z",
    now: Date.parse("2026-12-22T12:00:00Z")
  });
  assert.equal(result.status, "stale");
});

test("data status rejects invalid sync timestamps", () => {
  assert.throws(() => sourceStatus({ lastSuccessfulSync: "not-a-date" }), /valid ISO date/);
});

test("FIT status remains planned until import capability is available", () => {
  assert.equal(fitImportStatus().status, "planned");
  assert.deepEqual(fitImportStatus({ available: true, importedActivities: 3 }), {
    status: "import_only",
    label: "FIT import available",
    importedActivities: 3,
    lastImportAt: null
  });
});

const { parseFit } = require("../src/intelligence/fit_import");

function makeFitRecordFixture() {
  const data = Uint8Array.from([
    0x40, 0, 0, 20, 0, 2, 3, 1, 2, 4, 1, 2,
    0, 142, 91
  ]);
  const bytes = new Uint8Array(12 + data.length);
  bytes[0] = 12; bytes[1] = 0x10;
  new DataView(bytes.buffer).setUint32(4, data.length, true);
  bytes.set([46, 70, 73, 84], 8);
  bytes.set(data, 12);
  return bytes;
}

test("FIT parser reads heart rate and cadence record samples", () => {
  const result = parseFit(makeFitRecordFixture());
  assert.equal(result.format, "FIT");
  assert.equal(result.recordCount, 1);
  assert.equal(result.averageHeartRate, 142);
  assert.equal(result.maxHeartRate, 142);
  assert.equal(result.averageCadence, 91);
  assert.equal(result.dataQuality, "record_samples");
});

test("FIT parser rejects files without a valid FIT header", () => {
  assert.throws(() => parseFit(new Uint8Array(20)), /valid FIT header/);
});


const { summarizeFitTrainingWeek } = require("../src/intelligence/fit_training_data");

test("FIT training summary counts swim, bike and run in the last seven days", () => {
  const now = Date.parse("2026-12-22T12:00:00Z");
  const result = summarizeFitTrainingWeek([
    { sport: "running", startTime: "2026-12-21T08:00:00Z" },
    { sport: "cycling", startTime: "2026-12-20T08:00:00Z" },
    { sport: "swimming", startTime: "2026-12-19T08:00:00Z" },
    { sport: "running", startTime: "2026-12-10T08:00:00Z" },
    { sport: "fitness_equipment", startTime: "2026-12-21T09:00:00Z" }
  ], now);
  assert.deepEqual(result.counts, { swim: 1, bike: 1, run: 1 });
  assert.equal(result.includedActivities, 3);
  assert.equal(result.unclassifiedActivities, 1);
});

test("FIT training summary ignores future, invalid and out-of-window activities", () => {
  const now = Date.parse("2026-12-22T12:00:00Z");
  const result = summarizeFitTrainingWeek([
    { sport: "running", startTime: "2026-12-22T13:00:00Z" },
    { sport: "cycling", startTime: "not-a-date" },
    { sport: "swimming", startTime: "2026-12-15T11:59:59Z" }
  ], now);
  assert.deepEqual(result.counts, { swim: 0, bike: 0, run: 0 });
  assert.equal(result.includedActivities, 0);
});

test("FIT training summary validates its inputs", () => {
  assert.throws(() => summarizeFitTrainingWeek(null), /array/);
  assert.throws(() => summarizeFitTrainingWeek([], Date.now(), 0), /window/);
});


const { summarizeFitTrainingProfile } = require("../src/intelligence/fit_training_profile");

test("FIT training profile summarizes recent, previous and 28-day personal activity", () => {
  const now = Date.parse("2026-12-22T12:00:00Z");
  const result = summarizeFitTrainingProfile([
    { sport: "running", startTime: "2026-12-21T08:00:00Z", durationSeconds: 3600, distanceMeters: 10000 },
    { sport: "cycling", startTime: "2026-12-18T08:00:00Z", durationSeconds: 5400, distanceMeters: 30000 },
    { sport: "swimming", startTime: "2026-12-12T08:00:00Z", durationSeconds: 1800, distanceMeters: 1500 },
    { sport: "running", startTime: "2026-12-01T08:00:00Z", durationSeconds: 2700, distanceMeters: 5000 },
    { sport: "fitness_equipment", startTime: "2026-12-21T09:00:00Z", durationSeconds: 1800, distanceMeters: null },
    { sport: "running", startTime: "2026-12-23T08:00:00Z", durationSeconds: 1800, distanceMeters: 5000 }
  ], now);
  assert.deepEqual(result.windows.recent7.run, { sessions: 1, minutes: 60, kilometers: 10, durationActivities: 1, distanceActivities: 1 });
  assert.deepEqual(result.windows.recent7.bike, { sessions: 1, minutes: 90, kilometers: 30, durationActivities: 1, distanceActivities: 1 });
  assert.deepEqual(result.windows.previous7.swim, { sessions: 1, minutes: 30, kilometers: 1.5, durationActivities: 1, distanceActivities: 1 });
  assert.deepEqual(result.windows.recent28.run, { sessions: 2, minutes: 105, kilometers: 15, durationActivities: 2, distanceActivities: 2 });
  assert.equal(result.windows.recent28.unclassified, 1);
});

test("FIT training profile safely handles missing metrics and validates input", () => {
  const result = summarizeFitTrainingProfile([
    { sport: "running", startTime: "2026-12-21T08:00:00Z", durationSeconds: null, distanceMeters: null },
    { sport: "cycling", startTime: "invalid" }
  ], Date.parse("2026-12-22T12:00:00Z"));
  assert.deepEqual(result.windows.recent7.run, { sessions: 1, minutes: 0, kilometers: 0, durationActivities: 0, distanceActivities: 0 });
  assert.throws(() => summarizeFitTrainingProfile(null), /array/);
  assert.throws(() => summarizeFitTrainingProfile([], NaN), /reference time/);
});

test("FIT training profile includes 90-day and all-time history even when recent week is empty", () => {
  const now = Date.parse("2026-12-22T12:00:00Z");
  const result = summarizeFitTrainingProfile([
    { sport: "running", startTime: "2026-12-01T08:00:00Z", durationSeconds: 2700, distanceMeters: 5000 },
    { sport: "cycling", startTime: "2026-10-01T08:00:00Z", durationSeconds: 5400, distanceMeters: 30000 },
    { sport: "swimming", startTime: "2026-07-01T08:00:00Z", durationSeconds: 1800, distanceMeters: 1000 }
  ], now);
  assert.equal(result.windows.recent7.run.sessions, 0);
  assert.equal(result.windows.recent28.run.sessions, 1);
  assert.equal(result.windows.recent90.bike.sessions, 1);
  assert.equal(result.windows.allTime.swim.sessions, 1);
  assert.equal(result.windows.allTime.run.sessions, 1);
});
