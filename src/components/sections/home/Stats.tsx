import { home } from '@/content/home';
import type { HomeContent } from '@/types/payload-types';

interface StatsProps {
  stats: NonNullable<HomeContent['stats']>;
}

// §3.2 section 7. Values come only from the home-content global; nothing renders until an admin
// adds them (numbers are never invented). Counters animate from 0 in Phase 4 (C12).
export function Stats({ stats }: StatsProps) {
  if (stats.length === 0) return null;

  return (
    <section aria-label={home.stats.eyebrow} className="border-t border-border bg-surface/30">
      <dl className="container-page grid grid-cols-2 gap-x-6 gap-y-12 py-20 md:py-24 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.id ?? stat.label}>
            <dd className="font-heading text-5xl font-semibold tracking-tighter tabular-nums md:text-6xl">
              {stat.value}
              {stat.suffix && <span className="text-brand">{stat.suffix}</span>}
            </dd>
            <dt className="mt-3 text-sm text-fg-muted">{stat.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
