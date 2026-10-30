import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from 'react-email';

import { emailStyles, leadLabels } from '@/emails/theme';
import type { ContactData } from '@/schemas/contact';

interface NewLeadEmailProps {
  siteName: string;
  lead: Omit<ContactData, 'website'>;
}

// §8 step 6: sent to site-settings.contactEmail (fallback site.ts email).
export function NewLeadEmail({ siteName, lead }: NewLeadEmailProps) {
  const labels = leadLabels(lead);
  const rows: [string, string][] = [
    ['Name', lead.name],
    ['Email', lead.email],
    ['Company', lead.company || '—'],
    ['Service', labels.service],
    ['Budget', labels.budget],
    ['Timeline', labels.timeline],
  ];

  return (
    <Html lang="en">
      <Head />
      <Preview>{`New enquiry from ${lead.name}`}</Preview>
      <Body style={emailStyles.body}>
        <Container style={emailStyles.container}>
          <Text style={emailStyles.eyebrow}>{siteName} · Contact form</Text>
          <Heading as="h1" style={emailStyles.heading}>
            New enquiry from {lead.name}
          </Heading>
          {rows.map(([label, value]) => (
            <div key={label}>
              <Text style={emailStyles.label}>{label}</Text>
              <Text style={emailStyles.value}>{value}</Text>
            </div>
          ))}
          <Hr style={emailStyles.hr} />
          <Text style={emailStyles.label}>Message</Text>
          <Text style={{ ...emailStyles.value, whiteSpace: 'pre-wrap' }}>{lead.message}</Text>
        </Container>
      </Body>
    </Html>
  );
}
