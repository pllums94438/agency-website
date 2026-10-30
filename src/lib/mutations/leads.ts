import 'server-only';

import { getPayloadClient } from '@/lib/payload';
import type { ContactData } from '@/schemas/contact';
import type { Lead } from '@/types/payload-types';

// §5.7: the only write path for leads. Local API with overrideAccess (public create is denied).
export async function createLead(data: Omit<ContactData, 'website'>, source: Lead['source']) {
  const payload = await getPayloadClient();
  return payload.create({
    collection: 'leads',
    data: {
      name: data.name,
      email: data.email,
      company: data.company || undefined,
      service: data.service,
      budget: data.budget,
      timeline: data.timeline,
      message: data.message,
      source,
      status: 'new',
    },
    overrideAccess: true,
  });
}
