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
