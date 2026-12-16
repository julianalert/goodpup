// Server-only: which quiz rows are tests and not visitors. Every figure the agents
// read (metrics, funnel, opens) leaves them out with the same rule, so a morning of
// the owner trying the site never reads as a traffic spike.
//
// A row is a test when:
//   - it was opened with utm_source=test. The browser remembers the tag
//     (lib/attribution.ts), so opening any page once with ?utm_source=test marks
//     every later quiz from that browser, until a link with another tag is clicked;
//   - its email is the owner's (SYSTEM_OWNER_EMAIL, or the owner_email setting) or
//     one of the test inboxes (SYSTEM_TEST_EMAILS, or the test_emails setting:
//     addresses separated by commas). The addresses never live in the code;
//   - its email is at a domain reserved for examples (example.com, *.test...),
//     where nobody receives mail;
//   - it was "paid" $0 with a 100% promo code;
//   - it has no source, no referrer and no email, and was opened within 10 minutes
//     of one of the above: someone testing reloads and reopens the quiz many times,
//     and only the run that reaches the email step can be recognised on its own.
import { getSetting } from './store'

export const TEST_EMAILS_SETTING = 'test_emails'
const OWNER_EMAIL_SETTING = 'owner_email'

export interface TestRules {
  /** Lower-cased addresses of the owner and the test inboxes */
  emails: Set<string>
  /** session_id of rows paid $0 (from Stripe); empty when Stripe could not be read */
  freeSessions: Set<string>
}

function addresses(...values: (string | null | undefined)[]): string[] {
  return values
    .flatMap((value) => (value ?? '').split(/[\s,;]+/))
    .map((value) => value.trim().toLowerCase())
    .filter((value) => value.includes('@'))
}

/** The owner's address and the test inboxes. Never throws: with nothing set, the other rules still apply. */
export async function loadTestEmails(): Promise<Set<string>> {
  const found = addresses(process.env.SYSTEM_OWNER_EMAIL, process.env.SYSTEM_TEST_EMAILS)
  try {
    const [owner, tests] = await Promise.all([getSetting(OWNER_EMAIL_SETTING), getSetting(TEST_EMAILS_SETTING)])
    found.push(...addresses(owner, tests))
  } catch {
    // system_items not there yet (migration 011): the environment variables are enough
  }
  return new Set(found)
}

// RFC 2606 and RFC 6761: names kept for documentation and testing
const RESERVED_DOMAINS = /(^|\.)example\.(com|net|org)$|\.(test|example|invalid|localhost)$/

/** An address nobody can receive mail at, typed to get past the email step */
export function isReservedAddress(email: string | null | undefined): boolean {
  const domain = email?.trim().toLowerCase().split('@')[1]
  return Boolean(domain) && RESERVED_DOMAINS.test(domain as string)
}

export interface TestableRow {
  session_id: string
  created_at: string
  utm_source?: string | null
  referrer?: string | null
  email?: string | null
}

/** Why a row is a test on its own evidence, in a few words, or null */
function ownReason(row: TestableRow, rules: TestRules): string | null {
  if (row.utm_source?.trim().toLowerCase() === 'test') return 'utm_source=test'
  const email = row.email?.trim().toLowerCase()
  if (email && rules.emails.has(email)) return "owner's or test inbox"
  if (isReservedAddress(email)) return 'made-up address'
  if (rules.freeSessions.has(row.session_id)) return 'paid $0 with a promo code'
  return null
}

const NEAR_A_TEST_MS = 10 * 60 * 1000

/**
 * Which rows are tests, and why: session_id → reason. A row absent from the map is
 * a visitor. Pass every row of the window at once: the last rule looks at neighbours.
 */
export function findTests(rows: TestableRow[], rules: TestRules): Map<string, string> {
  const found = new Map<string, string>()
  const testTimes: number[] = []
  for (const row of rows) {
    const reason = ownReason(row, rules)
    if (!reason) continue
    found.set(row.session_id, reason)
    testTimes.push(new Date(row.created_at).getTime())
  }
  for (const row of rows) {
    if (found.has(row.session_id) || row.utm_source || row.referrer || row.email) continue
    const at = new Date(row.created_at).getTime()
    if (testTimes.some((time) => Math.abs(time - at) <= NEAR_A_TEST_MS)) {
      found.set(row.session_id, 'no source, within 10 minutes of a test')
    }
  }
  return found
}

/** The session_id of every plan "bought" for $0, from a list of Stripe Checkout sessions */
export function freeSessionIds(
  sessions: { amount_total: number | null; metadata: Record<string, string> | null }[],
): Set<string> {
  return new Set(
    sessions
      .filter((s) => (s.amount_total ?? 0) === 0 && s.metadata?.kind !== 'addon')
      .map((s) => s.metadata?.session_id)
      .filter((id): id is string => Boolean(id)),
  )
}
