import './globals.css';
import { CartProvider } from '@/components/store/CartContext';
import CartDrawer from '@/components/store/CartDrawer';
import RouteProgress from '@/components/ui/RouteProgress';
import { getStoreSettings } from '@/lib/cache';
import { getSiteUrl, DEFAULT_BRAND_NAME, DEFAULT_LOGO_PATH } from '@/lib/seo';

export async function generateMetadata() {
  const siteUrl = getSiteUrl();
  let brandName = DEFAULT_BRAND_NAME;
  let logo = DEFAULT_LOGO_PATH;

  try {
    const settings = await getStoreSettings();
    if (settings?.businessName) brandName = settings.businessName;
    if (settings?.storeLogo) logo = settings.storeLogo;
  } catch {
    // Fallback to defaults during build or if DB is unavailable
  }

  const description = `${brandName} — Handpicked ethnic and contemporary clothing: Banarasi silk sarees, embroidered kurtis, festive panjabis, and tailored everyday essentials.`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${brandName} | Handpicked Ethnic & Contemporary Clothing`,
      template: `%s | ${brandName}`,
    },
    description,
    keywords: [
      brandName,
      'Adaa Boutique',
      'ethnic wear India',
      'Banarasi silk saree',
      'embroidered kurti',
      'festive panjabi',
      'boutique clothing online',
      'handcrafted Indian fashion',
    ],
    authors: [{ name: brandName }],
    creator: brandName,
    publisher: brandName,
    alternates: {
      canonical: '/',
    },
    icons: {
      icon: DEFAULT_LOGO_PATH,
      apple: DEFAULT_LOGO_PATH,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: siteUrl,
      siteName: brandName,
      title: `${brandName} | Handpicked Ethnic & Contemporary Clothing`,
      description,
      images: [
        {
          url: logo.startsWith('data:') ? DEFAULT_LOGO_PATH : logo,
          width: 800,
          height: 800,
          alt: brandName,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${brandName} | Handpicked Ethnic & Contemporary Clothing`,
      description,
      images: [logo.startsWith('data:') ? DEFAULT_LOGO_PATH : logo],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=Dancing+Script:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col bg-[#FCF9F7] text-[#22161A] selection:bg-[#B01453] selection:text-white">
        <CartProvider>
          <RouteProgress />
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
