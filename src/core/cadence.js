"use strict";

function analyzeCadence(samples) {
  if (!Array.isArray(samples) || samples.length === 0) {
    throw new Error("Cadence samples are required");
  }
  for (const rpm of samples) {
    if (!Number.isFinite(rpm) || rpm < 0 || rpm > 250) {
      throw new Error("Invalid cadence sample");
    }
  }

  return {
    averageRpm: Math.round(samples.reduce((sum, rpm) => sum + rpm, 0) / samples.length),
    maxRpm: Math.max(...samples)
  };
}

module.exports = { analyzeCadence };
