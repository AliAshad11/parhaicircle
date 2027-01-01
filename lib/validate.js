export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
}
export function clean(value, max = 200) {
  return String(value ?? "").replace(/[<>]/g, "").trim().slice(0, max);
}
export function hasErrors(errors) { return Object.keys(errors).length > 0; }

export function validateSignup(body = {}) {
  const errors = {};
  if (clean(body.name).length < 2) errors.name = "Your name is required.";
  if (!isEmail(body.email)) errors.email = "Enter a valid email address.";
  if (String(body.password || "").length < 8) errors.password = "Password must be at least 8 characters.";
  return errors;
}
export function validateCircle(body = {}) {
  const errors = {};
  if (clean(body.name).length < 2) errors.name = "Circle name is required.";
  if (clean(body.subject).length < 2) errors.subject = "Subject is required (for example Biology).";
  if (body.description && clean(body.description, 500).length > 500) errors.description = "Description is too long.";
  return errors;
}
export function validateSession(body = {}) {
  const errors = {};
  if (clean(body.title).length < 2) errors.title = "Session title is required.";
  const when = new Date(body.startsAt || "");
  if (!body.startsAt || Number.isNaN(when.getTime())) errors.startsAt = "Choose a valid date and time.";
  const mins = Number(body.durationMins ?? 60);
  if (!Number.isFinite(mins) || mins < 15 || mins > 480) errors.durationMins = "Duration must be between 15 and 480 minutes.";
  if (body.onlineLink && !/^https?:\/\/[^\s]+$/i.test(clean(body.onlineLink, 500))) errors.onlineLink = "Online link must start with http:// or https://";
  if (!clean(body.location) && !clean(body.onlineLink)) errors.location = "Add a location or an online meeting link.";
  return errors;
}
export function validateGoal(body = {}) {
  const errors = {};
  if (clean(body.title).length < 2) errors.title = "Goal title is required.";
  const target = Number(body.target ?? 100);
  if (!Number.isFinite(target) || target <= 0 || target > 100000) errors.target = "Target must be a positive number.";
  if (body.dueDate && Number.isNaN(new Date(body.dueDate).getTime())) errors.dueDate = "Choose a valid due date.";
  return errors;
}
export function validateMessage(body = {}) {
  const errors = {};
  if (clean(body.name).length < 2) errors.name = "Your name is required.";
  if (!isEmail(body.email)) errors.email = "Enter a valid email address.";
  if (clean(body.subject).length < 3) errors.subject = "Subject is required.";
  if (clean(body.message).length < 10) errors.message = "Message must be at least 10 characters.";
  return errors;
}
export function validatePlanInput(body = {}) {
  const errors = {};
  const exam = new Date(body.examDate || "");
  if (!body.examDate || Number.isNaN(exam.getTime())) errors.examDate = "Choose your exam date.";
  const hours = Number(body.hoursPerDay);
  if (!Number.isFinite(hours) || hours < 0.5 || hours > 16) errors.hoursPerDay = "Hours per day must be between 0.5 and 16.";
  if (!Array.isArray(body.topics) || body.topics.length === 0) errors.topics = "Add at least one topic.";
  else {
    body.topics.forEach((t, i) => {
      if (clean(t?.name).length < 1) errors[`topics.${i}.name`] = "Topic name is required.";
      const d = Number(t?.difficulty), c = Number(t?.confidence);
      if (!Number.isInteger(d) || d < 1 || d > 5) errors[`topics.${i}.difficulty`] = "Difficulty must be 1–5.";
      if (!Number.isInteger(c) || c < 1 || c > 5) errors[`topics.${i}.confidence`] = "Confidence must be 1–5.";
    });
  }
  if (body.restDay != null && body.restDay !== "" && (!Number.isInteger(Number(body.restDay)) || Number(body.restDay) < 0 || Number(body.restDay) > 6)) {
    errors.restDay = "Rest day must be a weekday (0 = Sunday … 6 = Saturday) or none.";
  }
  return errors;
}
