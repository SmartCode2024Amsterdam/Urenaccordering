import { Resend } from "resend";

const FROM = process.env.EMAIL_FROM || "Uren <onboarding@resend.dev>";
const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendEmail({ to, subject, html }) {
  // Zonder API-key niet crashen: handig tijdens lokaal testen.
  if (!resend) {
    console.warn(
      `[e-mail overgeslagen — geen RESEND_API_KEY] naar ${to}: ${subject}`
    );
    return { skipped: true };
  }

  const { data, error } = await resend.emails.send({
    from: FROM,
    to,
    subject,
    html,
  });

  if (error) {
    console.error("Resend-fout:", error);
    throw new Error(error.message || "E-mail versturen mislukt");
  }
  return data;
}
