import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { sendEmail, createLead, getSiteConfig, limitContact } = vi.hoisted(() => ({
  sendEmail: vi.fn().mockResolvedValue({ id: 'email-1' }),
  createLead: vi.fn().mockResolvedValue({ id: 1 }),
  getSiteConfig: vi.fn(),
  limitContact: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock('@/lib/email', () => ({ sendEmail }));
vi.mock('@/lib/mutations/leads', () => ({ createLead }));
vi.mock('@/lib/queries/globals', () => ({ getSiteConfig }));
vi.mock('@/lib/ratelimit', () => ({
  clientIp: () => '127.0.0.1',
  limitContact,
}));

import { POST } from '@/app/api/contact/route';

const payload = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  company: '',
  service: 'ai-agents',
  budget: '$5k–$15k',
  timeline: '1-3 months',
  message: 'We need an agent that handles order lookups safely.',
  website: '',
};

const requestFor = (body: unknown) =>
  new Request('http://localhost:3000/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

describe('POST /api/contact notification recipient override', () => {
  const originalEnv = process.env.LEAD_NOTIFICATION_EMAIL;

  beforeEach(() => {
    vi.clearAllMocks();
    getSiteConfig.mockResolvedValue({ name: 'pllums', email: 'info@pllums.com' });
  });

  afterEach(() => {
    if (originalEnv === undefined) {
      delete process.env.LEAD_NOTIFICATION_EMAIL;
    } else {
      process.env.LEAD_NOTIFICATION_EMAIL = originalEnv;
    }
  });

  it('uses LEAD_NOTIFICATION_EMAIL for NewLeadEmail when set', async () => {
    process.env.LEAD_NOTIFICATION_EMAIL = 'owner@example.com';

    const response = await POST(requestFor(payload));
    expect(response.status).toBe(200);
    expect(createLead).toHaveBeenCalledTimes(1);
    expect(sendEmail).toHaveBeenCalledTimes(2);
    expect(sendEmail).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        to: 'owner@example.com',
        replyTo: 'ada@example.com',
        subject: 'New enquiry from Ada Lovelace',
      }),
    );
    expect(sendEmail).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        to: 'ada@example.com',
      }),
    );
  });

  it('falls back to site contact email when LEAD_NOTIFICATION_EMAIL is unset', async () => {
    delete process.env.LEAD_NOTIFICATION_EMAIL;

    const response = await POST(requestFor(payload));
    expect(response.status).toBe(200);
    expect(sendEmail).toHaveBeenCalledTimes(2);
    expect(sendEmail).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        to: 'info@pllums.com',
        replyTo: 'ada@example.com',
      }),
    );
  });

  it('falls back to site contact email when LEAD_NOTIFICATION_EMAIL is empty', async () => {
    process.env.LEAD_NOTIFICATION_EMAIL = '';

    const response = await POST(requestFor(payload));
    expect(response.status).toBe(200);
    expect(sendEmail).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ to: 'info@pllums.com' }),
    );
  });
});
