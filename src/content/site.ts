// Build-time brand defaults (§5.9). `site-settings` values override these at runtime.
// Never hardcode brand values elsewhere.

import { services } from './services';

export interface NavLink {
  label: string;
  href: string;
}

export interface NavColumn {
  title: string;
  links: NavLink[];
}

export interface SocialLink {
  platform: 'facebook' | 'github' | 'linkedin' | 'x' | 'website';
  url: string;
}

export const socialLabels: Record<SocialLink['platform'], string> = {
  facebook: 'Facebook',
  github: 'GitHub',
  linkedin: 'LinkedIn',
  x: 'X',
  website: 'Website',
};

export const site = {
  name: 'pllums',
  tagline: 'We build full-stack products and production-ready AI agents.',
  // Public display email (`site-settings.contactEmail` overrides at runtime).
  email: 'info@pllums.com',
  // Fallback social links (`site-settings.socials` overrides when non-empty).
  socials: [
    { platform: 'facebook', url: 'https://www.facebook.com/share/1A9LyFwEsm/' },
    { platform: 'linkedin', url: 'https://www.linkedin.com/company/145562090' },
  ] as SocialLink[],
  // TODO(spec): Cal.com booking link not provided yet.
  bookingUrl: '',
  // Fallbacks for the `navigation` global.
  headerLinks: [
    { label: 'Services', href: '/services' },
    { label: 'Work', href: '/work' },
    { label: 'Blog', href: '/blog' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ] as NavLink[],
  footerColumns: [
    {
      title: 'Services',
      links: services.map(({ slug, title }) => ({ label: title, href: `/services/${slug}` })),
    },
    {
      title: 'Company',
      links: [
        { label: 'Work', href: '/work' },
        { label: 'About', href: '/about' },
        { label: 'Blog', href: '/blog' },
        { label: 'Contact', href: '/contact' },
      ],
    },
    {
      title: 'Legal',
      links: [{ label: 'Privacy', href: '/privacy' }],
    },
  ] as NavColumn[],
  cta: { label: 'Start a project', href: '/contact' },
  // TODO(spec): founder review
  notFound: {
    eyebrow: 'Error 404',
    title: 'This page took a different route.',
    body: 'The link may be broken, or the page may have moved. Head back home or tell us what you were looking for.',
    primary: { label: 'Back to home', href: '/' },
    secondary: { label: 'Contact us', href: '/contact' },
  },
};
