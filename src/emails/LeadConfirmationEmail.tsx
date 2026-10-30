import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from 'react-email';

import { emailStyles, leadLabels } from '@/emails/theme';
import type { ContactData } from '@/schemas/contact';

interface LeadConfirmationEmailProps {
  siteName: string;
  lead: Omit<ContactData, 'website'>;
}

// §8 step 6: confirmation sent to the visitor.
// TODO(spec): founder review of the confirmation copy.
export function LeadConfirmationEmail({ siteName, lead }: LeadConfirmationEmailProps) {
  const labels = leadLabels(lead);

  return (
    <Html lang="en">
      <Head />
      <Preview>{`Thanks for getting in touch with ${siteName}`}</Preview>
      <Body style={emailStyles.body}>
        <Container style={emailStyles.container}>
          <Text style={emailStyles.eyebrow}>{siteName}</Text>
          <Heading as="h1" style={emailStyles.heading}>
            Thanks, {lead.name}. We have your message.
          </Heading>
          <Text style={emailStyles.text}>
            We read every enquiry and will reply to this address soon with next steps.
          </Text>
          <Hr style={emailStyles.hr} />
          <Text style={emailStyles.label}>What you sent us</Text>
          <Text style={emailStyles.value}>
            {labels.service} · {labels.budget} · {labels.timeline}
          </Text>
          <Text style={{ ...emailStyles.value, whiteSpace: 'pre-wrap' }}>{lead.message}</Text>
        </Container>
      </Body>
    </Html>
  );
}
