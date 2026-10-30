import type { IconKey } from '@/lib/icons';

// Service lines (§1) and the §3.3 service page template copy. Slugs drive /services/[slug] and
// the Payload `service` selects. Static by design (§3.3).
// TODO(spec): founder review (drafted from spec facts in Phase 2). No clients, numbers or promises.

export interface ServiceItem {
  title: string;
  description: string;
}

export interface ServiceTech {
  name: string;
  icon: IconKey;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface Service {
  slug: 'web-development' | 'ai-agents' | 'ai-solutions';
  title: string;
  summary: string;
  icon: IconKey;
  valueProp: string;
  problems: ServiceItem[];
  deliverables: (ServiceItem & { icon: IconKey })[];
  techStack: ServiceTech[];
  process: ServiceItem[];
  faq: ServiceFaq[];
}

export const services = [
  {
    slug: 'web-development',
    title: 'Full-Stack Web Development',
    summary:
      'Websites and web apps built with React, Next.js, Node.js and Python/FastAPI on PostgreSQL or MongoDB.',
    icon: 'code',
    valueProp:
      'Fast, maintainable websites and web applications, from the database to the interface.',
    problems: [
      {
        title: 'A site that is slow or hard to change',
        description:
          'Every update needs a developer, pages load slowly, and the codebase has grown hard to work in.',
      },
      {
        title: 'A product idea with no engineering team',
        description:
          'You know what to build but need people who can design the system and ship it end to end.',
      },
      {
        title: 'Systems that do not talk to each other',
        description: 'Data lives in several tools and teams copy it by hand between them.',
      },
      {
        title: 'Content that waits on deploys',
        description: 'Publishing a page or a post should not need a release.',
      },
    ],
    deliverables: [
      {
        title: 'Marketing sites',
        description: 'Fast, accessible sites with a CMS your team can use without a developer.',
        icon: 'layers',
      },
      {
        title: 'Web applications',
        description: 'Product UIs in React and Next.js with typed APIs behind them.',
        icon: 'code',
      },
      {
        title: 'APIs and back ends',
        description: 'Node.js or Python/FastAPI services with clear contracts and tests.',
        icon: 'server',
      },
      {
        title: 'Data models',
        description: 'PostgreSQL or MongoDB schemas designed around how the product is used.',
        icon: 'database',
      },
      {
        title: 'Integrations',
        description: 'Connections to the third-party tools and services you already rely on.',
        icon: 'workflow',
      },
      {
        title: 'Deployment',
        description: 'CI, hosting and monitoring set up so releases are routine.',
        icon: 'rocket',
      },
    ],
    techStack: [
      { name: 'React', icon: 'code' },
      { name: 'Next.js', icon: 'layers' },
      { name: 'Node.js', icon: 'server' },
      { name: 'Python', icon: 'code' },
      { name: 'FastAPI', icon: 'gauge' },
      { name: 'PostgreSQL', icon: 'database' },
      { name: 'MongoDB', icon: 'database' },
    ],
    process: [
      {
        title: 'Scope',
        description: 'We agree on users, core flows and what the first release must include.',
      },
      {
        title: 'Architecture',
        description: 'Stack, data model and hosting are chosen to fit the product, not the trend.',
      },
      {
        title: 'Iterative build',
        description: 'Working features land in a shared environment every iteration.',
      },
      {
        title: 'Launch and handover',
        description: 'We ship, monitor, and document the system so your team can own it.',
      },
    ],
    faq: [
      {
        question: 'Which stack do you use?',
        answer:
          'Usually React and Next.js on the front end, Node.js or Python/FastAPI on the back end, and PostgreSQL or MongoDB for data. We pick what fits the project.',
      },
      {
        question: 'Can you work on an existing codebase?',
        answer:
          'Yes. We start by reviewing the code and infrastructure, then agree on what to improve and what to leave alone.',
      },
      {
        question: 'Will our team be able to update content?',
        answer:
          'Yes. Content-heavy sites get a CMS so non-developers can publish without a redeploy.',
      },
    ],
  },
  {
    slug: 'ai-agents',
    title: 'Autonomous AI Agents',
    summary:
      'LLM agents, RAG systems and multi-agent workflows that use tools and your data to get work done.',
    icon: 'bot',
    valueProp: 'AI agents that use your tools and your data to complete real work, reliably.',
    problems: [
      {
        title: 'Answers that ignore your own knowledge',
        description:
          'A generic chatbot does not know your products, policies or documents, so its answers miss the point.',
      },
      {
        title: 'Repetitive work across many tools',
        description:
          'People spend hours moving information between systems in steps an agent could handle.',
      },
      {
        title: 'Demos that do not hold up',
        description: 'A prototype impressed in a meeting but breaks on real inputs and edge cases.',
      },
    ],
    deliverables: [
      {
        title: 'Tool-using agents',
        description: 'Agents that call your APIs and services to complete multi-step tasks.',
        icon: 'bot',
      },
      {
        title: 'RAG systems',
        description: 'Retrieval over your documents and data so answers are grounded and cited.',
        icon: 'search',
      },
      {
        title: 'Vector search',
        description: 'Embedding pipelines and vector databases sized for your content.',
        icon: 'database',
      },
      {
        title: 'Multi-agent workflows',
        description: 'Specialised agents that hand work to each other with clear boundaries.',
        icon: 'network',
      },
      {
        title: 'Conversational interfaces',
        description: 'Chat and assistant UIs that show sources and hand off to people.',
        icon: 'messages',
      },
      {
        title: 'Guardrails',
        description: 'Limits on what an agent may do, with checks on inputs and outputs.',
        icon: 'shield',
      },
    ],
    techStack: [
      { name: 'OpenAI Agents SDK', icon: 'bot' },
      { name: 'LLM APIs', icon: 'brain' },
      { name: 'Vector databases', icon: 'database' },
      { name: 'RAG pipelines', icon: 'search' },
      { name: 'Python', icon: 'code' },
      { name: 'Node.js', icon: 'server' },
    ],
    process: [
      {
        title: 'Use-case mapping',
        description:
          'We pick tasks where an agent adds clear value and define what good looks like.',
      },
      {
        title: 'Data and tools',
        description:
          'We connect the knowledge sources and APIs the agent needs, with access limits.',
      },
      {
        title: 'Prototype and evaluate',
        description: 'A working agent is tested against real examples before it grows.',
      },
      {
        title: 'Harden and deploy',
        description: 'Guardrails, logging and fallbacks go in before real users do.',
      },
    ],
    faq: [
      {
        question: 'What is a RAG system?',
        answer:
          'Retrieval-augmented generation: the agent looks up relevant passages from your own content before answering, so responses are grounded in your data.',
      },
      {
        question: 'Do you only work with OpenAI?',
        answer:
          'We build primarily with the OpenAI Agents SDK and model APIs, and choose the model setup that fits the task.',
      },
      {
        question: 'How do you stop an agent from going off script?',
        answer:
          'Agents get a narrow set of tools, guardrails on inputs and outputs, and evaluation before release.',
      },
    ],
  },
  {
    slug: 'ai-solutions',
    title: 'Production AI Solutions',
    summary:
      'Taking AI from prototype to production with evaluation, guardrails, observability and cost control.',
    icon: 'rocket',
    valueProp:
      'Take an AI prototype to production with the evaluation, monitoring and cost control it needs.',
    problems: [
      {
        title: 'No way to measure quality',
        description:
          'Changes to prompts or models are shipped on gut feel, and regressions go unnoticed.',
      },
      {
        title: 'Costs that grow unpredictably',
        description: 'Token usage climbs with traffic and nobody can say where the spend goes.',
      },
      {
        title: 'Blind spots in production',
        description: 'When an answer is wrong, there is no trace of what the model saw or did.',
      },
      {
        title: 'Risky outputs',
        description: 'The system can be pushed into saying or doing things it should not.',
      },
    ],
    deliverables: [
      {
        title: 'Evaluation suites',
        description: 'Test sets and metrics that run on every change to prompts or models.',
        icon: 'chart',
      },
      {
        title: 'Guardrails',
        description: 'Input and output checks, including prompt-injection handling.',
        icon: 'shield',
      },
      {
        title: 'Observability',
        description: 'Tracing and logging for every model call, tool call and response.',
        icon: 'activity',
      },
      {
        title: 'Deployment',
        description: 'Reliable serving with retries, fallbacks and rate limits.',
        icon: 'rocket',
      },
      {
        title: 'Cost control',
        description: 'Usage tracking, caching and model choices tuned to your budget.',
        icon: 'gauge',
      },
      {
        title: 'Hardening reviews',
        description: 'A structured review of an existing AI feature before it scales.',
        icon: 'wrench',
      },
    ],
    techStack: [
      { name: 'Evaluation', icon: 'chart' },
      { name: 'Guardrails', icon: 'shield' },
      { name: 'Observability', icon: 'activity' },
      { name: 'OpenAI APIs', icon: 'brain' },
      { name: 'Python', icon: 'code' },
      { name: 'PostgreSQL', icon: 'database' },
    ],
    process: [
      {
        title: 'Audit',
        description: 'We review the current prototype, its data, prompts and failure cases.',
      },
      {
        title: 'Measure',
        description: 'An evaluation suite turns quality into numbers you can track.',
      },
      {
        title: 'Harden',
        description: 'Guardrails, tracing and cost controls are added where they matter most.',
      },
      {
        title: 'Operate',
        description: 'We deploy, watch real usage and keep improving against the metrics.',
      },
    ],
    faq: [
      {
        question: 'We already have a prototype. Can you take it over?',
        answer:
          'Yes. Most projects in this line start from an existing prototype; we audit it first and then plan the path to production.',
      },
      {
        question: 'What does evaluation involve?',
        answer:
          'We build a set of representative inputs with expected behaviour and score the system against it on every change.',
      },
      {
        question: 'Can you help reduce our AI costs?',
        answer:
          'We track where tokens are spent, then apply caching, prompt changes and model choices to bring usage down.',
      },
    ],
  },
] as const satisfies readonly Service[];

export type ServiceSlug = (typeof services)[number]['slug'];

export const serviceOptions = services.map(({ slug, title }) => ({ label: title, value: slug }));

export const getService = (slug: string): Service | undefined =>
  services.find((service) => service.slug === slug);

// Section labels for the §3.3 template.
export const serviceTemplate = {
  overview: {
    eyebrow: 'Services',
    title: 'What we build',
    description:
      'Three service lines that cover the path from a first web product to AI running in production.',
    linkLabel: 'Explore',
  },
  heroCta: { label: 'Start a project', href: '/contact' },
  problems: { eyebrow: 'Problems we solve', title: 'Where teams usually get stuck' },
  deliverables: { eyebrow: 'What we deliver', title: 'What you get' },
  stack: { eyebrow: 'Tech stack', title: 'Tools we use' },
  process: { eyebrow: 'Process', title: 'How this engagement runs' },
  related: {
    eyebrow: 'Related work',
    title: 'Projects in this area',
    empty: {
      title: 'Case studies for this service are coming',
      body: 'Ask us about relevant projects and we will walk you through them on a call.',
      action: { label: 'Talk to us', href: '/contact' },
    },
  },
  faq: { eyebrow: 'FAQ', title: 'Common questions' },
};
