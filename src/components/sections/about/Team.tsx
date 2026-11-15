import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { about } from '@/content/about';

// Hidden until team members exist in src/content/about.ts (an empty state read as unfinished).
// Cards reuse the Values card styling.
export function Team() {
  const { eyebrow, title, members } = about.team;
  if (members.length === 0) return null;

  return (
    <section className="container-page py-24 md:py-32">
      <SectionHeading eyebrow={eyebrow} title={title} />
      <ul className="mt-14 grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
        {members.map((member) => (
          <li key={member.name} className="rounded-2xl border border-border bg-bg p-7 md:p-8">
            <h3 className="font-heading text-2xl font-semibold tracking-tight">{member.name}</h3>
            <p className="mt-1 font-mono text-xs tracking-[0.15em] text-brand uppercase">
              {member.role}
            </p>
            {member.bio && <p className="mt-4 text-pretty text-fg-muted">{member.bio}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
