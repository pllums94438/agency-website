import { z } from 'zod';

import { LeadConfirmationEmail } from '@/emails/LeadConfirmationEmail';
import { NewLeadEmail } from '@/emails/NewLeadEmail';
import { sendEmail } from '@/lib/email';
import { createLead } from '@/lib/mutations/leads';
import { getSiteConfig } from '@/lib/queries/globals';
import { clientIp, limitContact } from '@/lib/ratelimit';
import { contactSchema } from '@/schemas/contact';

// §8: POST /api/contact. Never exposes internal errors; details are logged server-side.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  // 2. Re-validate with the same schema as the client.
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, errors: z.flattenError(parsed.error).fieldErrors },
      { status: 400 },
    );
  }

  try {
    // 3. 5 requests / 10 min per IP.
    const { success } = await limitContact(clientIp(request));
    if (!success) return Response.json({ ok: false }, { status: 429 });

    // 4. Honeypot filled: pretend success, do nothing.
    const { website, ...lead } = parsed.data;
    if (website) return Response.json({ ok: true });

    // 5. Lead record.
    await createLead(lead, 'contact-form');

    // 6. Both emails. The lead is already saved, so an email failure is logged, not surfaced.
    const { name: siteName, email: contactEmail } = await getSiteConfig();
    // Env override keeps NewLeadEmail delivering while Resend uses its sandbox sender.
    const notifyEmail = process.env.LEAD_NOTIFICATION_EMAIL || contactEmail;
    const results = await Promise.allSettled([
      notifyEmail
        ? sendEmail({
            to: notifyEmail,
            subject: `New enquiry from ${lead.name}`,
            replyTo: lead.email,
            react: NewLeadEmail({ siteName, lead }),
          })
        : Promise.reject(new Error('No contact email in site-settings or site.ts')),
      sendEmail({
        to: lead.email,
        subject: `Thanks for getting in touch with ${siteName}`,
        react: LeadConfirmationEmail({ siteName, lead }),
      }),
    ]);
    for (const result of results) {
      if (result.status === 'rejected') console.error('[contact] email failed:', result.reason);
    }

    // 7. Success; the UI shows its success state in place.
    return Response.json({ ok: true });
  } catch (error) {
    console.error('[contact] submission failed:', error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
