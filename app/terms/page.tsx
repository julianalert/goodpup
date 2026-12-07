import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage, { OwnerFact, type LegalSection } from '../_components/LegalPage'
import { LEGAL, LEGAL_LAST_UPDATED } from '@/lib/legal'
import { PRICE_LABEL } from '@/lib/pricing'
import { ADDONS, formatPrice } from '@/lib/addons'
import { SITE_EMAIL } from '@/lib/site'

// Written from what the product does: prices from lib/pricing and lib/addons, a
// one-time Stripe Checkout payment (app/api/checkout, mode 'payment'), delivery by
// emailed link, and the plan's safety rules from lib/plan-v2.ts. The owner has not
// given a refund policy: it stays a placeholder (lib/legal.ts) until they do, and no
// sentence here may promise a refund or a money-back guarantee.

const ADDON_PRICE = formatPrice(ADDONS.breed_handbook.priceCents)
const NUTRITION_PRICE = formatPrice(ADDONS.nutrition_plan.priceCents)

const DESCRIPTION = `The terms for buying and using PawCraft: what a ${PRICE_LABEL} training plan includes, payment through Stripe, delivery, and the limits of training advice.`

export const metadata: Metadata = {
  title: 'Terms of Sale and Use | PawCraft',
  description: DESCRIPTION,
  openGraph: {
    title: 'PawCraft Terms of Sale and Use',
    description: DESCRIPTION,
    url: '/terms',
    type: 'website',
  },
  twitter: {
    title: 'PawCraft Terms of Sale and Use',
    description: DESCRIPTION,
  },
  alternates: {
    canonical: '/terms',
  },
}

const mail = <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>

