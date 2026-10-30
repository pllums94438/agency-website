// Build-time brand defaults (§5.9). `site-settings` values override these at runtime.
// The agency name is TBD: never hardcode brand values elsewhere.

export interface NavLink {
  label: string;
  href: string;
}

export interface SocialLink {
  platform: 'github' | 'linkedin' | 'x' | 'website';
  url: string;
}

export const site = {
  name: 'TBD',
  tagline: 'We build full-stack products and production-ready AI agents.',
  // TODO(spec): contact email not provided yet (§12: no env var; site-settings overrides).
  email: '',
  // TODO(spec): socials not provided yet.
  socials: [] as SocialLink[],
  // Fallbacks for the `navigation` global.
  headerLinks: [
    { label: 'Services', href: '/services' },
    { label: 'Work', href: '/work' },
    { label: 'Blog', href: '/blog' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ] as NavLink[],
  footerLinks: [
    { label: 'Services', href: '/services' },
    { label: 'Work', href: '/work' },
    { label: 'Blog', href: '/blog' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Privacy', href: '/privacy' },
  ] as NavLink[],
  // TODO(spec): founder review
  notFound: {
    eyebrow: 'Error 404',
    title: 'This page took a different route.',
    body: 'The link may be broken, or the page may have moved. Head back home or tell us what you were looking for.',
    primary: { label: 'Back to home', href: '/' },
    secondary: { label: 'Contact us', href: '/contact' },
  },
};
