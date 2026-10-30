import Image from 'next/image';

import { home } from '@/content/home';
import { mediaImage } from '@/lib/media';
import type { Media } from '@/types/payload-types';

interface TrustStripProps {
  logos: Media[];
}

// §3.2 section 2. Static row in Phase 2; the CSS marquee arrives in Phase 4.
// Falls back to the §1 tech stack while home-content has no logos.
export function TrustStrip({ logos }: TrustStripProps) {
  return (
    <section aria-label={home.trust.label} className="border-b border-border">
      <div className="container-page flex flex-col gap-6 py-10 md:flex-row md:items-center md:gap-12">
        <p className="shrink-0 font-mono text-xs tracking-[0.2em] text-fg-muted uppercase">
          {home.trust.label}
        </p>
        {logos.length > 0 ? (
          <ul className="flex flex-wrap items-center gap-x-10 gap-y-6">
            {logos.map((doc) => {
              const logo = mediaImage(doc);
              return logo ? (
                <li key={doc.id}>
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={logo.width}
                    height={logo.height}
                    className="h-8 w-auto opacity-70 grayscale"
                  />
                </li>
              ) : null;
            })}
          </ul>
        ) : (
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-3 font-heading text-base font-medium tracking-tight text-fg/70 md:text-lg">
            {home.trust.stack.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
