import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';

import { HideOnRoutes } from '@/components/hide-on-routes';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
});

// Pages whose Figma frame has no site header or footer.
const AUTH_ONLY_ROUTES = ['/register'];

export const metadata: Metadata = {
  title: {
    default: 'E-Pharmacy — medicine delivered',
    template: '%s | E-Pharmacy',
  },
  description:
    'Find medicines, trusted pharmacies and place your order online.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <HideOnRoutes paths={AUTH_ONLY_ROUTES}>
          <SiteHeader />
        </HideOnRoutes>
        {children}
        <HideOnRoutes paths={AUTH_ONLY_ROUTES}>
          <SiteFooter />
        </HideOnRoutes>
      </body>
    </html>
  );
}
