import type { Metadata } from 'next';

import { Story } from '@/components/sections/about/Story';
import { Team } from '@/components/sections/about/Team';
import { Values } from '@/components/sections/about/Values';
import { Process } from '@/components/sections/home/Process';
import { CtaBanner } from '@/components/sections/shared/CtaBanner';
import { PageHeader } from '@/components/sections/shared/PageHeader';
import { about } from '@/content/about';

const { eyebrow, title, description } = about.header;

export const metadata: Metadata = { title: eyebrow, description };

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
