import { PageHeader } from '@/components/sections/shared/PageHeader';
import { privacy } from '@/content/privacy';
import { buildMetadata } from '@/lib/seo';

export const generateMetadata = () => buildMetadata({ title: privacy.title, path: '/privacy' });

export default function PrivacyPage() {
  return (
    <>
      <PageHeader eyebrow={privacy.eyebrow} title={privacy.title} description={privacy.updated} />
      <section className="container-page py-16 md:py-24">
        <div className="max-w-3xl">
          {privacy.sections.map((section) => (
            <div
              key={section.heading}
              className="border-b border-border py-10 first:pt-0 last:border-b-0"
            >
              <h2 className="font-heading text-2xl font-semibold tracking-tight">
                {section.heading}
              </h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="mt-4 text-pretty text-fg-muted">
                  {paragraph}
                </p>
              ))}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
