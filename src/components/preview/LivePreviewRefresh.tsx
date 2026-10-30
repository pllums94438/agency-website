'use client';

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react';
import { useRouter } from 'next/navigation';

interface LivePreviewRefreshProps {
  serverURL: string;
}

// Rendered only in draft mode: when the editor saves in the admin's live-preview pane, this
// re-renders the Server Component page with the new draft. No client-side content fetching (§9).
export function LivePreviewRefresh({ serverURL }: LivePreviewRefreshProps) {
  const router = useRouter();
  return <RefreshRouteOnSave serverURL={serverURL} refresh={() => router.refresh()} />;
}
