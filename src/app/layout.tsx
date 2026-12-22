import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VivahOps — Local Indian Wedding SaaS & Command Center',
  description:
    'Multi-family SaaS command center for local Indian weddings: guest lists & digital E-vites, trousseau shopping, ceremony duty roster, vendor budgets, and shagun tracking.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-[#FAF6F0] text-[#2D1E1E]">
        {children}
      </body>
    </html>
  );
}
