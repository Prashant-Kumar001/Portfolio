import { env } from "../config/env";

/** Emails the site owner. Never throws: a failed email must not fail the request. */
export async function notifyOwner(subject: string, text: string) {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env.FROM_EMAIL,
        to: [env.NOTIFY_EMAIL],
        subject: subject.replace(/[\r\n]+/g, " ").slice(0, 150),
        text,
      }),
    });
    if (!res.ok) console.error("Resend error:", res.status, await res.text());
  } catch (err) {
    console.error("Email notification failed:", err);
  }
}
