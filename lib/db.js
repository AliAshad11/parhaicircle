import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { hashPassword } from "./auth.js";
import { generateStudyPlan } from "./smart.js";

// Repository layer with two adapters:
// 1) Local JSON file (data/db.json) for development.
// 2) Private Vercel Blob JSON document when BLOB_READ_WRITE_TOKEN is set.
// Collections: users, circles, sessions, goals, plans, messages,
// notifications, paymentEvents, processedEvents, emailLog, passwordResets.

const BLOB_NAME = "parhaicircle-db.json";
let queue = Promise.resolve();

export function id(prefix = "id") {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

function seed() {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const at = (offsetMs) => new Date(now + offsetMs).toISOString();
  const organiser = { id: "demo-ayesha", name: "Ayesha Khan (Demo)", email: "ayesha@parhaicircle.demo", plan: "pro", subscriptionStatus: "none", paddleCustomerId: null, paddleSubscriptionId: null, passwordHash: hashPassword("Demo1234!"), demo: true, createdAt: at(-14 * day) };
  const members = [
    { id: "demo-bilal", name: "Bilal Ahmed (Demo)", email: "bilal@parhaicircle.demo" },
    { id: "demo-maryam", name: "Maryam Ali (Demo)", email: "maryam@parhaicircle.demo" },
    { id: "demo-usman", name: "Usman Tariq (Demo)", email: "usman@parhaicircle.demo" },
  ].map((u) => ({ ...u, plan: "free", subscriptionStatus: "none", paddleCustomerId: null, paddleSubscriptionId: null, passwordHash: hashPassword("Demo1234!"), demo: true, createdAt: at(-14 * day) }));
  const users = [organiser, ...members];
  const circle = {
    id: "demo-circle", name: "Biology Revision Circle (Demo)", subject: "Biology",
    description: "Seeded demo circle so you can explore sessions, goals and study plans. Please do not enter real personal data here.",
    inviteCode: "STUDY7", organiserId: organiser.id, demo: true, createdAt: at(-14 * day),
    members: [
      { userId: organiser.id, role: "organiser", joinedAt: at(-14 * day) },
      ...members.map((m) => ({ userId: m.id, role: "member", joinedAt: at(-13 * day) })),
    ],
  };
  const session = (n, title, topic, offsetDays, attendance) => ({
    id: `demo-session-${n}`, circleId: circle.id, title, topic,
    startsAt: at(offsetDays * day), durationMins: 90,
    location: "Library, table 4", onlineLink: "",
    rsvps: { [organiser.id]: "yes", "demo-bilal": "yes", "demo-maryam": "yes", "demo-usman": offsetDays < 0 ? "yes" : "no" },
    attendance, createdBy: organiser.id, demo: true, createdAt: at(-10 * day),
  });
  const sessions = [
    session(1, "Cell biology deep dive", "Cell biology", -6, { [organiser.id]: true, "demo-bilal": true, "demo-maryam": true, "demo-usman": false }),
    session(2, "Genetics problems practice", "Genetics", -3, { [organiser.id]: true, "demo-bilal": true, "demo-maryam": false, "demo-usman": false }),
    session(3, "Ecology past-paper walkthrough", "Ecology", 2, {}),
    session(4, "Mock test + review", "Genetics", 5, {}),
  ];
  const goals = [
    { id: "demo-goal-1", circleId: circle.id, title: "Finish 200 genetics practice questions", topic: "Genetics", target: 200, unit: "questions", dueDate: at(9 * day).slice(0, 10), createdBy: organiser.id, demo: true, createdAt: at(-7 * day),
      checkIns: [
        { id: "demo-checkin-1", userId: organiser.id, amount: 40, note: "Chapter 3 set", at: at(-5 * day) },
        { id: "demo-checkin-2", userId: "demo-bilal", amount: 35, note: "Punnett squares", at: at(-2 * day) },
      ] },
    { id: "demo-goal-2", circleId: circle.id, title: "Revise cell diagrams until we can draw them from memory", topic: "Cell biology", target: 20, unit: "diagrams", dueDate: at(4 * day).slice(0, 10), createdBy: organiser.id, demo: true, createdAt: at(-6 * day),
      checkIns: [{ id: "demo-checkin-3", userId: "demo-maryam", amount: 12, note: "Mitochondria + chloroplast", at: at(-1 * day) }] },
  ];
  const planInput = {
    examDate: at(21 * day).slice(0, 10), hoursPerDay: 3, restDay: 0,
    topics: [
      { name: "Cell biology", subject: "Biology", difficulty: 4, confidence: 2 },
      { name: "Genetics", subject: "Biology", difficulty: 5, confidence: 1 },
      { name: "Ecology", subject: "Biology", difficulty: 2, confidence: 4 },
    ],
  };
  const plans = [{
    id: "demo-plan-1", userId: organiser.id, circleId: circle.id,
    title: "Biology exam plan (Demo)", input: planInput,
    result: generateStudyPlan(planInput), demo: true, createdAt: at(-2 * day),
  }];
  return {
    version: 1, users, circles: [circle], sessions, goals, plans,
    notifications: [{ id: "demo-notif-1", userId: organiser.id, type: "info", title: "Welcome to ParhaiCircle", body: "Invite friends with your circle code, schedule a session, and generate your exam plan.", read: false, createdAt: at(-2 * day) }],
    messages: [{ id: "demo-message-1", name: "Demo Visitor", email: "visitor@example.com", subject: "Trying ParhaiCircle", message: "This is a seeded demo message so the admin can see the inbox working.", read: false, createdAt: at(-1 * day) }],
    paymentEvents: [], processedEvents: [], emailLog: [], passwordResets: [],
  };
}

async function localPath() {
  const dir = path.join(process.cwd(), "data");
  try { await fs.mkdir(dir, { recursive: true }); return path.join(dir, "db.json"); }
  catch { return path.join(os.tmpdir(), "parhaicircle-db.json"); }
}
async function loadLocal() {
  const file = await localPath();
  try {
    const db = JSON.parse(await fs.readFile(file, "utf8"));
    if (!db.users || !db.circles) throw new Error("bad db");
    return db;
  } catch {
    const db = seed();
    await saveLocal(db);
    return db;
  }
}
async function saveLocal(db) {
  const file = await localPath();
  const tmp = `${file}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, file);
}
async function loadBlob() {
  // Private store only: the DB holds password hashes and member data,
  // so it must never be readable from a public URL.
  const { get } = await import("@vercel/blob");
  try {
    const result = await get(BLOB_NAME, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    return JSON.parse(await new Response(result.stream).text());
  } catch { return null; }
}
async function saveBlob(db) {
  const { put } = await import("@vercel/blob");
  await put(BLOB_NAME, JSON.stringify(db), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
}
const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

function ensureShape(db) {
  db.users ||= []; db.circles ||= []; db.sessions ||= []; db.goals ||= []; db.plans ||= [];
  db.notifications ||= []; db.messages ||= [];
  db.paymentEvents ||= []; db.processedEvents ||= []; db.emailLog ||= []; db.passwordResets ||= [];
  for (const u of db.users) {
    u.plan ||= "free";
    u.subscriptionStatus ??= null;
    u.paddleCustomerId ??= null;
    u.paddleSubscriptionId ??= null;
  }
  return db;
}
export async function loadDb() {
  if (!useBlob()) return ensureShape(await loadLocal());
  const db = await loadBlob();
  if (db?.users) return ensureShape(db);
  const fresh = seed();
  await saveBlob(fresh);
  return fresh;
}
async function saveDb(db) {
  db.version = (db.version || 0) + 1;
  if (useBlob()) await saveBlob(db); else await saveLocal(db);
}
// Serialised read-modify-write. For Blob, re-checks version before writing
// and retries once if another request wrote in between.
export function mutate(fn) {
  const run = async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      const db = await loadDb();
      const version = db.version;
      const result = await fn(db);
      if (useBlob() && attempt === 0) {
        const current = await loadBlob();
        if (current && current.version !== version) continue;
      }
      await saveDb(db);
      return result;
    }
    throw new Error("Database busy, please retry.");
  };
  queue = queue.then(run, run);
  return queue;
}
export function notify(db, userId, type, title, body) {
  db.notifications ||= [];
  db.notifications.unshift({ id: id("notif"), userId, type, title, body, read: false, createdAt: new Date().toISOString() });
  db.notifications = db.notifications.slice(0, 500);
}
export function circleMember(circle, userId) {
  return circle?.members?.find((m) => m.userId === userId) || null;
}
