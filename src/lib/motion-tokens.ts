// §7 motion tokens, shared by GSAP and Motion.
export const duration = {
  fast: 0.2,
  base: 0.5,
  slow: 0.9,
} as const;

export const ease = {
  motion: [0.22, 1, 0.36, 1] as const,
  gsap: 'power3.out',
  gsapExpo: 'expo.out',
} as const;

export const stagger = 0.08;