const SECTIONS: LegalSection[] = [
  {
    id: 'about-these-terms',
    title: 'About these terms',
    body: (
      <>
        <p>
          These terms apply when you use pawcraftplan.com or buy from PawCraft. PawCraft is run by{' '}
          <OwnerFact value={LEGAL.entityName} missing="the legal name of the person or company that runs PawCraft" />.
          By taking a quiz or placing an order, you agree to them.
        </p>
        <p>
          Our <Link href="/privacy">privacy policy</Link> explains what we collect and how we use it.
        </p>
      </>
    ),
  },
  {
    id: 'what-you-buy',
    title: 'What you buy',
    body: (
      <>
        <ul>
          <li>
            <strong>A personalized 30-day training plan for one dog, for {PRICE_LABEL}.</strong>{' '}
            It is written from your quiz answers and opens in your browser, with one training
            session for each day, step-by-step exercises, weekly milestones and progress tracking.
            Plans from the leash pulling and puppy quizzes focus on that subject.
          </li>
          <li>
            <strong>Optional add-ons for the same dog:</strong> a breed handbook ({ADDON_PRICE})
            and a nutrition plan ({NUTRITION_PRICE}). You can add them at checkout or later from
            your training space. The nutrition plan is written once you have answered a few
            questions about how your dog eats.
          </li>
        </ul>
        <p>
          Everything PawCraft sells is digital: nothing is shipped. Prices are in US dollars, and
          the total is shown on Stripe’s checkout page before you pay. Your bank may add its own
          fee for a payment in a foreign currency.
        </p>
      </>
    ),
  },
  {
    id: 'payment',
    title: 'Payment',
    body: (
      <>
        <p>
          You pay once, on Stripe’s secure checkout page, with the payment methods it offers. We
          never see your card number. If you have a promotion code, you enter it on that page.
        </p>
        <p>
          There is no subscription: nothing renews, and you are not charged again unless you
          choose to buy an add-on later.
        </p>
      </>
    ),
  },
  {
    id: 'delivery',
    title: 'Delivery',
    body: (
      <>
        <p>
          Your plan is written as soon as your payment goes through, and is usually ready within a
          few minutes. We email you a private link to your dog’s training space; the link has no
          expiry date. Add-ons appear in the same space when they are ready.
        </p>
        <p>
          If writing a plan fails, our system tries again on its own. If your plan hasn’t arrived,
          check your spam folder, then write to {mail} and we will sort it out.
        </p>
      </>
    ),
  },
  {
    id: 'refunds',
    title: 'Refunds and cancellations',
    body: (
      <>
        <p>
          <OwnerFact value={LEGAL.refundPolicy} missing="the refund and cancellation policy" />
        </p>
        <p>
          Because every purchase is a single payment, there is nothing to cancel: you will not be
          charged again. Nothing in these terms takes away rights you have under the consumer law
          of the country where you live.
        </p>
      </>
    ),
  },
  {
    id: 'training-advice',
    title: 'Training advice, not veterinary care',
    body: (
      <>
        <p>
          PawCraft plans, handbooks, nutrition plans, breed guides and free tools give general
          guidance on dog training and care. Plans are written by AI from rules PawCraft sets,
          based only on what you tell us: nobody examines your dog.
        </p>
        <ul>
          <li>
            They do not replace a veterinarian or a certified behaviorist. If your dog has bitten,
            shows aggression, changes behavior suddenly, or may be ill or in pain, see a vet or a
            qualified professional first.
          </li>
          <li>
            Our calculators give estimates. If your dog may have eaten something toxic, call your
            vet or an animal poison control service right away instead of relying on a calculator.
          </li>
          <li>
            You are responsible for your dog, and for the safety of the people and animals around
            it, while you train. Stop any exercise that causes your dog distress or pain.
          </li>
          <li>Every dog is different, and we can’t guarantee a particular result.</li>
        </ul>
        <p>
          PawCraft plans use reward-based methods only, and never recommend punishment or prong,
          choke or shock collars.
        </p>
      </>
    ),
  },
  {
    id: 'your-link',
    title: 'Your training space and its link',
    body: (
      <p>
        Your training space opens from a private link, without a password, so anyone who has the
        link can open it. Keep it to yourself and the people who train your dog with you. If you
        think someone else has it, write to us.
      </p>
    ),
  },
  {
    id: 'using-your-plan',
    title: 'Using your plan and our content',
    body: (
      <>
        <p>
          Your plan and add-ons are for your own use with your dog. You may print them and share
          them with your household and the people who care for your dog. You may not resell them,
          publish them, or use them to offer a training service of your own.
        </p>
        <p>
          The PawCraft name, the website, and its texts, images and design belong to PawCraft. You
          keep ownership of your answers and your dog’s photo, and allow us to use them to write
          your plan and run the service, as described in the <Link href="/privacy">privacy policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: 'fair-use',
    title: 'Using the site fairly',
    body: (
      <ul>
        <li>Don’t try to break into, overload or disrupt the site.</li>
        <li>Don’t copy its content in bulk, by hand or by automated means.</li>
        <li>Pay only with payment details you are allowed to use.</li>
        <li>Give us only information you are entitled to share.</li>
      </ul>
    ),
  },
  {
    id: 'liability',
    title: 'Our liability',
    body: (
      <>
        <p>
          We provide PawCraft as it is. To the extent the law allows, we are not liable for
          indirect losses, and our total liability for any claim about a purchase is limited to
          the amount you paid for it.
        </p>
        <p>
          Nothing in these terms limits liability that the law does not allow us to limit, such as
          for fraud, or for death or personal injury caused by negligence.
        </p>
      </>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    body: (
      <p>
        We may update these terms, and the date at the top shows the current version. A purchase
        stays under the terms that applied when you made it.
      </p>
    ),
  },
  {
    id: 'governing-law',
    title: 'Governing law and disputes',
    body: (
      <>
        <p>
          These terms are governed by the law of{' '}
          <OwnerFact value={LEGAL.governingLaw} missing="the governing law" />. Disputes are heard
          by <OwnerFact value={LEGAL.disputeVenue} missing="the courts that hear disputes" />, unless
          the law where you live gives you the right to go to your local courts.
        </p>
        <p>Before anything formal, write to us: most problems are solved with one email.</p>
      </>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        For any question about these terms or an order, write to {mail} or reply to any email we
        sent you. Julian, the founder, reads and answers every message.
      </p>
    ),
  },
]

export default function TermsPage() {
  return (
    <LegalPage
      label="Legal"
      title={<>Terms of sale <em>and use</em></>}
      updated={LEGAL_LAST_UPDATED}
      intro={
        <>
          <p>
            The rules for buying and using PawCraft: what you get for {PRICE_LABEL}, how payment
            and delivery work, and what a training plan can and cannot do for your dog.
          </p>
          <p>Questions before you buy? Write to {mail}.</p>
        </>
      }
      sections={SECTIONS}
    />
  )
}
