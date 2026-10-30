import 'server-only';

import type { ReactElement } from 'react';
import { Resend } from 'resend';

interface SendEmailArgs {
  to: string;
  subject: string;
  react: ReactElement;
  replyTo?: string;
}

// §8 step 6. Without RESEND_API_KEY in development the email is logged instead of sent,
// matching the Payload email adapter; in production a missing key is an error.
export async function sendEmail({ to, subject, react, replyTo }: SendEmailArgs) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV === 'production') throw new Error('RESEND_API_KEY is not set');
    console.info(`[email] not sent (no RESEND_API_KEY): "${subject}" → ${to}`);
    return null;
  }

  const from = process.env.EMAIL_FROM;
  if (!from) throw new Error('EMAIL_FROM is not set');

  const { data, error } = await new Resend(apiKey).emails.send({
    from,
    to,
    subject,
    react,
    replyTo,
  });
  if (error) throw new Error(`Resend: ${error.name}: ${error.message}`);
  return data;
}
