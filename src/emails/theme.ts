import type { CSSProperties } from 'react';

import { contact } from '@/content/contact';
import { services } from '@/content/services';
import type { ContactData } from '@/schemas/contact';

// Email clients can't read CSS variables, so emails use inline styles with hex equivalents of the
// §7 tokens (scoped exception to rule 11, logged). Light background for inbox readability.
export const emailColors = {
  bg: '#f6f7f9',
  card: '#ffffff',
  fg: '#14161c',
  muted: '#5b6170',
  border: '#e3e5ea',
  brand: '#3d7cf2',
};

export const emailStyles = {
  body: {
    backgroundColor: emailColors.bg,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
    margin: 0,
    padding: '32px 0',
  },
  container: {
    backgroundColor: emailColors.card,
    border: `1px solid ${emailColors.border}`,
    borderRadius: 12,
    margin: '0 auto',
    maxWidth: 560,
    padding: 32,
  },
  eyebrow: {
    color: emailColors.brand,
    fontSize: 12,
    letterSpacing: '0.12em',
    margin: 0,
    textTransform: 'uppercase',
  },
  heading: { color: emailColors.fg, fontSize: 24, lineHeight: '32px', margin: '12px 0 0' },
  text: { color: emailColors.muted, fontSize: 15, lineHeight: '24px', margin: '16px 0 0' },
  label: { color: emailColors.muted, fontSize: 12, margin: '16px 0 0' },
  value: { color: emailColors.fg, fontSize: 15, lineHeight: '22px', margin: '4px 0 0' },
  hr: { borderColor: emailColors.border, margin: '24px 0' },
} satisfies Record<string, CSSProperties>;

const { budgetLabels, timelineLabels, otherService } = contact.form;

/** Human-readable labels for the select values in a contact submission. */
export function leadLabels(lead: Pick<ContactData, 'service' | 'budget' | 'timeline'>) {
  return {
    service: services.find((s) => s.slug === lead.service)?.title ?? otherService,
    budget: budgetLabels[lead.budget],
    timeline: timelineLabels[lead.timeline],
  };
}
