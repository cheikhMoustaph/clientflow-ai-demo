import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Arabic, Inter } from 'next/font/google';
import { ClientFlowProvider } from '@/lib/store';
import './globals.css';

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-arabic',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://clientflow-ai-demo.vercel.app'),
  title: 'ClientFlow AI — Enterprise Customer Operations & Intelligence',
  description:
    'منصة ذكية لإدارة طلبات العملاء والشكاوى وفرق الدعم واتفاقيات SLA وتحليل الأداء. بيئة عرض تفاعلية افتراضية لشركة Nova Telecom.',
  openGraph: {
    title: 'ClientFlow AI — Enterprise Customer Operations & Intelligence',
    description: 'كل طلب في مكانه، وكل عميل تحت المتابعة. Interactive enterprise support demo for Nova Telecom.',
    images: ['/branding/og-image.svg'],
  },
  icons: {
    icon: '/branding/favicon.svg',
    apple: '/branding/app-icon.svg',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0B1220',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${ibmArabic.variable} ${inter.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--cf-bg)] text-[var(--cf-text)] overflow-x-hidden">
        <ClientFlowProvider>{children}</ClientFlowProvider>
      </body>
    </html>
  );
}
