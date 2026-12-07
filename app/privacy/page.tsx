import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage, { OwnerFact, ProviderTable, type LegalSection } from '../_components/LegalPage'
import { LEGAL, LEGAL_LAST_UPDATED } from '@/lib/legal'
import { SITE_EMAIL } from '@/lib/site'

// Written from what the code does, not from a template. When the site starts
// collecting something new or sends data to a new provider, update this page:
//   quiz answers and email ......... app/api/submission, lib/supabase.ts (submissions table)
//   payment ........................ app/api/checkout (Stripe Checkout), app/api/webhook
//   training space ................. app/api/plan-progress, app/api/plan-settings, add-on intake
//   emails ......................... lib/email.ts, lib/plan-emails.ts, lib/recovery-emails.ts (Resend)
//   AI writing ..................... lib/plan-v2.ts, lib/handbook.ts, lib/nutrition.ts (Anthropic)
//   analytics and ads .............. app/MixpanelProvider.tsx, app/GoogleTag.tsx, app/OpenAIPixel.tsx
//   where visitors came from ....... app/AttributionCapture.tsx, lib/attribution.ts
// Facts only the owner can give live in lib/legal.ts.

const DESCRIPTION =
  'What PawCraft collects when you take the quiz or buy a training plan, why, which providers receive it, and how to get a copy or have it deleted.'

export const metadata: Metadata = {
  title: 'Privacy Policy | PawCraft',
  description: DESCRIPTION,
  openGraph: {
    title: 'PawCraft Privacy Policy',
    description: DESCRIPTION,
    url: '/privacy',
    type: 'website',
  },
  twitter: {
    title: 'PawCraft Privacy Policy',
    description: DESCRIPTION,
  },
  alternates: {
    canonical: '/privacy',
  },
}

const mail = <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>

const PROVIDERS = [
  {
    name: 'Supabase',
    role: 'Stores our database',
    data: 'Your quiz answers, email address, order references, training-space progress and settings, and your dog’s photo if you add one.',
  },
  {
    name: 'Stripe',
    role: 'Takes payments',
    data: 'The card and billing details you enter on its checkout page, your email address, and the order description, which includes your dog’s name and breed.',
  },
  {
    name: 'Resend',
    role: 'Sends our emails',
    data: 'Your email address, your dog’s name and the content of each email.',
  },
  {
    name: 'Anthropic',
    role: 'Writes plans and add-ons with its Claude AI models',
    data: 'Your dog’s profile and your answers, as described above. Not your email address or payment details.',
  },
  {
    name: 'Vercel',
    role: 'Hosts the website',
    data: 'Every request to the site, including your IP address and browser details, in its server logs.',
  },
  {
    name: 'Mixpanel',
    role: 'Product analytics',
    data: 'Pages viewed and steps taken, a random ID kept in your browser, your dog’s breed and age, the approximate location it works out from your IP address, and your email address once you give it.',
  },
  {
    name: 'Google',
    role: 'Measures which Google ads lead to visits and orders',
    data: 'The pages you visit and the cookies and device details its tag collects. When you buy: the order reference, the amount and your email address, which the tag hashes before sending.',
  },
  {
    name: 'OpenAI',
    role: 'Measures which ChatGPT ads lead to orders',
    data: 'The pages you visit, the identifiers its pixel sets in your browser, and the fact that an order was placed. It does not receive your answers.',
  },
]

