"use strict";

const SPORTS = ["swim", "bike", "run"];

function validateCheckIn(data) {
  if (!data || !data.lastWeek) {
    throw new Error("A weekly check-in and last-week training counts are required");
  }

  for (const key of ["readiness", "fatigue", "sleep"]) {
    if (!Number.isInteger(data[key]) || data[key] < 1 || data[key] > 5) {
      throw new Error(`${key} must be an integer from 1 to 5`);
    }
  }

  for (const sport of [...SPORTS, "strength"]) {
    const count = data.lastWeek[sport];
    if (!Number.isInteger(count) || count < 0 || count > 21) {
      throw new Error(`lastWeek.${sport} must be an integer from 0 to 21`);
    }
  }

  if (typeof data.painFlag !== "boolean") {
    throw new Error("painFlag must be a boolean");
  }
}

function choosePriority(lastWeek) {
  return SPORTS
    .map((sport, index) => ({ sport, count: lastWeek[sport], index }))
    .sort((a, b) => a.count - b.count || a.index - b.index)[0].sport;
}

function assessTrainingWeek(data) {
  validateCheckIn(data);

  const priority = choosePriority(data.lastWeek);
  const totalSessions = SPORTS.reduce((sum, sport) => sum + data.lastWeek[sport], 0) +
    data.lastWeek.strength;

  if (data.painFlag) {
    return {
      status: "RECOVERY_CHECK",
      title: "Recovery first",
      priority,
      adjustment: "Do not progress this week",
      reasons: [
        "You reported pain or a symptom that needs attention.",
        "Avoid training through pain; choose rest or a pain-free alternative.",
        "If pain persists, worsens, or affects normal movement, seek advice from a qualified health professional."
      ],
      nextSteps: [
        "Remove intensity from the affected activity.",
        "Keep other activity easy only if it is comfortable.",
        "Reassess before returning to harder training."
      ],
      totalSessions
    };
  }

  if (data.readiness <= 2 || data.fatigue >= 4 || data.sleep <= 2) {
    return {
      status: "RECOVERY",
      title: "Recovery-focused week",
      priority,
      adjustment: "Reduce load and skip intensity",
      reasons: [
        data.readiness <= 2 ? "Readiness is low." : null,
        data.fatigue >= 4 ? "Reported fatigue is high." : null,
        data.sleep <= 2 ? "Sleep quality is low." : null
      ].filter(Boolean),
      nextSteps: [
        "Prioritize rest and easy technique work.",
        "Do not add sessions or increase duration.",
        "Recheck readiness before the next demanding workout."
      ],
      totalSessions
    };
  }

  if (data.readiness >= 4 && data.fatigue <= 2 && data.sleep >= 4) {
    return {
      status: "READY",
      title: "Good readiness – progress cautiously",
      priority,
      adjustment: "Progress one thing only",
      reasons: [
        "Readiness and sleep are good and reported fatigue is low.",
        `Your least-exposed triathlon discipline last week was ${priority}.`,
        "A single small progression is easier to evaluate than increasing every discipline at once."
      ],
      nextSteps: [
        `If your schedule allows, make the next ${priority} session easy and technique-focused.`,
        "Keep the other disciplines stable this week.",
        "Review how you respond before progressing again."
      ],
      totalSessions
    };
  }

  return {
    status: "HOLD",
    title: "Maintain the current load",
    priority,
    adjustment: "Hold volume; keep quality controlled",
    reasons: [
      "Your check-in does not indicate a clear need to reduce or increase training.",
      `Your least-exposed triathlon discipline last week was ${priority}.`
    ],
    nextSteps: [
      "Keep the planned routine stable.",
      "Avoid adding extra intensity.",
      `Use an easy ${priority} session for technique if it fits your existing schedule.`
    ],
    totalSessions
  };
}

module.exports = { assessTrainingWeek };
