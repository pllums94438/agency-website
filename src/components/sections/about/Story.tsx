import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { about } from '@/content/about';

export function Story() {
  const { eyebrow, title, paragraphs } = about.story;

  return (
    <section className="container-page grid gap-10 py-24 md:py-32 lg:grid-cols-12">
      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        // Top-aligned and sticky beside the long paragraph column (SectionHeading aligns to the end).
        className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start"
      />
      <div className="flex flex-col gap-6 text-lg text-pretty text-fg-muted lg:col-span-7">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