const SECTIONS: LegalSection[] = [
  {
    id: 'who-we-are',
    title: 'Who we are',
    body: (
      <>
        <p>
          PawCraft is an online dog training service that writes personalized training plans. It is
          run by <OwnerFact value={LEGAL.entityName} missing="the legal name of the person or company that runs PawCraft" />,
          which decides how the information described here is used.
        </p>
        <p>
          PawCraft is an online-only business. The way to reach us about your information is by
          email at {mail}. Julian, the founder, reads and answers every message.
        </p>
      </>
    ),
  },
  {
    id: 'what-we-collect',
    title: 'What we collect',
    body: (
      <>
        <h3>Your answers to the quiz</h3>
        <p>
          When you take one of our quizzes, we save your answers as you go, before you pay and
          even if you stop halfway: your dog’s name, breed and age, the behavior problems you want
          to fix and anything you write about them in your own words, your home, your experience
          with dogs, past training, and how much time you have each day. The leash pulling and
          puppy quizzes ask their own questions about your walks or your puppy’s routine, and we
          save those answers too.
        </p>

        <h3>Your email address</h3>
        <p>
          We ask for it at the end of the quiz, to send you your plan. If you don’t order, we use
          it for a few follow-up emails (see <a href="#emails">The emails we send</a>).
        </p>

        <h3>Payment details</h3>
        <p>
          You pay on Stripe’s secure checkout page. Stripe collects your card and billing details;
          we never see or store your card number. Stripe tells us the payment went through and
          gives us the email address you entered there and references for the payment, which we
          keep with your order.
        </p>

        <h3>What you add in your training space</h3>
        <p>
          The days and exercises you tick off, the check-ins, notes and behavior ratings you
          record, your reminder settings (on or off, the hour and your time zone), a photo of your
          dog if you add one, and the answers you give for the nutrition plan, such as your
          dog’s weight, body shape and current food.
        </p>

        <h3>Where you came from</h3>
        <p>
          When you arrive on the site, your browser remembers the campaign tags in the link you
          followed (for example, that it came from an ad), the name of the website that sent you,
          such as google.com, and the first page you landed on. If you then take a quiz, we save
          this with your answers, so we know which ads and pages bring people to PawCraft.
        </p>

        <h3>How you use the site</h3>
        <p>
          The pages you view and the steps you take, such as starting the quiz, reaching checkout
          and paying. See <a href="#who-receives-it">Who else receives your information</a> for
          the analytics and advertising tools that record them.
        </p>

        <h3>Messages you send us</h3>
        <p>If you write to us, we keep the conversation so we can answer you.</p>

        <h3>Technical data</h3>
        <p>
          Like every website, our hosting provider receives your IP address, your browser type
          and the pages you request.
        </p>

        <p>
          PawCraft itself doesn’t ask for your name, phone number or address, and there is no
          account to create. Our free calculators and checkers run in your browser: what you type
          into them is not sent to us or to any AI provider.
        </p>
      </>
    ),
  },
  {
    id: 'how-we-use-it',
    title: 'How we use it',
    body: (
      <>
        <ul>
          <li>To write your training plan and any add-on you buy, and to deliver it through a private link we email you.</li>
          <li>To send the emails described in the next section.</li>
          <li>To answer your messages, and to fix a plan that failed to generate.</li>
          <li>To keep records of payments.</li>
          <li>To understand how people find and use PawCraft, and to measure which ads lead to orders.</li>
        </ul>
        <p>
          Where the law asks for a legal basis: we use your answers and email to provide the plan
          you asked for (performing our contract with you); we keep payment records because the
          law requires it; and we use analytics, advertising measurement and follow-up emails for
          our legitimate interest in running and growing PawCraft. You can object to that last use
          at any time (see <a href="#your-rights">Your choices and rights</a>).
        </p>
      </>
    ),
  },
  {
    id: 'emails',
    title: 'The emails we send',
    body: (
      <>
        <p>All our emails are sent through Resend, from {SITE_EMAIL}.</p>
        <ul>
          <li>
            <strong>Your order.</strong> One email with the link to your training space, one when
            an add-on you bought is ready, and for the nutrition plan, one asking for the answers
            it needs.
          </li>
          <li>
            <strong>Daily training reminders.</strong> From the day after your plan arrives, one
            short email a day with that day’s session, at the hour you choose. They skip days you
            already trained, stop on their own after five reminders in a row with no training
            done, and can be turned off from your training space or from the link in any reminder.
          </li>
          <li>
            <strong>Follow-ups if you don’t order.</strong> If you give your email at the end of
            the quiz but don’t pay, we send up to four emails about your dog’s plan over the next
            five days. Each one has an unsubscribe link, and they stop as soon as you pay.
          </li>
        </ul>
        <p>We don’t use your email address for anything else, and we never sell it.</p>
      </>
    ),
  },
  {
    id: 'ai',
    title: 'How AI is used to write your plan',
    body: (
      <>
        <p>
          Training plans, breed handbooks and nutrition plans are written by AI, using
          Anthropic’s Claude models and training rules PawCraft sets. To write them, we send
          Anthropic your dog’s profile: name, breed, age, the problems you chose, what you wrote
          in your own words, your home, your experience, past training and daily time, and for the
          nutrition plan, the answers you gave for it.
        </p>
        <p>We don’t send Anthropic your email address, your payment details or your dog’s photo.</p>
      </>
    ),
  },
  {
    id: 'who-receives-it',
    title: 'Who else receives your information',
    body: (
      <>
        <p>
          We use the providers below to run PawCraft. Each one receives the information listed,
          to do the job listed, and handles it under its own privacy policy.
        </p>
        <ProviderTable rows={PROVIDERS} />
        <p>
          We don’t sell your personal information. Beyond these providers, we share it only when
          the law requires us to.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies and browser storage',
    body: (
      <>
        <p>Here is what the site keeps in your browser:</p>
        <ul>
          <li>
            <strong>PawCraft’s own storage.</strong> Your quiz progress, so you can pick up where
            you left off; where you came from (see above); and in your training space, drafts and
            what you have already seen. It stays in your browser, and reaches us only as described
            above.
          </li>
          <li><strong>Mixpanel.</strong> A random ID, to count visits and the steps people take.</li>
          <li><strong>Google tag.</strong> Cookies Google uses to measure ads and orders.</li>
          <li><strong>OpenAI ads pixel.</strong> Identifiers its script uses to measure ChatGPT ads.</li>
        </ul>
        <p>
          You can block or clear cookies and site data in your browser settings, or use a content
          blocker. Google lets you manage ad personalization at{' '}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">adssettings.google.com</a>.
        </p>
      </>
    ),
  },
  {
    id: 'how-long',
    title: 'How long we keep it',
    body: (
      <>
        <p>
          Your plan, the answers it was written from and your progress are kept so that your plan
          link keeps working: we don’t set an expiry date on that link. We keep a customer’s
          plan, answers and progress for{' '}
          <OwnerFact value={LEGAL.customerRetention} missing="how long customer data is kept" />.
        </p>
        <p>
          We keep the quiz answers and email address of visitors who don’t order for{' '}
          <OwnerFact value={LEGAL.unpaidRetention} missing="how long unpaid quiz answers are kept" />.
        </p>
        <p>
          Stripe keeps payment records under its own rules. You can ask us to delete your
          information at any time (see below).
        </p>
      </>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your choices and rights',
    body: (
      <>
        <ul>
          <li>Turn off reminder emails from your training space, or with the link in any reminder.</li>
          <li>Stop follow-up emails with the unsubscribe link at the bottom of each one.</li>
          <li>
            Ask for a copy of your information, ask us to correct it, or ask us to delete it, by
            writing to {mail} from the email address you used. Deleting your information also
            deletes your plan, and its link stops working.
          </li>
        </ul>
        <p>
          Depending on where you live, for example in the European Union, the United Kingdom or
          California, you may have further rights: to object to or restrict some uses, to receive
          your information in a portable format, and to complain to your local data protection
          authority. We won’t treat you differently for using any of them.
        </p>
      </>
    ),
  },
  {
    id: 'security',
    title: 'Keeping your information safe',
    body: (
      <>
        <p>
          Card payments are handled entirely by Stripe. Your answers and plan are stored in our
          database, which only our own servers can read and write.
        </p>
        <p>
          Your training space opens from a private link, without a password. Anyone who has that
          link can open your plan, so keep it to yourself and the people who train your dog with
          you.
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: (
      <p>
        PawCraft is for dog owners and is not directed at children under 13. We don’t knowingly
        collect information from children. If you think a child has given us information, write
        to {mail} and we will delete it.
      </p>
    ),
  },
  {
    id: 'where-processed',
    title: 'Where your information is processed',
    body: (
      <p>
        Most of our providers are based in the United States, so your information may be
        processed there and in the other countries where they operate.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: (
      <p>
        If we change what we collect or who receives it, we will update this page and the date at
        the top.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        For any question or request about your information, write to {mail}. You can also read
        our <Link href="/terms">terms of sale and use</Link> and learn more{' '}
        <Link href="/about">about PawCraft</Link>.
      </p>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <LegalPage
      label="Legal"
      title={<>Privacy <em>policy</em></>}
      updated={LEGAL_LAST_UPDATED}
      intro={
        <>
          <p>
            This policy explains what PawCraft collects when you use pawcraftplan.com, why, which
            providers receive it, and how to get a copy or have it deleted. It describes what the
            site does today.
          </p>
          <p>Questions? Write to {mail}.</p>
        </>
      }
      sections={SECTIONS}
    />
  )
}
