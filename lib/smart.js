import crypto from "node:crypto";

// ---------------------------------------------------------------------------
// ParhaiCircle "smart" logic. This is honest, deterministic scheduling logic
// that runs locally on the server — no external AI API, no fake predictions.
// It weights topics by difficulty × (6 − confidence), spreads revision
// passes at expanding intervals (spaced repetition), inserts mock-test days
// and protects a light buffer day before the exam.
// ---------------------------------------------------------------------------

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function topicWeight(topic) {
  const difficulty = Math.min(5, Math.max(1, Number(topic?.difficulty) || 3));
  const confidence = Math.min(5, Math.max(1, Number(topic?.confidence) || 3));
  return difficulty * (6 - confidence);
}

function toDateOnly(value) {
  const d = value instanceof Date ? new Date(value) : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}
export function isoDay(date) {
  return date.toISOString().slice(0, 10);
}
function addDays(date, n) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + n);
  return d;
}

// Allocate totalMinutes across topics proportionally to weight, in 5-minute
// steps, guaranteeing every topic at least minMinutes when there is room.
export function allocateMinutes(topics, totalMinutes, minMinutes = 25) {
  const weights = topics.map(topicWeight);
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const total = Math.max(0, Math.round(totalMinutes));
  let alloc = weights.map((w) => Math.floor((total * w) / sum / 5) * 5);
  if (total >= topics.length * minMinutes) {
    alloc = alloc.map((m) => Math.max(minMinutes, m));
  }
  // Rebalance to exactly total (in 5-minute steps) by trimming/adding to
  // the highest-weight topics first.
  const order = topics.map((_, i) => i).sort((a, b) => weights[b] - weights[a]);
  let diff = total - alloc.reduce((a, b) => a + b, 0);
  let guard = 0;
  while (diff !== 0 && guard++ < 10000) {
    let changed = false;
    for (const i of order) {
      if (diff === 0) break;
      if (diff > 0) { alloc[i] += 5; diff -= 5; changed = true; }
      else if (alloc[i] > 5) { alloc[i] -= 5; diff += 5; changed = true; }
    }
    if (!changed) break;
  }
  return topics.map((t, i) => ({ name: t.name, subject: t.subject || "", weight: weights[i], minutes: alloc[i] }));
}

// Split a topic's minutes into study blocks of 25–90 minutes.
export function splitBlocks(minutes) {
  const blocks = [];
  let left = Math.round(minutes);
  while (left > 90) { blocks.push(60); left -= 60; }
  if (left > 0) blocks.push(left);
  return blocks;
}

/**
 * Generate a day-by-day study plan.
 * input: { examDate, startDate?, hoursPerDay, restDay? (0-6|null),
 *          topics: [{ name, subject?, difficulty 1-5, confidence 1-5 }] }
 * Returns { examDate, startDate, totalStudyMinutes, allocations, days: [
 *   { date, weekday, type: study|rest|mock|buffer|exam, minutes,
 *     blocks: [{ topic, subject, minutes, pass }] } ], warnings: [] }
 * Pass labels: "Learn", "Revise +1d", "Revise +3d", "Revise +7d", "Final revise".
 */
