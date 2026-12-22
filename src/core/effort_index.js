"use strict";

// Experimental SCI metric. This is not Garmin Training Load or a validated
// physiological score. We will calibrate it against the rider's own data.
function calculateEffortIndex({ averageHeartRate, maxHeartRate, durationMinutes }) {
  if (![averageHeartRate, maxHeartRate, durationMinutes].every(Number.isFinite) ||
      averageHeartRate <= 0 ||
      maxHeartRate <= 0 ||
      averageHeartRate > maxHeartRate ||
      durationMinutes <= 0) {
    throw new Error("Invalid effort calculation inputs");
  }

  const intensity = averageHeartRate / maxHeartRate;
  const durationFactor = Math.sqrt(durationMinutes / 60);
  const score = 100 * intensity * durationFactor;

  return Math.min(100, Math.round(score));
}

module.exports = { calculateEffortIndex };
