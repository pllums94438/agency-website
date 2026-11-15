import type { IconKey } from '@/lib/icons';

// /about (§3.1: about, team, values, process).
// No dates, people, headcount, clients or outcome claims: the copy describes how we work.

export interface TeamMember {
  name: string;
  role: string;
  bio?: string;
}

export const about = {
  header: {
    eyebrow: 'About',
    title: 'We build web products and AI systems that hold up in production',
    description:
      'A software agency for full-stack products and AI agents. We take systems from first prototype to a monitored production deployment, and design them for real data and real users from the start.',
  },
  story: {
    eyebrow: 'What we do',
    title: 'Product engineering and AI engineering, built as one system',
    paragraphs: [
      'We work in three areas that increasingly belong together. We build full-stack web products. We build autonomous AI agents. And we take AI systems from a promising prototype to something a business can run, monitor and afford.',
      'On the product side, we build web applications end to end: interfaces in React and Next.js, APIs and services in Node.js or Python with FastAPI, and data in PostgreSQL or MongoDB. We treat performance, accessibility and security as requirements, not polish. We leave behind code, tests and documentation that your team can own.',
      'On the AI side, we build LLM agents that use tools and act on real systems. We build retrieval-augmented generation over your own documents, backed by vector search and hybrid retrieval. We use the OpenAI Agents SDK and comparable frameworks where they fit. We use multi-agent designs only where isolation earns the extra complexity, not because they make a good diagram.',
      'The third area is the one most teams find hardest: production. A demo shows that something can work. Production has to work on messy inputs, under load, within a budget, and in a way you can explain when it goes wrong. That means evaluation, guardrails, observability, deployment and cost control. We build all of it as part of the system, not as a phase after launch.',
      'What sets our work apart is method, not magic. We design agents as workflows with explicit states, idempotent tools and approval gates for anything irreversible, rather than open-ended loops. We treat retrieval as a data pipeline and measure it separately from the model. We write the evaluation suite before we tune prompts, and run the same checks as guardrails in production. And we measure cost per successful task, not per token. None of it is exotic. It is the engineering that separates a system that survives real users from one that only survives a demo.',
      'We are a good fit for teams that need both halves done well: a product that is fast, accessible and maintainable, and AI features that behave predictably once real people use them. That might mean adding an agent or RAG to a product you already run. It might mean building a new product with AI at its core. Or it might mean taking a prototype that works on stage and making it dependable enough to put in front of customers.',
      'We are less of a fit if the goal is a one-off demo with no plan to run it, or if the AI is there to be mentioned rather than relied on. We would rather tell you that early than build the wrong thing.',
    ],
  },
  values: {
    eyebrow: 'How we work',
    title: 'The engineering habits behind every build',
    items: [
      {
        title: 'Agents are systems, not demos',
        description:
          'We design agents as workflows with explicit states, persisted progress, idempotent tools and human approval where it matters. A crash costs a step, not the whole task, and every decision can be explained afterwards.',
        icon: 'workflow',
      },
      {
        title: 'Evaluation before shipping',
        description:
          'Behaviour that matters is written down as tests: deterministic checks first, calibrated model-graded checks second. Every change runs against them in CI, and new failures from production become new test cases.',
        icon: 'chart',
      },
      {
        title: 'Guardrails in code, not in the prompt',
        description:
          'Schemas, policy limits, permission checks and output filters are enforced by the system around the model. We treat tool output and retrieved text as untrusted data.',
        icon: 'shield',
      },
      {
        title: 'Observable from day one',
        description:
          'We trace every model call, tool call and decision with the prompt and model version that produced it. That makes debugging, auditing and rolling back a change evidence-based rather than guesswork.',
        icon: 'activity',
      },
      {
        title: 'Cost and latency are requirements',
        description:
          'We lay out prompts for caching, keep context lean, route work to the right model, batch what can wait, and track cost per successful task from the first deploy.',
        icon: 'gauge',
      },
      {
        title: 'We own the whole path',
        description:
          'One team carries the work from the first prototype through deployment and monitoring, then hands over clear code, tests and runbooks so your team can run it without us.',
        icon: 'rocket',
      },
    ] satisfies { title: string; description: string; icon: IconKey }[],
  },
  team: {
    eyebrow: 'Team',
    title: 'The people behind the work',
    // The Team section renders only when this list has people in it.
    // TODO(spec): team members not provided yet.
    members: [] as TeamMember[],
  },
};
