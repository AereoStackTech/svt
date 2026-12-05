import type { Metadata } from 'next';
import { Cairo, IBM_Plex_Sans_Arabic, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'منصة علوم الحياة والأرض — SVT Maroc BIOF',
  description:
    'منصة تعليمية تفاعلية ثنائية اللغة لمادة علوم الحياة والأرض (SVT & PC) للتعليم الثانوي التأهيلي بالمغرب: الجذع المشترك، الأولى باكالوريا، والثانية باكالوريا.',
  openGraph: {
    title: 'منصة علوم الحياة والأرض — SVT Maroc BIOF',
    description:
      'دروس مشروحة بالعربية ومصطلحات فرنسية BIOF، فيديوهات تعليمية، تمارين وحلول، ومساعد ذكي لمسلكي SVT وPC.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'منصة علوم الحياة والأرض — SVT Maroc BIOF',
    description:
      'دروس مشروحة بالعربية ومصطلحات فرنسية BIOF، فيديوهات تعليمية، تمارين وحلول، ومساعد ذكي لمسلكي SVT وPC.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${ibmPlexArabic.variable} ${ibmPlexMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="font-sans bg-[#F7F9F8] text-slate-900 antialiased selection:bg-emerald-700 selection:text-white"
      >
        {children}
      </body>
    </html>
  );
}
