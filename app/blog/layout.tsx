import './blog.css'
import Link from 'next/link'
import Image from 'next/image'
import { FaInstagram } from 'react-icons/fa'
import { HiOutlineMail } from 'react-icons/hi'
import SiteNav from '@/app/_components/SiteNav'
import { SITE_EMAIL } from '@/lib/site'

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNav ctaHref="/start" ctaLabel="Get my dog's plan →" />
      <main>{children}</main>
      <footer className="blog-footer">
        <div className="blog-footer-inner">
          <Image src="/icon.png" alt="PawCraft" width={32} height={32} className="blog-footer-icon" />
          <p className="blog-footer-tagline">30-day personalised dog training plans</p>
          <Link href="/blog" className="blog-footer-link">Dog training blog →</Link>
          <Link href="/dogs" className="blog-footer-link">Browse all breed guides →</Link>
          <div className="blog-footer-social">
            <a href="https://www.instagram.com/trypawcraft/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <FaInstagram />
            </a>
            <a href={`mailto:${SITE_EMAIL}`} aria-label="Contact">
              <HiOutlineMail />
            </a>
          </div>
          <p className="blog-footer-legal">© 2026 PawCraft. Results may vary. Always consult a veterinary professional for medical or severe behavioural issues.</p>
        </div>
      </footer>
    </>
  )
}
