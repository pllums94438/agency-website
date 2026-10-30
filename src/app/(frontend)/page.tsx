import { AiCapabilities } from '@/components/sections/home/AiCapabilities';
import { Hero } from '@/components/sections/home/Hero';
import { Process } from '@/components/sections/home/Process';
import { Services } from '@/components/sections/home/Services';
import { TrustStrip } from '@/components/sections/home/TrustStrip';
import { home } from '@/content/home';
import { site } from '@/content/site';
import { getHomeContent } from '@/lib/queries/globals';
import type { Media } from '@/types/payload-types';

export default async function HomePage() {
  const content = await getHomeContent();
  const logos = (content.trustLogos ?? [])
    .map(({ logo }) => logo)
    .filter((logo): logo is Media => typeof logo === 'object');

  return (
    <>
      <Hero
        headline={content.heroHeadline || site.tagline}
        subheadline={content.heroSubheadline || home.hero.subheadline}
      />
      <TrustStrip logos={logos} />
      <Services />
      <Process />
      <AiCapabilities />
    </>
  );
}
