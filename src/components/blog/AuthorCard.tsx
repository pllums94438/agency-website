import { ArrowUpRightIcon } from 'lucide-react';
import Image from 'next/image';

import { blogPost } from '@/content/pages';
import { socialLabels } from '@/content/site';
import { mediaImage } from '@/lib/media';
import type { Author } from '@/types/payload-types';

interface AuthorCardProps {
  author: Author;
}

export function AuthorCard({ author }: AuthorCardProps) {
  const avatar = mediaImage(author.avatar, 'thumbnail');

  return (
    <aside className="flex flex-col gap-5 rounded-2xl border border-border bg-surface/40 p-6 sm:flex-row sm:items-start md:p-8">
      {avatar && (
        <Image
          src={avatar.src}
          alt={avatar.alt}
          width={64}
          height={64}
          className="size-16 shrink-0 rounded-full object-cover"
        />
      )}
      <div>
        <p className="font-mono text-xs tracking-[0.2em] text-fg-muted uppercase">
          {blogPost.authorLabel}
        </p>
        <p className="mt-2 font-heading text-xl font-semibold tracking-tight">{author.name}</p>
        {author.role && <p className="text-sm text-brand">{author.role}</p>}
        {author.bio && <p className="mt-3 text-pretty text-fg-muted">{author.bio}</p>}
        {author.socials && author.socials.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {author.socials.map((social) => (
              <li key={social.url}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-fg-muted transition-colors hover:text-fg"
                >
                  {socialLabels[social.platform]}
                  <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
