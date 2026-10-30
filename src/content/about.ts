import type { IconKey } from '@/lib/icons';

// /about (§3.1: about, team, values, process).
// TODO(spec): founder review (drafted from spec facts in Phase 2). No invented history, people or numbers.

export const about = {
  header: {
    eyebrow: 'About',
    title: 'A software agency for web products and production AI',
    description:
      'We design, build and run full-stack products and AI agents, and we care about what happens after launch as much as before it.',
  },
  story: {
    eyebrow: 'Our focus',
    title: 'Two disciplines, one team',
    paragraphs: [
      'Most teams need both a solid product and AI features that hold up with real users. We bring full-stack web development and AI engineering under one roof, so the agent, the API and the interface are designed together.',
      'We work in short iterations with working software at every step, and we treat evaluation, monitoring and cost as part of the build, not an afterthought.',
    ],
  },
  values: {
    eyebrow: 'Values',
    title: 'How we work',
    items: [
      {
        title: 'Ship working software',
        description: 'Progress is measured in features you can use, not in documents.',
        icon: 'rocket',
      },
      {
        title: 'Measure, do not guess',
        description: 'Quality, performance and cost are tracked with real numbers.',
        icon: 'chart',
      },
      {
        title: 'Build for the long run',
        description: 'Clear code, tests and documentation so your team can own what we build.',
        icon: 'layers',
      },
      {
        title: 'Say it plainly',
        description: 'Honest estimates, clear trade-offs and no jargon for its own sake.',
        icon: 'messages',
      },
    ] satisfies { title: string; description: string; icon: IconKey }[],
  },
  team: {
    eyebrow: 'Team',
    title: 'The people behind the work',
    // TODO(spec): team members not provided yet.
    empty: {
      title: 'Team profiles coming soon',
      body: 'We are putting together profiles of the people you would work with.',
      action: { label: 'Say hello', href: '/contact' },
    },
  },
};
