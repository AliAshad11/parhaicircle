import { test } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword, createSession, readSession, publicUser } from "../lib/auth.js";
import { validateSignup, validateCircle, validateSession, validateGoal, validateMessage, validatePlanInput, isEmail, clean } from "../lib/validate.js";
import { isPlatformAdmin } from "../lib/admin.js";
import { PLANS, planById, planLimits, PAID_PLAN_IDS } from "../lib/plans.js";

test("password hashing verifies and rejects wrong passwords", () => {
  const hash = hashPassword("correct horse battery");
  assert.ok(hash.startsWith("scrypt:"));
  assert.ok(verifyPassword("correct horse battery", hash));
  assert.ok(!verifyPassword("wrong", hash));
  assert.ok(!verifyPassword("correct horse battery", "garbage"));
  assert.notEqual(hashPassword("same"), hashPassword("same")); // salted
});
test("session tokens round-trip and reject tampering", () => {
  const token = createSession("user_123");
  assert.equal(readSession(token).uid, "user_123");
  assert.equal(readSession(token + "x"), null);
  assert.equal(readSession(""), null);
  assert.equal(readSession(null), null);
});
test("publicUser strips the password hash", () => {
  const safe = publicUser({ id: "u", name: "A", passwordHash: "secret" });
  assert.equal(safe.passwordHash, undefined);
  assert.equal(safe.name, "A");
});
test("validateSignup catches bad email and short password", () => {
  const errors = validateSignup({ name: "A", email: "nope", password: "short" });
  assert.ok(errors.name && errors.email && errors.password);
  assert.deepEqual(validateSignup({ name: "Ayesha", email: "a@example.com", password: "longenough" }), {});
});
test("validateCircle / session / goal / message", () => {
  assert.ok(validateCircle({ name: "", subject: "" }).name);
  assert.deepEqual(validateCircle({ name: "Bio circle", subject: "Biology" }), {});
  assert.ok(validateSession({ title: "S", startsAt: "bad", location: "Library" }).startsAt);
  assert.ok(validateSession({ title: "Study session", startsAt: "2027-01-10T10:00", durationMins: 5, location: "Library" }).durationMins);
  assert.ok(validateSession({ title: "Study session", startsAt: "2027-01-10T10:00" }).location);
  assert.deepEqual(validateSession({ title: "Study session", startsAt: "2027-01-10T10:00", durationMins: 90, onlineLink: "https://meet.example.com/x" }), {});
  assert.ok(validateGoal({ title: "Goal", target: 0 }).target);
  assert.ok(validateMessage({ name: "A", email: "bad", subject: "Hi", message: "short" }).message);
});
test("validatePlanInput checks topics, difficulty and confidence ranges", () => {
  const bad = validatePlanInput({ examDate: "2027-02-01", hoursPerDay: 3, topics: [{ name: "", difficulty: 9, confidence: 0 }] });
  assert.ok(bad["topics.0.name"] && bad["topics.0.difficulty"] && bad["topics.0.confidence"]);
  assert.deepEqual(validatePlanInput({ examDate: "2027-02-01", hoursPerDay: 3, restDay: 0, topics: [{ name: "Genetics", difficulty: 5, confidence: 1 }] }), {});
  assert.ok(validatePlanInput({ examDate: "2027-02-01", hoursPerDay: 99, topics: [{ name: "X", difficulty: 1, confidence: 1 }] }).hoursPerDay);
});
test("isEmail and clean behave", () => {
  assert.ok(isEmail("student@example.com"));
  assert.ok(!isEmail("student@"));
  assert.equal(clean("<b>Hi</b>  ", 10), "bHi/b");
});
test("platform admin is env-email based, case-insensitive", () => {
  assert.ok(isPlatformAdmin({ email: "Owner@Example.com" }, { PLATFORM_ADMIN_EMAIL: "owner@example.com" }));
  assert.ok(!isPlatformAdmin({ email: "a@example.com" }, { PLATFORM_ADMIN_EMAIL: "owner@example.com" }));
  assert.ok(!isPlatformAdmin({ email: "a@example.com" }, {}));
});
test("plans match the published pricing", () => {
  assert.deepEqual(PLANS.map((p) => [p.id, p.priceUSD]), [["free", 0], ["pro", 4], ["circle-plus", 9]]);
  assert.deepEqual(PAID_PLAN_IDS, ["pro", "circle-plus"]);
  assert.equal(planLimits("free").membersPerCircle, 8);
  assert.equal(planLimits("circle-plus").mentorRole, true);
  assert.equal(planById("unknown").id, "free");
});
