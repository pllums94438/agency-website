// Service lines (§1). Slugs drive /services/[slug] and the Payload `service` selects.
// TODO(spec): copy needed. Phase 2 adds the §3.3 page content.
export const services = [
  { slug: 'web-development', title: 'Full-Stack Web Development' },
  { slug: 'ai-agents', title: 'Autonomous AI Agents' },
  { slug: 'ai-solutions', title: 'Production AI Solutions' },
] as const;

export type ServiceSlug = (typeof services)[number]['slug'];

export const serviceOptions = services.map(({ slug, title }) => ({ label: title, value: slug }));
