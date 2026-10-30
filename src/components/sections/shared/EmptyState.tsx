import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import type { NavLink } from '@/content/site';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: NavLink;
}

// Typed empty state for CMS-backed lists (A16). Real data arrives in Phase 3.
export function EmptyState({ icon: Icon, title, body, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-border bg-surface/30 p-8 md:flex-row md:items-center md:justify-between md:p-10">
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-brand">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-heading text-xl font-semibold tracking-tight">{title}</h3>
          <p className="mt-2 max-w-xl text-pretty text-fg-muted">{body}</p>
        </div>
      </div>
      {action && (
        <Button asChild variant="outline" size="cta" className="shrink-0">
          <Link href={action.href}>{action.label}</Link>
        </Button>
      )}
    </div>
  );
}
