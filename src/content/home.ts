import type { IconKey } from '@/lib/icons';

// Home page copy (§3.2). The hero headline comes from home-content → site.tagline.
// TODO(spec): founder review (drafted from spec facts in Phase 2). No clients, numbers or claims.

export const home = {
  hero: {
    eyebrow: 'Full-stack products · AI agents · Production AI',
    subheadline:
      'A software agency for teams that need web products and AI systems built properly, from the first prototype to a monitored production deployment.',
    primary: { label: 'Start a project', href: '/contact' },
    secondary: { label: 'See our work', href: '/work' },
  },
  trust: {
    label: 'Built with',
    marquee: { pause: 'Pause the scrolling list', play: 'Play the scrolling list' },
    // §1 stacks. Shown when home-content has no trust logos.
    stack: [
      'React',
      'Next.js',
      'Node.js',
      'Python',
      'FastAPI',
      'PostgreSQL',
      'MongoDB',
      'OpenAI Agents SDK',
      'Vector databases',
    ],
  },
  services: {
    eyebrow: 'Services',
    title: 'Three ways we can help',
    description: 'From a full product build to taking an existing AI prototype into production.',
    linkLabel: 'Explore',
  },
  process: {
    eyebrow: 'How we build',
    title: 'A process built for shipping',
    description: 'Four stages, each ending with something you can see and use.',
  },
  ai: {
    eyebrow: 'AI capabilities',
    title: 'The AI stack, end to end',
    description:
      'Agents are only useful when they are grounded, measured and safe. We cover every layer.',
    capabilities: [
      {
        title: 'LLM agents',
        description: 'Tool-using and multi-agent systems that complete real tasks.',
        icon: 'bot',
      },
      {
        title: 'RAG',
        description: 'Answers grounded in your own documents and data.',
        icon: 'search',
      },
      {
        title: 'Vector databases',
        description: 'Embedding storage and retrieval sized for your workload.',
        icon: 'database',
      },
      {
        title: 'OpenAI SDK',
        description: 'Built on the OpenAI Agents SDK and model APIs.',
        icon: 'cpu',
      },
      {
        title: 'Evaluation',
        description: 'Test sets and metrics so quality is measured, not guessed.',
        icon: 'chart',
      },
      {
        title: 'Guardrails',
        description: 'Input and output checks that keep agents on task and safe.',
        icon: 'shield',
      },
    ] satisfies { title: string; description: string; icon: IconKey }[],
    diagramCenter: 'Agent',
  },
  work: {
    eyebrow: 'Featured work',
    title: 'Selected projects',
    linkLabel: 'All work',
    empty: {
      title: 'Case studies are on the way',
      body: 'We are writing up recent projects. In the meantime, we are happy to walk you through relevant work on a call.',
      action: { label: 'Talk to us', href: '/contact' },
    },
  },
  stats: {
    eyebrow: 'By the numbers',
  },
  posts: {
    eyebrow: 'Latest posts',
    title: 'Notes from the build',
    linkLabel: 'All posts',
    empty: {
      title: 'First posts coming soon',
      body: 'We will share what we learn building agents, RAG systems and web products here.',
      action: { label: 'Visit the blog', href: '/blog' },
    },
  },
  cta: {
    title: "Have an idea? Let's build it.",
    body: 'Tell us what you are working on and we will get back to you with next steps.',
    action: { label: 'Start a project', href: '/contact' },
  },
};
