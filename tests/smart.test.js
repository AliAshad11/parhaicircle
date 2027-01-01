import { test } from "node:test";
import assert from "node:assert/strict";
import { generateStudyPlan, allocateMinutes, topicWeight, splitBlocks, goalProgress, attendanceStreak, detectAtRisk, generateInviteCode, isValidInviteCode, normaliseInviteCode } from "../lib/smart.js";

const topics = [
  { name: "Cell biology", subject: "Biology", difficulty: 4, confidence: 2 },
  { name: "Genetics", subject: "Biology", difficulty: 5, confidence: 1 },
  { name: "Ecology", subject: "Biology", difficulty: 2, confidence: 4 },
];
const plan = (over = {}) => generateStudyPlan({ startDate: "2027-01-01", examDate: "2027-01-22", hoursPerDay: 3, restDay: 0, topics, ...over });

test("topicWeight is difficulty × (6 − confidence)", () => {
  assert.equal(topicWeight({ difficulty: 5, confidence: 1 }), 25);
  assert.equal(topicWeight({ difficulty: 2, confidence: 4 }), 4);
  assert.equal(topicWeight({ difficulty: 3, confidence: 3 }), 9);
});
test("allocateMinutes sums exactly and favours weak hard topics", () => {
  const a = allocateMinutes(topics, 2700);
  assert.equal(a.reduce((s, x) => s + x.minutes, 0), 2700);
  const byName = Object.fromEntries(a.map((x) => [x.name, x.minutes]));
  assert.ok(byName.Genetics > byName["Cell biology"]);
  assert.ok(byName["Cell biology"] > byName.Ecology);
  assert.ok(byName.Ecology >= 25);
});
test("allocateMinutes handles zero and tiny totals", () => {
  assert.equal(allocateMinutes(topics, 0).reduce((s, x) => s + x.minutes, 0), 0);
  assert.equal(allocateMinutes(topics, 60).reduce((s, x) => s + x.minutes, 0), 60);
});
test("splitBlocks keeps blocks within 90 minutes", () => {
  assert.deepEqual(splitBlocks(200), [60, 60, 80]);
  assert.deepEqual(splitBlocks(45), [45]);
  assert.deepEqual(splitBlocks(0), []);
});
test("plan covers every day up to and including exam day", () => {
  const p = plan();
  assert.equal(p.days.length, 22);
  assert.equal(p.days.at(-1).type, "exam");
  assert.equal(p.days.at(-1).date, "2027-01-22");
});
test("rest weekday has no study blocks", () => {
  const p = plan();
  const rests = p.days.filter((d) => d.type === "rest");
  assert.ok(rests.length >= 2);
  for (const d of rests) { assert.equal(d.weekday, "Sunday"); assert.equal(d.minutes, 0); assert.deepEqual(d.blocks, []); }
});
test("day before exam is a light buffer day", () => {
  const p = plan();
  const buffer = p.days.at(-2);
  assert.equal(buffer.type, "buffer");
  assert.ok(buffer.minutes <= 90);
  assert.ok(buffer.blocks.some((b) => b.pass === "Light final skim"));
});
test("long plans include mock-test days with timed paper blocks", () => {
  const p = plan();
  const mocks = p.days.filter((d) => d.type === "mock");
  assert.ok(mocks.length >= 1);
  assert.ok(mocks[0].blocks.some((b) => b.pass === "Mock test"));
});
test("study days never exceed the daily hours budget", () => {
  const p = plan();
  for (const d of p.days) assert.ok(d.minutes <= 180, `${d.date} ${d.minutes}`);
});
test("every topic is learned early and revised later", () => {
  const p = plan();
  for (const t of topics) {
    const seen = p.days.flatMap((d) => d.blocks.filter((b) => b.topic === t.name).map((b) => ({ date: d.date, pass: b.pass })));
    assert.ok(seen.length >= 2, t.name);
    assert.equal(seen[0].pass, "Learn");
    assert.ok(seen[0].date <= "2027-01-04", `${t.name} learned ${seen[0].date}`);
    assert.ok(seen.slice(1).some((s) => s.pass.startsWith("Revision") || s.pass.includes("skim") || s.pass.includes("review")));
  }
});
test("weakest topic gets the most total minutes", () => {
  const p = plan();
  const totals = {};
  p.days.forEach((d) => d.blocks.forEach((b) => { totals[b.topic] = (totals[b.topic] || 0) + b.minutes; }));
  assert.ok(totals.Genetics > totals["Cell biology"]);
  assert.ok(totals["Cell biology"] > totals.Ecology);
});
test("no rest day means every pre-exam day is used", () => {
  const p = plan({ restDay: null });
  assert.equal(p.days.filter((d) => d.type === "rest").length, 0);
});
test("exam tomorrow still produces a buffer-only plan with warning path", () => {
  const p = generateStudyPlan({ startDate: "2027-01-01", examDate: "2027-01-02", hoursPerDay: 2, topics });
  assert.equal(p.days.at(-1).type, "exam");
  assert.ok(p.days[0].minutes > 0);
});
test("exam today returns honest no-time warning", () => {
  const p = generateStudyPlan({ startDate: "2027-01-22", examDate: "2027-01-22", hoursPerDay: 2, topics });
  assert.equal(p.totalStudyMinutes, 0);
  assert.ok(p.warnings[0].includes("no study time"));
});
test("invalid input throws", () => {
  assert.throws(() => generateStudyPlan({ examDate: "nope", topics }));
  assert.throws(() => generateStudyPlan({ examDate: "2027-02-01", topics: [] }));
});
test("goalProgress sums check-ins and caps at 100%", () => {
  const g = { target: 200, checkIns: [{ amount: 40 }, { amount: 35 }] };
  assert.deepEqual(goalProgress(g), { done: 75, target: 200, percent: 38, complete: false });
  assert.equal(goalProgress({ target: 10, checkIns: [{ amount: 25 }] }).percent, 100);
  assert.equal(goalProgress({ target: 10, checkIns: [{ amount: 25 }] }).complete, true);
});
test("attendanceStreak counts consecutive attended sessions", () => {
  const sessions = [
    { startsAt: "2027-01-01T10:00:00Z", attendance: { u1: true } },
    { startsAt: "2027-01-03T10:00:00Z", attendance: { u1: false } },
    { startsAt: "2027-01-05T10:00:00Z", attendance: { u1: true } },
    { startsAt: "2027-01-07T10:00:00Z", attendance: { u1: true } },
    { startsAt: "2027-01-09T10:00:00Z", attendance: {} },
  ];
  const s = attendanceStreak(sessions, "u1");
  assert.equal(s.streak, 2);
  assert.equal(s.attended, 3);
  assert.equal(s.rate, 75);
});
test("detectAtRisk flags overdue goals as high risk", () => {
  const now = new Date("2027-01-20T00:00:00Z");
  const risks = detectAtRisk({ now, goals: [{ title: "Genetics questions", topic: "Genetics", target: 200, dueDate: "2027-01-15", createdAt: "2027-01-01T00:00:00Z", checkIns: [{ amount: 20, at: "2027-01-05T00:00:00Z" }] }], sessions: [] });
  assert.equal(risks[0].topic, "Genetics");
  assert.equal(risks[0].risk, "high");
});
test("detectAtRisk flags poor session attendance", () => {
  const sessions = [1, 2, 3].map((i) => ({ topic: "Ecology", startsAt: `2027-01-0${i}T10:00:00Z`, attendance: { a: false, b: i === 1 } }));
  const risks = detectAtRisk({ goals: [], sessions, now: new Date("2027-01-20T00:00:00Z") });
  assert.ok(risks.some((r) => r.topic === "Ecology" && r.reasons.join(" ").includes("Attendance")));
});
test("detectAtRisk is empty when goals are complete and attendance is good", () => {
  const risks = detectAtRisk({
    now: new Date("2027-01-20T00:00:00Z"),
    goals: [{ title: "Done goal", topic: "Ecology", target: 10, dueDate: "2027-01-25", createdAt: "2027-01-10T00:00:00Z", checkIns: [{ amount: 10, at: "2027-01-19T00:00:00Z" }] }],
    sessions: [{ topic: "Ecology", startsAt: "2027-01-18T10:00:00Z", attendance: { a: true, b: true } }],
  });
  assert.deepEqual(risks, []);
});
test("invite codes are 6 unambiguous characters and validate", () => {
  for (let i = 0; i < 50; i++) {
    const code = generateInviteCode();
    assert.equal(code.length, 6);
    assert.ok(isValidInviteCode(code), code);
    assert.ok(!/[01ILO]/.test(code));
  }
  assert.equal(normaliseInviteCode(" study-7 "), "STUDY7");
  assert.ok(isValidInviteCode("STUDY7"));
  assert.ok(!isValidInviteCode("ABC"));
  assert.ok(!isValidInviteCode("ABC0O1"));
});
