import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { about } from '@/content/about';

export function Story() {
  const { eyebrow, title, paragraphs } = about.story;

  return (
    <section className="container-page grid gap-10 py-24 md:py-32 lg:grid-cols-12">
      <SectionHeading eyebrow={eyebrow} title={title} className="lg:col-span-5" />
      <div className="flex flex-col gap-6 text-lg text-pretty text-fg-muted lg:col-span-7">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
