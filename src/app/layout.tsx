import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { GeistMono } from 'geist/font/mono';
import './[locale]/globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Harentsoa RANDRIAMAHOLIMANANA — Full-Stack Developer',
  description:
    'Full-stack developer crafting scalable web apps, mobile experiences and refined interfaces. Portfolio of Harentsoa Randriamaholimanana.',
  keywords: [
    'Harentsoa',
    'Full-Stack Developer',
    'Next.js',
    'React',
    'NestJS',
    'Portfolio',
    'Madagascar',
  ],
  authors: [{ name: 'Harentsoa RANDRIAMAHOLIMANANA' }],
  openGraph: {
    title: 'Harentsoa RANDRIAMAHOLIMANANA — Full-Stack Developer',
    description:
      'Full-stack developer crafting scalable web apps, mobile experiences and refined interfaces.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f2ec' },
    { media: '(prefers-color-scheme: dark)', color: '#0d0f0e' },
  ],
  width: 'device-width',
  initialScale: 1,
};

const themeScript = `(function(){try{var s=localStorage.getItem('harentsoa-theme')||'system';var d=s==='dark'||(s==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;if(d)r.classList.add('dark');r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
