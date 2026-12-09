import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transporter = env.smtp.host
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    })
  : null;

/**
 * Sends an email. When SMTP is not configured (local development),
 * the message is printed to the console instead.
 */
export async function sendMail({ to, subject, text, html }) {
  if (!transporter) {
    console.log(`\n📧 [dev mail] To: ${to}\n   Subject: ${subject}\n   ${text}\n`);
    return { delivered: false };
  }
  await transporter.sendMail({ from: env.smtp.from, to, subject, text, html });
  return { delivered: true };
}
