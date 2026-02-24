import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Layout/Navbar';

export const metadata: Metadata = {
  title: 'ExpenseTracker',
  description: 'Manage and analyze your expenses.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* #fff7f9 = blush muy claro, casi blanco con toque rosado */}
      <body style={{ background: '#fff7f9', minHeight: '100vh' }} suppressHydrationWarning>
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
