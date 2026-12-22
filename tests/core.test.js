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
