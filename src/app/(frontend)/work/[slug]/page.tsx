import { ArrowLeftIcon, ArrowUpRightIcon } from 'lucide-react';
import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { RichText } from '@/components/blog/RichText';
import { PreviewBar } from '@/components/preview/PreviewBar';
import { JsonLd } from '@/components/seo/JsonLd';
import { CtaBanner } from '@/components/sections/shared/CtaBanner';
import { Button } from '@/components/ui/button';
import { caseStudyPage } from '@/content/pages';
import { services } from '@/content/services';
import { mediaImage } from '@/lib/media';
import { getAllPublishedCaseStudies, getCaseStudyBySlug } from '@/lib/queries/caseStudies';
import { cn } from '@/lib/utils';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

// Static like posts (§9): new slugs render on demand, hooks revalidate, draft mode bypasses cache.
export async function generateStaticParams() {
  const caseStudies = await getAllPublishedCaseStudies();
  return caseStudies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const caseStudy = await getCaseStudyBySlug((await params).slug);
  if (!caseStudy) return {};
  return buildMetadata({
    title: caseStudy.seo?.metaTitle || caseStudy.title,
    description: caseStudy.seo?.metaDescription || caseStudy.summary,
    path: `/work/${caseStudy.slug}`,
    image: caseStudy.seo?.ogImage || caseStudy.coverImage,
  });
}

const RESULT_COLUMNS: Record<number, string> = {
  1: '',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
};

const sectionTitle = 'font-heading text-2xl font-semibold tracking-tight md:text-3xl';
const eyebrow = 'font-mono text-xs tracking-[0.2em] text-fg-muted uppercase';

// §5.6 case study detail (layout built from the collection fields; TODO(spec): design review).
export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const { isEnabled: isDraft } = await draftMode();
  const caseStudy = await getCaseStudyBySlug(slug, isDraft);
  if (!caseStudy) notFound();

  const cover = mediaImage(caseStudy.coverImage, 'hero');
  const linkedServices = services.filter((s) => caseStudy.service?.includes(s.slug));
  const gallery = (caseStudy.gallery ?? [])
    .map(({ image }) => mediaImage(image, 'card'))
    .filter((image) => image !== null);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Work', path: '/work' },
          { name: caseStudy.title, path: `/work/${caseStudy.slug}` },
        ])}
      />
      {isDraft && <PreviewBar path={`/work/${slug}`} />}
      <article>
        <header className="container-page pt-12 md:pt-20">
          <Link
            href={caseStudyPage.back.href}
            className="inline-flex items-center gap-1.5 text-sm text-fg-muted transition-colors hover:text-fg"
          >
            <ArrowLeftIcon className="size-4" aria-hidden="true" />
            {caseStudyPage.back.label}
          </Link>
          <div className="mt-10 max-w-4xl">
            {caseStudy.client && (
              <p className="font-mono text-xs tracking-[0.2em] text-brand uppercase">
                {caseStudy.client}
              </p>
            )}
            <h1 className="mt-4 font-heading text-4xl font-semibold tracking-tight text-balance md:text-6xl">
              {caseStudy.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-pretty text-fg-muted md:text-xl">
              {caseStudy.summary}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {linkedServices.map((service) => (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className="rounded-full border border-border px-3 py-1 text-sm text-fg-muted transition-colors hover:border-brand/50 hover:text-fg"
                >
                  {service.title}
                </Link>
              ))}
              {caseStudy.liveUrl && (
                <Button asChild size="cta" variant="outline">
                  <a href={caseStudy.liveUrl} target="_blank" rel="noopener noreferrer">
                    {caseStudyPage.live}
                    <ArrowUpRightIcon aria-hidden="true" />
                  </a>
                </Button>
              )}
            </div>
          </div>
        </header>

        {cover && (
          <div className="container-page mt-12">
            <Image
              src={cover.src}
              alt={cover.alt}
              width={cover.width}
              height={cover.height}
              sizes="(min-width: 1280px) 1216px, 100vw"
              loading="eager"
              fetchPriority="high"
              className="aspect-[16/9] w-full rounded-2xl border border-border object-cover"
            />
          </div>
        )}

        {caseStudy.results && caseStudy.results.length > 0 && (
          <section aria-labelledby="results" className="container-page mt-16 md:mt-24">
            <h2 id="results" className={eyebrow}>
              {caseStudyPage.results}
            </h2>
            <dl
              className={cn(
                'mt-6 grid gap-px overflow-hidden rounded-2xl border border-border bg-border',
                // Column count follows the number of results (max 4): never an empty cell.
                RESULT_COLUMNS[Math.min(caseStudy.results.length, 4)],
              )}
            >
              {caseStudy.results.map((result) => (
                <div key={result.id ?? result.metric} className="bg-bg p-6">
                  <dd className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
                    {result.value}
                  </dd>
                  <dt className="mt-2 text-sm text-fg-muted">{result.metric}</dt>
                </div>
              ))}
            </dl>
          </section>
        )}

        <div className="container-page mt-16 grid gap-16 md:mt-24 lg:grid-cols-2 lg:gap-12">
          {caseStudy.challenge && (
            <section>
              <h2 className={sectionTitle}>{caseStudyPage.challenge}</h2>
              <RichText data={caseStudy.challenge} variant="compact" className="mt-6" />
            </section>
          )}
          {caseStudy.solution && (
            <section>
              <h2 className={sectionTitle}>{caseStudyPage.solution}</h2>
              <RichText data={caseStudy.solution} variant="compact" className="mt-6" />
            </section>
          )}
        </div>

        {caseStudy.techStack && caseStudy.techStack.length > 0 && (
          <section className="container-page mt-16 md:mt-24">
            <h2 className={eyebrow}>{caseStudyPage.stack}</h2>
            <ul className="mt-6 flex flex-wrap gap-2">
              {caseStudy.techStack.map((tech) => (
                <li
                  key={tech.id ?? tech.name}
                  className="rounded-lg border border-border bg-surface/40 px-3 py-1.5 text-sm"
                >
                  {tech.name}
                </li>
              ))}
            </ul>
          </section>
        )}

        {gallery.length > 0 && (
          <section className="container-page mt-16 md:mt-24">
            <h2 className={eyebrow}>{caseStudyPage.gallery}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((image, index) => (
                <li key={`${image.src}-${index}`}>
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[16/10] w-full rounded-xl border border-border object-cover"
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
      <CtaBanner />
    </>
  );
}