export function generateStudyPlan(input = {}) {
  const exam = toDateOnly(input.examDate);
  if (!exam) throw new Error("A valid exam date is required.");
  const start = toDateOnly(input.startDate || new Date()) || toDateOnly(new Date());
  const topics = (input.topics || []).filter((t) => String(t?.name || "").trim());
  if (!topics.length) throw new Error("Add at least one topic.");
  const hoursPerDay = Math.min(16, Math.max(0.5, Number(input.hoursPerDay) || 2));
  const minutesPerDay = Math.round(hoursPerDay * 60);
  const restDay = input.restDay === null || input.restDay === undefined || input.restDay === ""
    ? null : Number(input.restDay);

  const warnings = [];
  const allDays = [];
  for (let d = new Date(start); d < exam; d = addDays(d, 1)) allDays.push(new Date(d));
  if (!allDays.length) {
    return {
      examDate: isoDay(exam), startDate: isoDay(start), totalStudyMinutes: 0,
      allocations: allocateMinutes(topics, 0),
      days: [{ date: isoDay(exam), weekday: WEEKDAYS[exam.getUTCDay()], type: "exam", minutes: 0, blocks: [] }],
      warnings: ["Your exam is today or in the past — there is no study time left to schedule. Rest well and trust your preparation."],
    };
  }

  // Classify days: rest weekday, buffer = last day before exam (light),
  // mock test roughly every 7th study day, everything else study.
  const bufferDate = allDays.length >= 2 ? isoDay(allDays[allDays.length - 1]) : null;
  let studyCount = 0;
  const classified = allDays.map((date) => {
    const key = isoDay(date);
    if (restDay !== null && date.getUTCDay() === restDay && key !== bufferDate) {
      return { date, type: "rest" };
    }
    if (key === bufferDate) return { date, type: "buffer" };
    studyCount += 1;
    if (studyCount % 7 === 0 && allDays.length >= 10) return { date, type: "mock" };
    return { date, type: "study" };
  });
  const studyDays = classified.filter((d) => d.type === "study");
  const mockDays = classified.filter((d) => d.type === "mock");
  const bufferDays = classified.filter((d) => d.type === "buffer");
  if (!studyDays.length && !mockDays.length) warnings.push("Every day before the exam is a rest or buffer day — consider removing the rest day.");
  if (allDays.length < 7) warnings.push("Less than a week to the exam: the plan focuses on your weakest, hardest topics first.");
  if (hoursPerDay > 8) warnings.push("More than 8 hours a day is hard to sustain — breaks and sleep matter as much as study time.");

  const learnMinutes = studyDays.length * minutesPerDay;
  const allocations = allocateMinutes(topics, learnMinutes);

  // Day-by-day greedy fill: each study day is filled with 25–90 minute
  // blocks, always favouring the topic with the most weighted time still
  // remaining, with a spacing bonus for topics not studied yesterday so
  // revision naturally spreads out instead of cramming one topic per day.
  const dayBlocks = new Map(classified.map((d) => [isoDay(d.date), []]));
  const dayLoad = new Map(classified.map((d) => [isoDay(d.date), 0]));
  const remaining = allocations.map((a) => a.minutes);
  const occurrences = topics.map(() => 0);
  const firstDayIndex = topics.map(() => null);
  studyDays.forEach((d, dayIndex) => {
    const key = isoDay(d.date);
    let capacity = minutesPerDay;
    const studiedYesterday = new Set(
      dayIndex > 0 ? (dayBlocks.get(isoDay(studyDays[dayIndex - 1].date)) || []).map((b) => b.topic) : []
    );
    while (capacity >= 15 && remaining.some((r) => r > 0)) {
      let best = -1, bestScore = -1;
      remaining.forEach((r, i) => {
        if (r <= 0) return;
        const spacingBonus = occurrences[i] === 0 ? 3 : studiedYesterday.has(topics[i].name) ? 0.5 : 1.3;
        const score = r * spacingBonus;
        if (score > bestScore) { bestScore = score; best = i; }
      });
      if (best === -1) break;
      const blockMinutes = Math.min(90, capacity, remaining[best]);
      const mins = blockMinutes < 25 && capacity >= 25 && remaining[best] >= 25 ? 25 : blockMinutes;
      occurrences[best] += 1;
      if (firstDayIndex[best] === null) firstDayIndex[best] = dayIndex;
      const gap = dayIndex - firstDayIndex[best];
      const pass = occurrences[best] === 1 ? "Learn" : `Revision (day +${gap})`;
      dayBlocks.get(key).push({ topic: topics[best].name, subject: topics[best].subject || "", minutes: mins, pass });
      remaining[best] -= mins;
      capacity -= mins;
      dayLoad.set(key, dayLoad.get(key) + mins);
      // A topic appears at most once per day (merged above); move on so
      // other topics get today's remaining capacity first.
      studiedYesterday.add(topics[best].name);
      if (dayBlocks.get(key).length >= topics.length && capacity >= 15) {
        // All topics already placed today: top up the heaviest remaining.
        const topUp = remaining.indexOf(Math.max(...remaining));
        if (remaining[topUp] > 0) {
          const extra = Math.min(90, capacity, remaining[topUp]);
          occurrences[topUp] += 1;
          dayBlocks.get(key).push({ topic: topics[topUp].name, subject: topics[topUp].subject || "", minutes: extra, pass: `Revision (day +${dayIndex - (firstDayIndex[topUp] ?? dayIndex)})` });
          remaining[topUp] -= extra;
          capacity -= extra;
          dayLoad.set(key, dayLoad.get(key) + extra);
        }
        if (capacity < 15 || !remaining.some((r) => r > 0)) break;
      }
    }
  });

  // Mock days: one timed paper block + review of the two weakest topics.
  const weakest = [...allocations].sort((a, b) => b.weight - a.weight).slice(0, 2);
  for (const d of mockDays) {
    const key = isoDay(d.date);
    const paper = Math.min(minutesPerDay, Math.max(45, Math.round(minutesPerDay * 0.6 / 5) * 5));
    const review = Math.max(0, minutesPerDay - paper);
    const blocks = [{ topic: "Mock test (timed, exam conditions)", subject: "", minutes: paper, pass: "Mock test" }];
    if (review > 0 && weakest.length) {
      const each = Math.floor(review / weakest.length / 5) * 5;
      weakest.forEach((w, i) => {
        const mins = i === weakest.length - 1 ? review - each * (weakest.length - 1) : each;
        if (mins > 0) blocks.push({ topic: w.name, subject: w.subject, minutes: mins, pass: "Mock review" });
      });
    }
    dayBlocks.set(key, blocks);
    dayLoad.set(key, blocks.reduce((a, b) => a + b.minutes, 0));
  }
  // Buffer day: light final skim of the weakest topics only, half load.
  for (const d of bufferDays) {
    const key = isoDay(d.date);
    const budget = Math.round(minutesPerDay / 2 / 5) * 5;
    const blocks = [];
    let left = budget;
    for (const w of weakest) {
      if (left <= 0) break;
      const mins = Math.min(left, Math.max(15, Math.floor(budget / Math.max(1, weakest.length) / 5) * 5));
      blocks.push({ topic: w.name, subject: w.subject, minutes: mins, pass: "Light final skim" });
      left -= mins;
    }
    blocks.push({ topic: "Prepare exam kit, sleep early", subject: "", minutes: 0, pass: "Buffer" });
    dayBlocks.set(key, blocks);
    dayLoad.set(key, blocks.reduce((a, b) => a + b.minutes, 0));
  }

  const days = classified.map((d) => {
    const key = isoDay(d.date);
    const blocks = (dayBlocks.get(key) || []).sort((a, b) => b.minutes - a.minutes);
    return {
      date: key, weekday: WEEKDAYS[d.date.getUTCDay()], type: d.type,
      minutes: blocks.reduce((a, b) => a + b.minutes, 0), blocks,
    };
  });
  days.push({ date: isoDay(exam), weekday: WEEKDAYS[exam.getUTCDay()], type: "exam", minutes: 0, blocks: [] });

  return {
    examDate: isoDay(exam), startDate: isoDay(start),
    hoursPerDay, restDay, totalStudyMinutes: days.reduce((a, d) => a + d.minutes, 0),
    allocations, days, warnings,
    method: "Smart scheduling logic: minutes weighted by difficulty × (6 − confidence), revision passes spread across the period with spacing between repeats, weekly mock tests and a light buffer day before the exam.",
  };
}

