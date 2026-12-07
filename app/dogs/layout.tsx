import './dogs.css'
import SiteNav from '@/app/_components/SiteNav'
import SiteFooter from '@/app/_components/SiteFooter'

export default function DogsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNav ctaHref="/start" ctaLabel="Get my dog's plan →" />
      <main>{children}</main>
      <SiteFooter />
    </>
  )
}
