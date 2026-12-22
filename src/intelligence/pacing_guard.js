"use strict";

function checkPacing(currentBpm, targetMin, targetMax) {
  if (![currentBpm, targetMin, targetMax].every(Number.isFinite) ||
      currentBpm <= 0 ||
      targetMin <= 0 ||
      targetMax < targetMin) {
    throw new Error("Invalid pacing inputs");
  }

  if (currentBpm < targetMin) {
    return { status: "BELOW_TARGET", message: "Below planned intensity" };
  }
  if (currentBpm > targetMax) {
    return { status: "ABOVE_TARGET", message: "Above planned intensity" };
  }
  return { status: "ON_TARGET", message: "Within planned intensity" };
}

module.exports = { checkPacing };
