import Image from 'next/image';

import { Marquee } from '@/components/motion/Marquee';
import { home } from '@/content/home';
import { mediaImage } from '@/lib/media';
import type { Media } from '@/types/payload-types';

interface TrustStripProps {
  logos: Media[];
}

// §3.2 section 2: CSS marquee (pauses on hover or via its toggle; static row under reduced motion).
// Falls back to the §1 tech stack while home-content has no logos.
export function TrustStrip({ logos }: TrustStripProps) {
  return (
    <section aria-label={home.trust.label} className="border-b border-border">
      <div className="container-page flex flex-col gap-6 py-10 md:flex-row md:items-center md:gap-12">
        <p className="shrink-0 font-mono text-xs tracking-[0.2em] text-fg-muted uppercase">
          {home.trust.label}
        </p>
        <Marquee labels={home.trust.marquee} className="flex-1">
          {logos.length > 0
            ? logos.map((doc) => {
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
              })
            : home.trust.stack.map((name) => (
                <li
                  key={name}
                  className="font-heading text-base font-medium tracking-tight whitespace-nowrap text-fg/70 md:text-lg"
                >
                  {name}
                </li>
              ))}
        </Marquee>
      </div>
    </section>
  );
}
