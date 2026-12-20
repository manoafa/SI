import type { Metadata, Viewport } from 'next'
import { Instrument_Serif, Manrope } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { en } from '@/context/translations/locales/en'
import { homeEn } from '@/context/translations/locales/home/en'

const display = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-display',
  adjustFontFallback: false,
  display: 'swap',
})
const body = Manrope({ subsets: ['latin'], variable: '--font-body', display: 'swap' })

const SITE = 'https://sinnov.info'
const TITLE = 'S.Innovation | Fast, animated websites for brands, schools and nonprofits'
const DESCRIPTION =
  'Fast, unforgettable websites for brands, schools and nonprofits. Found on Google, quoted by AI, built to turn visitors into clients. Free homepage preview in 3 to 5 days. Business training for teams.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    'website design, 3D website, animated website, fast website, SEO, AEO, GEO, school website, nonprofit website, brand website, corporate training, leadership training, team building',
  authors: [{ name: 'S.Innovation' }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: SITE,
    siteName: 'S.Innovation',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: '/work/iscam-home.jpg', width: 1280, height: 800 }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
  icons: {
    icon: [{ url: '/logo.png', sizes: 'any', type: 'image/png' }],
    apple: [{ url: '/logo.png', sizes: '180x180', type: 'image/png' }],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0E0C10',
}

// Structured data that Google and AI assistants read: who we are, what we offer, and the FAQ.
const faqIds = [1, 2, 3, 4, 5, 6]
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfessionalService',
      '@id': `${SITE}/#org`,
      name: 'S.Innovation',
      url: SITE,
      logo: `${SITE}/logo.png`,
      email: 'contact@sinnov.info',
      telephone: '+261320444374',
      foundingDate: '2019',
      description: DESCRIPTION,
      priceRange: 'From $1,496',
      knowsLanguage: ['en', 'fr', 'mg', 'ko'],
      areaServed: 'Worldwide',
      makesOffer: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Website design and development' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Free homepage preview' }, price: '0' },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Leadership, management and team-building training' } },
      ],
      review: [2, 3, 4].map((i) => ({
        '@type': 'Review',
        author: { '@type': 'Person', name: en[`testimonial.${i}.name`] },
        reviewBody: i === 3 ? homeEn['testimonial.3.content'] : en[`testimonial.${i}.content`],
      })),
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqIds.map((i) => ({
        '@type': 'Question',
        name: homeEn[`h.faq.${i}.q`],
        acceptedAnswer: { '@type': 'Answer', text: homeEn[`h.faq.${i}.a`] },
      })),
    },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        {/* Apply the saved or browser theme before paint (dark if none), so there is no flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('theme');var d=document.documentElement;if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';if(t==='light')d.classList.remove('dark');if(sessionStorage.getItem('intro'))d.classList.add('intro-seen')}catch(e){}",
          }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