// Goal progress from check-ins: total checked-in amount vs target.
export function goalProgress(goal) {
  const target = Math.max(1, Number(goal?.target) || 100);
  const done = (goal?.checkIns || []).reduce((a, c) => a + (Number(c.amount) || 0), 0);
  const percent = Math.min(100, Math.round((done / target) * 100));
  return { done, target, percent, complete: done >= target };
}

// Attendance streak: consecutive attended sessions (most recent first),
// counting only sessions the member was marked present/absent for.
export function attendanceStreak(sessions, userId) {
  const marked = [...(sessions || [])]
    .filter((s) => s.attendance && Object.prototype.hasOwnProperty.call(s.attendance, userId))
    .sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt));
  let streak = 0;
  for (const s of marked) {
    if (s.attendance[userId]) streak += 1; else break;
  }
  const attended = marked.filter((s) => s.attendance[userId]).length;
  return { streak, attended, marked: marked.length, rate: marked.length ? Math.round((attended / marked.length) * 100) : null };
}

/**
 * At-risk topics: combine goal check-in pace and session attendance.
 * goals: [{ title, topic, target, dueDate, checkIns }]
 * sessions: [{ topic, startsAt, attendance }]
 * Returns [{ topic, risk: high|medium, reasons: [] }] sorted worst first.
 */
