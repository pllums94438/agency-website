import { EyeIcon } from 'lucide-react';

import { LivePreviewRefresh } from '@/components/preview/LivePreviewRefresh';
import { preview } from '@/content/pages';
import { siteUrl } from '@/lib/site-url';

interface PreviewBarProps {
  path: string;
}

// Shown on draft-mode renders only: tells the editor they are seeing a draft, offers an exit.
export function PreviewBar({ path }: PreviewBarProps) {
  const exitHref = `/api/exit-preview?${new URLSearchParams({ path })}`;

  return (
    <div
      role="status"
      className="sticky top-16 z-30 border-b border-brand/40 bg-brand/15 backdrop-blur-md"
    >
      <div className="container-page flex items-center justify-between gap-4 py-2 text-sm">
        <span className="inline-flex items-center gap-2 text-fg">
          <EyeIcon className="size-4 text-brand" aria-hidden="true" />
          {preview.label}
        </span>
        {/* Plain <a>: exiting must hit the route handler, not a client-side navigation. */}
        <a
          href={exitHref}
          className="shrink-0 font-medium whitespace-nowrap text-brand underline-offset-4 hover:underline"
        >
          {preview.exit}
        </a>
      </div>
      <LivePreviewRefresh serverURL={siteUrl} />
    </div>
  );
}
