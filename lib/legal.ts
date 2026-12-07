// Facts the privacy policy (app/privacy) and the terms (app/terms) need but the
// code cannot tell us. Each one is the owner's to give: until it is filled in,
// the pages show a highlighted "[To confirm: …]" note in its place, so nothing
// is invented. Fill a value in here and both pages pick it up.

export const LEGAL = {
  /** The person or company that runs PawCraft, as it should appear in a contract. */
  entityName: null as string | null,
  /** Country or state whose law governs the terms, e.g. "the State of Delaware, USA". */
  governingLaw: null as string | null,
  /** Where disputes are heard, e.g. "the courts of …". */
  disputeVenue: null as string | null,
  /** How long the answers of visitors who never bought are kept, e.g. "12 months". */
  unpaidRetention: null as string | null,
  /** How long a customer's plan, answers and progress are kept, e.g. "3 years after purchase". */
  customerRetention: null as string | null,
  /** The refund and cancellation policy, in one or two sentences. */
  refundPolicy: null as string | null,
}

/** Shown at the top of both pages. Change it whenever either page changes. */
export const LEGAL_LAST_UPDATED = 'December 7, 2026'
