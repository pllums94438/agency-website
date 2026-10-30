import type { IconKey } from '@/lib/icons';

// §3.2 section 4: Discover → Design → Build → Ship & Scale.
// TODO(spec): founder review (drafted from spec facts in Phase 2).

export interface ProcessStep {
  title: string;
  description: string;
  icon: IconKey;
}

export const process: ProcessStep[] = [
  {
    title: 'Discover',
    description:
      'We map the problem, the users and the constraints, and agree on what success looks like before any code is written.',
    icon: 'compass',
  },
  {
    title: 'Design',
    description:
      'Architecture, data model and interface decisions are made up front, so the build has a clear shape and fewer surprises.',
    icon: 'pen',
  },
  {
    title: 'Build',
    description:
      'Short iterations with working software at each step. You see progress in a real environment, not in status reports.',
    icon: 'code',
  },
  {
    title: 'Ship & Scale',
    description:
      'We deploy to production with monitoring in place, then measure, harden and extend as real usage comes in.',
    icon: 'rocket',
  },
];
