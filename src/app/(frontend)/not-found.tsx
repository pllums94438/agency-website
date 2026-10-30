import Link from 'next/link';

// Handles notFound() inside (frontend). Unmatched URLs need global-not-found (see CLAUDE.md, R12).
export default function NotFound() {
  return (
    <section className="container-page py-24 md:py-32">
      <p className="text-sm text-fg-muted">404</p>
      {/* TODO(spec): copy needed */}
      <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight">Page not found</h1>
      <Link href="/" className="mt-6 inline-block text-brand underline-offset-4 hover:underline">
        Back to home
      </Link>
    </section>
  );
}
