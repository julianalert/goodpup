import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'

// The dashboard has its own design system (see system.module.css): Geist for the
// interface and the figures, Geist Mono for codes and identifiers.
const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' })
const geistMono = Geist_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-geist-mono', display: 'swap' })

// Private area: never indexed. robots.ts disallows /system, and next.config.ts and
// proxy.ts send an X-Robots-Tag header for the whole area.
export const metadata: Metadata = {
  title: 'Système — PawCraft',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    noarchive: true,
    googleBot: { index: false, follow: false },
  },
}

export default function SystemLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${geist.variable} ${geistMono.variable}`}>{children}</div>
}
