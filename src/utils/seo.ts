export const DEFAULT_SITE_METADATA = {
  title: 'VietTrop – Taste Vietnam. Live Healthy. | Authentic Dried Fruit Snacks',
  description:
    'Authentic Vietnamese tropical dried fruit snacks for modern Australian lifestyles. Sourced from Vietnam, packaged for convenient everyday snacking.',
  ogType: 'website',
  ogTitle: 'VietTrop – Taste Vietnam. Live Healthy.',
  ogDescription:
    'Discover authentic Vietnamese dried mango, jackfruit, and banana snacks, crafted for Australian everyday moments. Dispatched from Adelaide.',
  twitterTitle: 'VietTrop – Taste Vietnam. Live Healthy.',
  twitterDescription:
    'Discover authentic Vietnamese dried mango, jackfruit, and banana snacks, crafted for Australian everyday moments.',
} as const;

interface PageMetadataOptions {
  title: string;
  description: string;
  ogType?: string;
  ogTitle?: string;
  ogDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
}

function setMetaContent(selector: string, content: string): void {
  if (typeof document === 'undefined') return;
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) {
    el.setAttribute('content', content);
  }
}

export function applyPageMetadata(options: PageMetadataOptions): void {
  if (typeof document === 'undefined') return;

  document.title = options.title;
  setMetaContent('meta[name="description"]', options.description);
  setMetaContent('meta[property="og:type"]', options.ogType || 'website');
  setMetaContent('meta[property="og:title"]', options.ogTitle || options.title);
  setMetaContent('meta[property="og:description"]', options.ogDescription || options.description);
  setMetaContent('meta[name="twitter:title"]', options.twitterTitle || options.title);
  setMetaContent('meta[name="twitter:description"]', options.twitterDescription || options.description);
}

export function restoreDefaultMetadata(): void {
  applyPageMetadata({
    title: DEFAULT_SITE_METADATA.title,
    description: DEFAULT_SITE_METADATA.description,
    ogType: DEFAULT_SITE_METADATA.ogType,
    ogTitle: DEFAULT_SITE_METADATA.ogTitle,
    ogDescription: DEFAULT_SITE_METADATA.ogDescription,
    twitterTitle: DEFAULT_SITE_METADATA.twitterTitle,
    twitterDescription: DEFAULT_SITE_METADATA.twitterDescription,
  });
}
