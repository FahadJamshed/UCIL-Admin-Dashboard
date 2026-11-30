import './globals.css';
import type { Metadata } from 'next';
import { PortalProvider } from '@/components/portal-provider';

export const metadata: Metadata = { title: 'UCIL Ustaad | Admin Portal', description: 'Operations panel for the UCIL Ustaad mobile app' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning><PortalProvider>{children}</PortalProvider></body>
    </html>
  );
}
