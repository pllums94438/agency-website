import { ArrowUpRightIcon } from 'lucide-react';

import { ContactForm } from '@/components/forms/ContactForm';
import { PageHeader } from '@/components/sections/shared/PageHeader';
import { contact } from '@/content/contact';
import { getSiteConfig } from '@/lib/queries/globals';
import { buildMetadata } from '@/lib/seo';

const { eyebrow, title, description } = contact.header;

export const generateMetadata = () =>
  buildMetadata({ title: eyebrow, description, path: '/contact' });

// §3.1: contact form (§8) + booking link.
export default async function ContactPage() {
  const { email, bookingUrl } = await getSiteConfig();
  const { aside } = contact;

  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <section className="container-page grid gap-12 py-16 md:py-24 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
        <aside className="flex flex-col gap-6 lg:col-span-5">
          {bookingUrl && (
            <a
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-border bg-surface/40 p-7 transition-colors hover:border-brand/50"
            >
              <span className="flex items-center justify-between font-heading text-xl font-semibold tracking-tight">
                {aside.bookingLabel}
                <ArrowUpRightIcon className="size-5 text-brand" aria-hidden="true" />
              </span>
              <span className="mt-2 block text-fg-muted">{aside.bookingBody}</span>
            </a>
          )}
          {email && (
            <div className="rounded-2xl border border-border bg-surface/40 p-7">
              <p className="font-mono text-xs tracking-[0.2em] text-fg-muted uppercase">
                {aside.emailLabel}
              </p>
              <a
                href={`mailto:${email}`}
                className="mt-3 block font-heading text-xl font-semibold tracking-tight break-all transition-colors hover:text-brand"
              >
                {email}
              </a>
            </div>
          )}
          <div className="rounded-2xl border border-border p-7">
            <h2 className="font-heading text-xl font-semibold tracking-tight">{aside.nextTitle}</h2>
            <ol className="mt-5 flex flex-col gap-4">
              {aside.next.map((step, index) => (
                <li key={step} className="flex gap-4 text-fg-muted">
                  <span className="font-mono text-sm text-brand">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </section>
    </>
  );
}
