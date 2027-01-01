// Shared marketing copy for public pages. Display prices match lib/plans.js:
// Free $0, Pro $4/mo, Circle Plus $9/mo (USD via Paddle hosted checkout).
export const PURPOSE =
  "ParhaiCircle helps students form small study circles, schedule group study sessions, set shared revision goals, track attendance and streaks, and generate a smart day-by-day study plan before an exam.";

export const PLANS_DISPLAY = [
  {
    id: "free", name: "Free", priceUSD: 0, tagline: "For one small circle getting organised.",
    features: [
      "1 study circle, up to 8 members",
      "Group study sessions with RSVP and attendance",
      "Shared revision goals with check-ins",
      "Basic study-plan generator (up to 6 topics)",
      "At-risk topic warnings",
    ],
  },
  {
    id: "pro", name: "Pro", priceUSD: 4, tagline: "For students juggling several subjects and circles.", featured: true,
    features: [
      "Everything in Free",
      "Unlimited circles, up to 50 members each",
      "Advanced study plans (unlimited topics, rest days, mock tests)",
      "Attendance and streak analytics",
      "Priority support",
    ],
  },
  {
    id: "circle-plus", name: "Circle Plus", priceUSD: 9, tagline: "For classes, tutors and mentor-led circles.",
    features: [
      "Everything in Pro",
      "Up to 200 members per circle",
      "Mentor role for tutors and teachers",
      "Export study plans (CSV / JSON)",
      "Priority support with setup help",
    ],
  },
];

export const planName = (id) => PLANS_DISPLAY.find((p) => p.id === id)?.name || "Free";

export const FAQS = [
  {
    q: "What exactly does ParhaiCircle do?",
    a: "It organises group study. You create a small study circle, invite friends with a 6-character code, schedule group study sessions, set shared revision goals, track who actually showed up, and generate a day-by-day study plan for your exam. Instead of a messy group chat, everyone can see the next session, the goals and the plan in one place.",
  },
  {
    q: "Who is ParhaiCircle for?",
    a: "Students preparing for exams together: school and college classes, university course groups, entry-test and board-exam revision groups, and tutor-led circles. If you already study with friends but sessions keep falling apart, ParhaiCircle is built for you.",
  },
  {
    q: "How does the smart study-plan generator work?",
    a: "You enter your exam date, how many hours a day you can study, an optional weekly rest day, and your topics with a difficulty rating (1–5) and your confidence (1–5). ParhaiCircle's scheduling logic weights each topic by difficulty × (6 − confidence), so hard topics you feel weak on get the most minutes. It spreads revision passes across the days, inserts weekly mock-test days, and protects a light buffer day before the exam. It is honest scheduling logic that runs on our server — not a magic AI that knows your syllabus.",
  },
  {
    q: "What are at-risk topics?",
    a: "ParhaiCircle watches your circle's goal check-ins and session attendance. If a goal is past its due date, falling behind pace, has had no check-in for over a week, or sessions on a topic keep being missed, that topic is flagged as at-risk with the reason shown, so your circle can react before the exam instead of after it.",
  },
  {
    q: "How do invite codes work?",
    a: "Every circle gets a 6-character invite code like STUDY7. Share it with your friends; they sign up, enter the code, and join your circle as members. The organiser can remove members at any time.",
  },
  {
    q: "What are the organiser, mentor and member roles?",
    a: "The organiser creates the circle, manages members and can delete the circle. Members can schedule sessions, RSVP, create goals and check in. On Circle Plus, the organiser can also promote someone to mentor — mentors can mark attendance, which suits tutors and teachers running a class circle.",
  },
  {
    q: "How much does it cost?",
    a: "The Free plan is $0 and covers one circle of up to 8 members. Pro is $4 per month and Circle Plus is $9 per month (USD). Paid plans renew automatically each month until you cancel, and you can cancel anytime from Settings.",
  },
  {
    q: "How do payments work?",
    a: "Payments are processed by Paddle, our merchant of record. When you subscribe, you check out on Paddle's hosted checkout page, and Paddle handles the payment, receipts and taxes. ParhaiCircle never sees or stores your card or bank details.",
  },
  {
    q: "Can I cancel or get a refund?",
    a: "Yes. You can cancel anytime from Settings; your plan stays active until the end of the paid month. We also offer a 14-day goodwill refund on your first subscription payment — see the refund policy page for details.",
  },
  {
    q: "Can I try it before signing up?",
    a: "Yes. The login page lists demo accounts for a sample biology revision circle, so you can explore sessions, goals and a generated study plan first. Please do not enter real personal data in the demo.",
  },
];
