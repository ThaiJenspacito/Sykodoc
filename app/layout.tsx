import type { Metadata } from 'next';
import {
  Cormorant_Garamond,
  IBM_Plex_Mono,
  Noto_Sans_SC,
  Noto_Sans_Thai,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';
import { LocaleProvider } from '@/components/providers/locale-provider';
import { AuthProvider } from '@/components/providers/auth-provider';
import { ReadAloudBar } from '@/components/accessibility/read-aloud-bar';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-cormorant',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const ibmMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-ibm-mono',
  display: 'swap',
});

const notoThai = Noto_Sans_Thai({
  subsets: ['thai'],
  weight: ['400', '500', '600'],
  variable: '--font-noto-thai',
  display: 'swap',
});

const notoSc = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-noto-sc',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  title: 'Sykodoc — Charakteranalyse & Gespräch',
  description:
    'Ruhige, vertrauenswürdige Webanwendung für Charakteranalyse, Sykobot-Interview mit Spracheingabe und Echtzeit-Live-Talk.',
  openGraph: {
    title: 'Sykodoc — Charakteranalyse & Gespräch',
    description:
      'Ein Gespräch über deine Kindheit und Jugend — schriftlich mit Spracheingabe oder im ruhigen Echtzeit-Live-Talk.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sykodoc — Charakteranalyse & Gespräch',
    description:
      'Ein Gespräch über deine Kindheit und Jugend — schriftlich mit Spracheingabe oder im ruhigen Echtzeit-Live-Talk.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${plusJakarta.variable} ${ibmMono.variable} ${notoThai.variable} ${notoSc.variable}`}
    >
      <body className="sykodoc-canvas text-[#1c2422] antialiased" suppressHydrationWarning>
        <LocaleProvider>
          <AuthProvider>{children}</AuthProvider>
          <ReadAloudBar />
        </LocaleProvider>
      </body>
    </html>
  );
}
