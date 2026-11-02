import { z } from 'zod';

import { contact } from '@/content/contact';
import { services } from '@/content/services';

// §8: one schema validates on the client (react-hook-form) and again in POST /api/contact.
// The option lists are also the `leads` select values (§5.7), so form and DB never drift.

export const SERVICE_OPTIONS = [...services.map((s) => s.slug), 'other'] as const;
export const BUDGET_OPTIONS = ['<$5k', '$5k–$15k', '$15k–$50k', '$50k+', 'not-sure'] as const;
export const TIMELINE_OPTIONS = ['asap', '1-3 months', '3+ months', 'exploring'] as const;

const messages = contact.form.validation;

// The frontend CSP has no 'unsafe-eval' (§11); without this, zod probes `Function('')` on first
// parse (caught, but reported as a CSP violation). Interpreted parsing is plenty for one form.
z.config({ jitless: true });

export const contactSchema = z.object({
  name: z.string(messages.name).trim().min(2, messages.name).max(100, messages.tooLong),
  email: z.email(messages.email).max(200, messages.tooLong),
  company: z.string().trim().max(120, messages.tooLong).optional(),
  service: z.enum(SERVICE_OPTIONS, messages.service),
  budget: z.enum(BUDGET_OPTIONS, messages.budget),
  timeline: z.enum(TIMELINE_OPTIONS, messages.timeline),
  message: z.string(messages.message).trim().min(10, messages.message).max(5000, messages.tooLong),
  // Honeypot: hidden from people; bots that fill it get a silent 200 (§8 step 4).
  website: z.string().max(500).optional(),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;
