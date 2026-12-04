import {
  Caveat,
  Dancing_Script,
  Instrument_Serif,
  JetBrains_Mono,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from 'next/font/google'
import Script from 'next/script'
import '../styles/index.css'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-instrument',
  display: 'swap',
})

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-script',
  display: 'swap',
})

const dancingScript = Dancing_Script({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-calligraphy',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata = {
  title: 'Alice Exam Proctor — AI-Powered Online Proctoring',
  description:
    'Privacy-first AI exam proctoring crafted for schools, universities, students, and educators.',
  icons: {
    icon: '/favicon.svg',
  },
  verification: {
    google: 'kd3MCuYVvSnXWYFHaOMR_REsAp4lIANJ-TItLXd7Ot8',
  },
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${playfair.variable} ${instrumentSerif.variable} ${caveat.variable} ${dancingScript.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta name="google-adsense-account" content="ca-pub-3452399211979173" />
      </head>
      <body className="antialiased">
        {children}
        <Script
          src="https://cdn.jsdelivr.net/npm/@vladmandic/face-api/dist/face-api.min.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  )
}
