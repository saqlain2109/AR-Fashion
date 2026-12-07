export function getSiteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    'https://adaaboutique.in';
  return raw.replace(/\/+$/, '');
}

export const DEFAULT_BRAND_NAME = 'Adaa Boutique';
export const DEFAULT_LOGO_PATH = '/images/adaa-boutique-logo.jpg';
