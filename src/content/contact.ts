// /contact page and form copy (§8).
// TODO(spec): founder review (drafted in Phase 2).

export const contact = {
  header: {
    eyebrow: 'Contact',
    title: 'Tell us what you are building',
    description:
      'Share a few details and we will reply with next steps. Prefer to talk? Book a call instead.',
  },
  aside: {
    emailLabel: 'Email us',
    bookingLabel: 'Book a call',
    bookingBody: 'Pick a time that suits you for a short intro call.',
    nextTitle: 'What happens next',
    next: [
      'We read every message and reply by email.',
      'If it is a fit, we set up a short call to go through the details.',
      'You get a clear proposal with scope and next steps.',
    ],
  },
  form: {
    labels: {
      name: 'Name',
      email: 'Email',
      company: 'Company',
      service: 'Service',
      budget: 'Budget',
      timeline: 'Timeline',
      message: 'Message',
      website: 'Website',
    },
    optional: 'optional',
    placeholders: {
      select: 'Select…',
      message: 'What are you building, and where do you need help?',
    },
    budgetLabels: {
      '<$5k': 'Under $5k',
      '$5k–$15k': '$5k–$15k',
      '$15k–$50k': '$15k–$50k',
      '$50k+': '$50k+',
      'not-sure': 'Not sure yet',
    },
    timelineLabels: {
      asap: 'As soon as possible',
      '1-3 months': '1–3 months',
      '3+ months': '3+ months',
      exploring: 'Just exploring',
    },
    otherService: 'Something else',
    validation: {
      name: 'Please enter your name.',
      email: 'Please enter a valid email address.',
      service: 'Please choose a service.',
      budget: 'Please choose a budget range.',
      timeline: 'Please choose a timeline.',
      message: 'Please tell us a little more (at least 10 characters).',
      tooLong: 'This is too long.',
    },
    submit: 'Send message',
    submitting: 'Sending…',
    errors: {
      generic: 'Something went wrong. Please try again in a moment.',
      rateLimited: 'Too many messages in a short time. Please try again in a few minutes.',
    },
    success: {
      title: 'Thanks, your message is in.',
      body: 'We will reply by email soon. A confirmation is on its way to your inbox.',
    },
  },
};
