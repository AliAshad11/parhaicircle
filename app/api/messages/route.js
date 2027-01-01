import { mutate, id } from "@/lib/db";
import { json, fail, body, sendTemplateEmails } from "@/lib/api";
import { validateMessage, hasErrors, clean } from "@/lib/validate";
import { rateLimited, recordAttempt } from "@/lib/rateLimit";
import { ownerEmail } from "@/lib/email";

// Public contact form. Honeypot field "website": bots fill it, humans don't;
// honeypot submissions get a polite fake success and are never stored/emailed.
export async function POST(req) {
  const b = await body(req);
  if (clean(b.website)) return json({ ok: true, message: "Thanks — your message has been received." });
  const errors = validateMessage(b);
  if (hasErrors(errors)) return fail("Please fix the highlighted fields.", 422, errors);
  const key = `contact:${clean(b.email).toLowerCase()}`;
  if (rateLimited(key, 5)) return fail("Too many messages. Please wait 15 minutes.", 429);
  recordAttempt(key);
  const message = await mutate((db) => {
    const message = { id: id("message"), name: clean(b.name, 60), email: clean(b.email).toLowerCase(),
      subject: clean(b.subject, 140), message: clean(b.message, 3000), read: false, createdAt: new Date().toISOString() };
    db.messages.unshift(message);
    db.messages = db.messages.slice(0, 500);
    return message;
  });
  await sendTemplateEmails([
    { kind: "contactOwner", to: ownerEmail(), data: message },
    { kind: "contactAck", to: message.email, data: message },
  ]);
  return json({ ok: true, message: "Thanks — your message has been received. We will reply by email." }, 201);
}
