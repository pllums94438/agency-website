import { AiCapabilities } from '@/components/sections/home/AiCapabilities';
import { FeaturedWork } from '@/components/sections/home/FeaturedWork';
import { Hero } from '@/components/sections/home/Hero';
import { LatestPosts } from '@/components/sections/home/LatestPosts';
import { Process } from '@/components/sections/home/Process';
import { Services } from '@/components/sections/home/Services';
import { Stats } from '@/components/sections/home/Stats';
import { TrustStrip } from '@/components/sections/home/TrustStrip';
import { CtaBanner } from '@/components/sections/shared/CtaBanner';
import { home } from '@/content/home';
import { site } from '@/content/site';
import { getFeaturedCaseStudies } from '@/lib/queries/caseStudies';
import { getHomeContent } from '@/lib/queries/globals';
import { getLatestPosts } from '@/lib/queries/posts';
import { buildMetadata } from '@/lib/seo';
import type { Media } from '@/types/payload-types';

// Home: no page title, so the layout default (site name) applies (§9).
export const generateMetadata = () => buildMetadata({ path: '/' });

// §3.2 sections 1–9; the footer (10) comes from the layout.
export default async function HomePage() {
  const [content, caseStudies, posts] = await Promise.all([
    getHomeContent(),
    getFeaturedCaseStudies(3),
    getLatestPosts(3),
  ]);
  const logos = (content?.trustLogos ?? [])
    .map(({ logo }) => logo)
    .filter((logo): logo is Media => typeof logo === 'object');

  return (
    <>
      <Hero
        headline={content?.heroHeadline || site.tagline}
        subheadline={content?.heroSubheadline || home.hero.subheadline}
      />
      <TrustStrip logos={logos} />
      <Services />
      <Process />
      <AiCapabilities />
      <FeaturedWork caseStudies={caseStudies} />
      <Stats stats={content?.stats ?? []} />
      <LatestPosts posts={posts} />
      <CtaBanner />
    </>
  );
}