export function detectAtRisk({ goals = [], sessions = [], now = new Date() } = {}) {
  const byTopic = new Map();
  const add = (topic, points, reason) => {
    const key = String(topic || "").trim();
    if (!key) return;
    const entry = byTopic.get(key.toLowerCase()) || { topic: key, points: 0, reasons: [] };
    entry.points += points;
    if (!entry.reasons.includes(reason)) entry.reasons.push(reason);
    byTopic.set(key.toLowerCase(), entry);
  };
  const nowMs = new Date(now).getTime();
  for (const goal of goals) {
    const topic = goal.topic || goal.title;
    const { percent, complete } = goalProgress(goal);
    if (complete) continue;
    const due = goal.dueDate ? new Date(goal.dueDate).getTime() : null;
    const created = goal.createdAt ? new Date(goal.createdAt).getTime() : null;
    if (due && due < nowMs) add(topic, 3, `Goal "${goal.title}" is past its due date at ${percent}%.`);
    else if (due && created && due > created) {
      const elapsed = Math.min(100, Math.round(((nowMs - created) / (due - created)) * 100));
      if (elapsed - percent >= 40) add(topic, 2, `Goal "${goal.title}" is ${percent}% done but ${elapsed}% of the time has passed.`);
      else if (elapsed - percent >= 20) add(topic, 1, `Goal "${goal.title}" is slightly behind pace (${percent}% done, ${elapsed}% of time used).`);
    }
    const lastCheckIn = (goal.checkIns || []).reduce((max, c) => Math.max(max, new Date(c.at || 0).getTime()), 0);
    if (!lastCheckIn) add(topic, 1, `No check-ins yet on "${goal.title}".`);
    else if (nowMs - lastCheckIn > 7 * 24 * 60 * 60 * 1000) add(topic, 1, `No check-in on "${goal.title}" for over a week.`);
  }
  const topicSessions = new Map();
  for (const s of sessions) {
    if (!s.topic) continue;
    const list = topicSessions.get(s.topic.toLowerCase()) || { topic: s.topic, present: 0, absent: 0 };
    for (const present of Object.values(s.attendance || {})) {
      if (present) list.present += 1; else list.absent += 1;
    }
    topicSessions.set(s.topic.toLowerCase(), list);
  }
  for (const { topic, present, absent } of topicSessions.values()) {
    const total = present + absent;
    if (total >= 2 && absent / total >= 0.5) add(topic, 2, `Attendance for ${topic} sessions is ${Math.round((present / total) * 100)}% (${present}/${total}).`);
    else if (total >= 3 && absent / total >= 0.34) add(topic, 1, `Some ${topic} sessions were missed (${present}/${total} attended).`);
  }
  return [...byTopic.values()]
    .filter((e) => e.points > 0)
    .map((e) => ({ topic: e.topic, risk: e.points >= 3 ? "high" : "medium", points: e.points, reasons: e.reasons }))
    .sort((a, b) => b.points - a.points);
}

// Invite codes: 6 characters, unambiguous alphabet (no 0/O/1/I/L).
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function generateInviteCode(randomBytes = crypto.randomBytes) {
  const bytes = randomBytes(6);
  return [...bytes].map((b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}
export function isValidInviteCode(code) {
  return /^[A-HJ-KM-NP-Z2-9]{6}$/.test(String(code || "").trim().toUpperCase());
}
export function normaliseInviteCode(code) {
  return String(code || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}
