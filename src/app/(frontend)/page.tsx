import { site } from '@/content/site';

// Phase 1 placeholder hero; Phase 2 builds the §3.2 sections.
export default function HomePage() {
  return (
    <section className="container-page py-24 md:py-32">
      <h1 className="max-w-4xl font-heading text-display font-semibold tracking-tight text-balance">
        {site.tagline}
      </h1>
    </section>
  );
}
