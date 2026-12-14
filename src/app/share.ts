import { profile } from '@/content/profile';

/** The live site. Link previews need absolute URLs, so metadataBase uses it. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dmitrykandratsenka.github.io';

/**
 * The link-preview card in public/ (render it with `npm run og:image`, which
 * names it by content hash and updates `url` here).
 * A page that sets its own `openGraph` replaces the root one whole, images
 * included, so such a page spreads this back in.
 */
export const shareImage = {
  url: '/og-c910709f.png',
  width: 1200,
  height: 627,
  alt: `${profile.name}, Principal Product Engineer. I design AI agent systems that build and ship production software. Frontend, full-stack, architecture, AI-assisted development. 12+ years experience, ex-Microsoft, ex-Reddit.`,
  type: 'image/png',
};
