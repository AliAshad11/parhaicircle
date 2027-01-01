// Single source of truth for subscription plans. Prices are USD per month,
// charged through Paddle hosted checkout (see lib/paddle.js).
export const PLANS = [
  {
    id: "free", name: "Free", priceUSD: 0, currency: "USD", interval: "month",
    tagline: "For one small circle getting organised.",
    limits: { circlesOrganised: 1, membersPerCircle: 8, planTopics: 6, mentorRole: false, exports: false, analytics: false },
    features: [
      "1 study circle, up to 8 members",
      "Group study sessions with RSVP and attendance",
      "Shared revision goals with check-ins",
      "Basic study-plan generator (up to 6 topics)",
      "At-risk topic warnings",
    ],
  },
  {
    id: "pro", name: "Pro", priceUSD: 4, currency: "USD", interval: "month",
    tagline: "For students juggling several subjects and circles.",
    limits: { circlesOrganised: Infinity, membersPerCircle: 50, planTopics: Infinity, mentorRole: false, exports: false, analytics: true },
    features: [
      "Everything in Free",
      "Unlimited circles, up to 50 members each",
      "Advanced study plans (unlimited topics, rest days, mock tests)",
      "Attendance and streak analytics",
      "Priority support",
    ],
  },
  {
    id: "circle-plus", name: "Circle Plus", priceUSD: 9, currency: "USD", interval: "month",
    tagline: "For classes, tutors and mentor-led circles.",
    limits: { circlesOrganised: Infinity, membersPerCircle: 200, planTopics: Infinity, mentorRole: true, exports: true, analytics: true },
    features: [
      "Everything in Pro",
      "Up to 200 members per circle",
      "Mentor role for tutors and teachers",
      "Export study plans (CSV / JSON)",
      "Priority support with setup help",
    ],
  },
];

export const PLAN_IDS = PLANS.map((p) => p.id);
export const PAID_PLAN_IDS = PLANS.filter((p) => p.priceUSD > 0).map((p) => p.id);
export function planById(id) {
  return PLANS.find((p) => p.id === id) || PLANS[0];
}
export function planLimits(id) {
  return planById(id).limits;
}
export function formatUSD(amount) {
  const n = Number(amount || 0);
  return `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
}
