import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/providers';

export const metadata: Metadata = {
  title: 'DriveGuard AI Pro - Driver Monitoring System',
  description: 'Advanced driver monitoring and road safety intelligence platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-surface-darker text-gray-100">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
