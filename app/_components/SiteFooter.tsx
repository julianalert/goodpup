import Link from 'next/link'
import Image from 'next/image'
import { FaInstagram } from 'react-icons/fa'
import {
  PiEnvelopeSimpleFill,
  PiHandHeartFill,
  PiLockSimpleFill,
  PiReceiptFill,
} from 'react-icons/pi'
import { SITE_EMAIL } from '@/lib/site'
import s from './SiteFooter.module.css'

export const INSTAGRAM_URL = 'https://www.instagram.com/trypawcraft/'

const DEFAULT_DISCLAIMER =
  'PawCraft plans give general training guidance. They do not replace a vet or a certified behaviorist: for medical or severe behavior problems, see a professional.'

// Each promise is true of the product today: Stripe hosts the checkout, the plan
// is one payment, the plan prompts forbid punishment and aversive tools, and the
// support inbox is answered by Julian. Keep it that way before adding one.
const PROMISES = [
  {
    Icon: PiLockSimpleFill,
    title: 'Secure payment with Stripe',
    body: 'You pay on Stripe’s checkout page. We never see your card number.',
  },
  {
    Icon: PiReceiptFill,
    title: 'One payment, no subscription',
    body: 'You pay once and the plan is yours. Nothing renews.',
  },
  {
    Icon: PiHandHeartFill,
    title: 'Reward-based training only',
    body: 'No punishment, no shock, prong or choke collars. Ever.',
  },
  {
    Icon: PiEnvelopeSimpleFill,
    title: 'A real person answers',
    body: 'Write to us and Julian, the founder, replies. No bots.',
  },
]

const COLUMNS = [
  {
    heading: 'Training plans',
    links: [
      { href: '/start', label: 'Get my dog’s plan' },
      { href: '/start/leash-pulling', label: 'Leash pulling plan' },
      { href: '/start/puppy-training', label: 'Puppy training plan' },
      { href: '/#inside', label: 'What’s inside a plan' },
    ],
  },
  {
    heading: 'Free resources',
    links: [
      { href: '/blog', label: 'Dog training blog' },
      { href: '/dogs', label: 'Breed training guides' },
      { href: '/tools', label: 'All free dog tools' },
      { href: '/dog-food-calculator', label: 'Dog food calculator' },
      { href: '/dog-size-calculator', label: 'Puppy size calculator' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { href: '/about', label: 'About PawCraft' },
      { href: `mailto:${SITE_EMAIL}`, label: 'Contact us' },
      { href: '/affiliates', label: 'Affiliate program' },
    ],
  },
]

type Props = {
  /** The legal line at the bottom, when a page needs its own (a calculator, the affiliate page). */
  disclaimer?: string
}

export default function SiteFooter({ disclaimer = DEFAULT_DISCLAIMER }: Props) {
  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <ul className={s.promises} aria-label="Why owners trust PawCraft">
          {PROMISES.map(({ Icon, title, body }) => (
            <li key={title} className={s.promise}>
              <span className={s.promiseIcon} aria-hidden="true"><Icon /></span>
              <div className={s.promiseText}>
                <strong>{title}</strong>
                <span>{body}</span>
              </div>
            </li>
          ))}
        </ul>

        <div className={s.main}>
          <div className={s.brand}>
            <Link href="/" className={s.logo}>
              <Image src="/icon.png" alt="" width={32} height={32} className={s.logoIcon} />
              <span>Paw<span>Craft</span></span>
            </Link>
            <p className={s.brandText}>
              Personalized 30-day training plans built around your dog’s breed, age, home and
              the time you have.
            </p>
            <a href={`mailto:${SITE_EMAIL}`} className={s.email}>
              <PiEnvelopeSimpleFill aria-hidden="true" /> {SITE_EMAIL}
            </a>
            <div className={s.social}>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="PawCraft on Instagram">
                <FaInstagram />
              </a>
            </div>
          </div>

          <nav className={s.columns} aria-label="Footer">
            {COLUMNS.map((col) => (
              <div key={col.heading} className={s.column}>
                <p className={s.columnHeading}>{col.heading}</p>
                <ul>
                  {col.links.map((link) => (
                    <li key={link.href}>
                      {link.href.startsWith('mailto:') ? (
                        <a href={link.href}>{link.label}</a>
                      ) : (
                        <Link href={link.href}>{link.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className={s.bottom}>
          <div className={s.bottomStart}>
            <p>© {new Date().getFullYear()} PawCraft</p>
            <ul className={s.legal} aria-label="Legal">
              <li><Link href="/privacy">Privacy policy</Link></li>
              <li><Link href="/terms">Terms of sale and use</Link></li>
            </ul>
          </div>
          <p className={s.disclaimer}>{disclaimer}</p>
        </div>
      </div>
    </footer>
  )
}
