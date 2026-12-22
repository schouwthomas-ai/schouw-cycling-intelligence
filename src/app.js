"use strict";

const { analyzeHeartRate } = require("./core/heart_rate");
const { analyzeCadence } = require("./core/cadence");
const { calculateEffortIndex } = require("./core/effort_index");
const { checkPacing } = require("./intelligence/pacing_guard");

function analyzeRide(data) {
  if (!data || !data.targetHeartRate) {
    throw new Error("Ride data and target heart rate are required");
  }

  const heartRate = analyzeHeartRate(data.heartRateSamples, data.maxHeartRate);
  const cadence = analyzeCadence(data.cadenceSamples);

  return {
    heartRate,
    cadence,
    effortIndex: calculateEffortIndex({
      averageHeartRate: heartRate.averageBpm,
      maxHeartRate: data.maxHeartRate,
      durationMinutes: data.durationMinutes
    }),
    pacing: checkPacing(
      heartRate.averageBpm,
      data.targetHeartRate.min,
      data.targetHeartRate.max
    )
  };
}

module.exports = { analyzeRide };
