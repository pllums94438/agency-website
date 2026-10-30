// /privacy (§3.1, static). Factual description of what this site does with data, per the spec.
// TODO(spec): legal review required before launch. Not legal advice; the founder must confirm.

export const privacy = {
  eyebrow: 'Legal',
  title: 'Privacy policy',
  // TODO(spec): set the effective date at launch.
  updated: 'Draft, pending legal review',
  sections: [
    {
      heading: 'What we collect',
      body: [
        'When you use the contact form we collect your name, email address, company (optional), the service you are interested in, your budget range, your timeline and your message.',
        'We do not use advertising trackers.',
      ],
    },
    {
      heading: 'How we use it',
      body: [
        'We use contact-form details to reply to your enquiry and to keep a record of it. We send you one confirmation email when you submit the form.',
      ],
    },
    {
      heading: 'Service providers',
      body: [
        'Form submissions are stored in our database. Emails are sent through Resend. To prevent abuse, the form is rate-limited using your IP address through Upstash.',
        'Analytics, if enabled, are cookieless and do not identify individual visitors.',
      ],
    },
    {
      heading: 'Your choices',
      body: [
        'You can ask us to access, correct or delete the information you sent us at any time using the contact details on this site.',
      ],
    },
  ],
};
