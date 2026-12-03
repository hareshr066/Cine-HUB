import type { Metadata, Viewport } from 'next';
import { Cinzel, Noto_Sans_Tamil, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { CineHubProvider } from '@/components/providers/CineHubProvider';
import { AppShell } from '@/components/layout/AppShell';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-cinzel',
  display: 'swap',
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ['tamil', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-tamil',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cine Hub — Home of Tamil Cinema Fans',
  description:
    'Personal Tamil movie diary, daily Kollywood games, and Spoiler-Shielded FDFS live reactions.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Cine Hub',
  },
};

export const viewport: Viewport = {
  themeColor: '#08090d',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${jakarta.variable} ${cinzel.variable} ${notoTamil.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <CineHubProvider>
          <AppShell>{children}</AppShell>
        </CineHubProvider>
      </body>
    </html>
  );
}
