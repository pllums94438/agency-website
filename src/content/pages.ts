// Copy for the /work and /blog list pages (§3.1).
// TODO(spec): founder review (drafted in Phase 2).

export const workPage = {
  eyebrow: 'Work',
  title: 'Case studies',
  description:
    'How we have helped teams ship web products and AI systems, from the problem to the result.',
  empty: {
    title: 'Case studies are on the way',
    body: 'We are writing up recent projects. In the meantime, we are happy to walk you through relevant work on a call.',
    action: { label: 'Talk to us', href: '/contact' },
  },
};

export const blogPage = {
  eyebrow: 'Blog',
  title: 'Notes from the build',
  description: 'What we learn building AI agents, RAG systems and full-stack web products.',
  categoriesLabel: 'Categories',
  pagination: { label: 'Pagination', previous: 'Previous', next: 'Next', page: 'Page' },
  allLabel: 'All posts',
  empty: {
    title: 'First posts coming soon',
    body: 'We will share what we learn building agents, RAG systems and web products here.',
    action: { label: 'Get in touch', href: '/contact' },
  },
  categoryEmpty: {
    title: 'No posts in this category yet',
    body: 'Posts on this topic are on the way. Browse the rest of the blog in the meantime.',
    action: { label: 'All posts', href: '/blog' },
  },
};

export const blogPost = {
  back: { label: 'All posts', href: '/blog' },
  tocTitle: 'On this page',
  authorLabel: 'Written by',
  minRead: 'min read',
  related: { eyebrow: 'Keep reading', title: 'Related posts' },
  callout: { info: 'Note', warning: 'Warning', tip: 'Tip' },
};

export const caseStudyPage = {
  back: { label: 'All work', href: '/work' },
  live: 'Visit live site',
  results: 'Results',
  challenge: 'The challenge',
  solution: 'The solution',
  stack: 'Tech stack',
  gallery: 'Gallery',
};

export const preview = {
  label: 'Preview mode: you are viewing a draft.',
  exit: 'Exit preview',
};

export const errorPage = {
  eyebrow: 'Something went wrong',
  title: 'This page could not be loaded.',
  body: 'Please try again. If the problem continues, let us know.',
  retry: 'Try again',
  home: { label: 'Back to home', href: '/' },
};
