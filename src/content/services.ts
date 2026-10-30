import type { IconKey } from '@/lib/icons';

// Service lines (§1). Slugs drive /services/[slug] and the Payload `service` selects.
// TODO(spec): founder review (drafted from spec facts in Phase 2).

export interface Service {
  slug: 'web-development' | 'ai-agents' | 'ai-solutions';
  title: string;
  summary: string;
  icon: IconKey;
}

export const services = [
  {
    slug: 'web-development',
    title: 'Full-Stack Web Development',
    summary:
      'Websites and web apps built with React, Next.js, Node.js and Python/FastAPI on PostgreSQL or MongoDB.',
    icon: 'code',
  },
  {
    slug: 'ai-agents',
    title: 'Autonomous AI Agents',
    summary:
      'LLM agents, RAG systems and multi-agent workflows that use tools and your data to get work done.',
    icon: 'bot',
  },
  {
    slug: 'ai-solutions',
    title: 'Production AI Solutions',
    summary:
      'Taking AI from prototype to production with evaluation, guardrails, observability and cost control.',
    icon: 'rocket',
  },
] as const satisfies readonly Service[];

export type ServiceSlug = (typeof services)[number]['slug'];

export const serviceOptions = services.map(({ slug, title }) => ({ label: title, value: slug }));
