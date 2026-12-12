import type { Metadata } from 'next';
import { JetBrains_Mono } from 'next/font/google';
import '@dawod/thmanyah-font-web/index.css';
import './globals.css';

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'الحارة — El7ara Cafe | المندرة بحري، الإسكندرية',
  description:
    'مقهى الحارة (El7ara Cafe) في المندرة بحري، قسم ثان المنتزه، الإسكندرية — بيانات خرائط جوجل الحية، المعرض، والموقع.',
  openGraph: {
    title: 'الحارة — El7ara Cafe | المندرة بحري، الإسكندرية',
    description:
      'مقهى الحارة (El7ara Cafe) في المندرة بحري، الإسكندرية — المعرض، التقييمات، والموقع على خرائط جوجل.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'الحارة — El7ara Cafe | المندرة بحري، الإسكندرية',
    description:
      'مقهى الحارة (El7ara Cafe) في المندرة بحري، الإسكندرية.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${jetbrainsMono.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#14110E] text-[#F5EFE6] font-sans antialiased selection:bg-[#D49A56]/30 selection:text-[#FAF8F4]"
      >
        {children}
      </body>
    </html>
  );
}
