import type { Metadata } from 'next';
import {
  Cormorant_Garamond,
  IBM_Plex_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';
import { LocaleProvider } from '@/components/providers/locale-provider';
import { AuthProvider } from '@/components/providers/auth-provider';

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
      lang="de"
      className={`${cormorant.variable} ${plusJakarta.variable} ${ibmMono.variable}`}
    >
      <body className="sykodoc-canvas text-[#1c2422] antialiased" suppressHydrationWarning>
        <LocaleProvider>
          <AuthProvider>{children}</AuthProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
