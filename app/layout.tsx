import type { Metadata } from 'next'
import { Space_Grotesk } from 'next/font/google'
import localFont from 'next/font/local'
import './globals.css'

const space = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space',
  display: 'swap',
})

const bubble = localFont({
  src: './fonts/MotleyForces.ttf',
  variable: '--font-bubble',
  display: 'swap',
})

const kaito = localFont({
  src: './fonts/PolandCannedIntoKaito.ttf',
  variable: '--font-kaito',
  display: 'swap',
})

const sparky = localFont({
  src: './fonts/SparkyStones.ttf',
  variable: '--font-sparky',
  display: 'swap',
})

const rony = localFont({
  src: './fonts/RonysiswadiArchitect6.ttf',
  variable: '--font-rony',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'OddThree',
  description: 'Full-stack and mobile developers.',
  icons: {
    icon: '/brand-mark.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${space.variable} ${bubble.variable} ${kaito.variable} ${sparky.variable} ${rony.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  )
}