"use strict";

function analyzeHeartRate(samples, maxHeartRate) {
  if (!Array.isArray(samples) || samples.length === 0) {
    throw new Error("Heart rate samples are required");
  }
  if (!Number.isFinite(maxHeartRate) || maxHeartRate <= 0) {
    throw new Error("A valid maximum heart rate is required");
  }
  for (const bpm of samples) {
    if (!Number.isFinite(bpm) || bpm <= 0 || bpm > maxHeartRate) {
      throw new Error("Invalid heart rate sample");
    }
  }

  const total = samples.reduce((sum, bpm) => sum + bpm, 0);
  const averageBpm = total / samples.length;

  return {
    averageBpm: Math.round(averageBpm),
    maxBpm: Math.max(...samples),
    intensityPercent: Math.round((averageBpm / maxHeartRate) * 100)
  };
}

module.exports = { analyzeHeartRate };
