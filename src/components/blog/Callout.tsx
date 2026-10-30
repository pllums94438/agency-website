import { InfoIcon, LightbulbIcon, TriangleAlertIcon } from 'lucide-react';

import { blogPost } from '@/content/pages';
import { cn } from '@/lib/utils';

interface CalloutProps {
  variant: 'info' | 'warning' | 'tip';
  content: string;
}

const icons = { info: InfoIcon, warning: TriangleAlertIcon, tip: LightbulbIcon };

// Posts `callout` block (§5.5). The variant shows as a token-coloured stripe and icon.
export function Callout({ variant, content }: CalloutProps) {
  const Icon = icons[variant] ?? InfoIcon;

  return (
    <aside
      className={cn(
        'my-8 flex gap-4 rounded-xl border border-l-4 border-border bg-surface p-5',
        variant === 'warning' && 'border-l-destructive',
        variant === 'tip' && 'border-l-accent-2',
        variant === 'info' && 'border-l-brand',
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          'mt-0.5 size-5 shrink-0',
          variant === 'warning'
            ? 'text-destructive'
            : variant === 'tip'
              ? 'text-accent-2'
              : 'text-brand',
        )}
      />
      <div>
        <p className="font-medium text-fg">{blogPost.callout[variant]}</p>
        <p className="mt-1 text-pretty text-fg-muted">{content}</p>
      </div>
    </aside>
  );
}
