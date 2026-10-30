import { Story } from '@/components/sections/about/Story';
import { Team } from '@/components/sections/about/Team';
import { Values } from '@/components/sections/about/Values';
import { Process } from '@/components/sections/home/Process';
import { CtaBanner } from '@/components/sections/shared/CtaBanner';
import { PageHeader } from '@/components/sections/shared/PageHeader';
import { about } from '@/content/about';
import { buildMetadata } from '@/lib/seo';

const { eyebrow, title, description } = about.header;

export const generateMetadata = () =>
  buildMetadata({ title: eyebrow, description, path: '/about' });

// §3.1: about, team, values, process.
export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <Story />
      <Values />
      <Process />
      <Team />
      <CtaBanner />
    </>
  );
}
