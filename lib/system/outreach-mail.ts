// Server-only: the outreach mailbox of the Link Builder (agents/links).
//
// Outreach never goes through Resend: its rules forbid cold email, and a suspension
// there would stop the plan and abandoned-cart emails. It goes through a real mailbox
// (SMTP to send, IMAP to read the answers), whose address and password are environment
// variables of the site. No agent ever sees them: an agent queues a message with
// `sys.mjs links-send`, lib/system/links.ts decides whether it may go, and the cron
// /api/cron/links-mail sends it from here.
//
//   OUTREACH_MAIL_USER       the mailbox address (also the sender)
//   OUTREACH_MAIL_PASSWORD   its password
//   OUTREACH_SMTP_HOST       default ssl0.ovh.net (the mailbox is hosted at OVH)
//   OUTREACH_SMTP_PORT       default 465
//   OUTREACH_IMAP_HOST       default ssl0.ovh.net
//   OUTREACH_IMAP_PORT       default 993
//   OUTREACH_FROM_NAME       default "Julian from PawCraft"
//
// The inbox is opened read-only and only headers are listed: the text of a message is
// read only once links.ts has tied it to a prospect. Nothing is marked as read, moved
// or deleted, so the owner's own use of the mailbox is untouched.
import { randomUUID } from 'node:crypto'
import { ImapFlow } from 'imapflow'
import { simpleParser } from 'mailparser'
import nodemailer from 'nodemailer'

export interface MailConfig {
  user: string
  pass: string
  smtpHost: string
  smtpPort: number
  imapHost: string
  imapPort: number
  fromName: string
}

export function mailConfig(): MailConfig | null {
  const user = process.env.OUTREACH_MAIL_USER?.trim()
  const pass = process.env.OUTREACH_MAIL_PASSWORD
  if (!user || !pass || !user.includes('@')) return null
  return {
    user: user.toLowerCase(),
    pass,
    smtpHost: process.env.OUTREACH_SMTP_HOST?.trim() || 'ssl0.ovh.net',
    smtpPort: Number(process.env.OUTREACH_SMTP_PORT) || 465,
    imapHost: process.env.OUTREACH_IMAP_HOST?.trim() || 'ssl0.ovh.net',
    imapPort: Number(process.env.OUTREACH_IMAP_PORT) || 993,
    fromName: process.env.OUTREACH_FROM_NAME?.trim() || 'Julian from PawCraft',
  }
}

/** True when the failure is the mailbox's (password, server, network), not the recipient's */
export function isAccountProblem(err: unknown): boolean {
  const code = (err as { code?: string } | null)?.code ?? ''
  return ['EAUTH', 'ECONNECTION', 'ETIMEDOUT', 'ESOCKET', 'EDNS', 'ETLS', 'ECONNREFUSED', 'ENOTFOUND'].includes(code)
}

export interface Outgoing {
  to: string
  subject: string
  text: string
  /** The Message-ID this one answers, and the thread before it */
  inReplyTo?: string | null
  references?: string[]
}

/** Send one plain-text email and file a copy in the mailbox's Sent folder. Returns its Message-ID. */
export async function sendMail(config: MailConfig, message: Outgoing): Promise<string> {
  const messageId = `<${randomUUID()}@${config.user.split('@')[1]}>`
  const mail = {
    from: { name: config.fromName, address: config.user },
    to: message.to,
    subject: message.subject,
    text: message.text,
    messageId,
    date: new Date(),
    ...(message.inReplyTo ? { inReplyTo: message.inReplyTo } : {}),
    ...(message.references?.length ? { references: message.references } : {}),
  }

  const smtp = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpPort === 465,
    auth: { user: config.user, pass: config.pass },
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 30_000,
  })
  try {
    await smtp.sendMail(mail)
  } finally {
    smtp.close()
  }

  // The owner sees in his own mail program what went out in his name. A failure here
  // changes nothing to the email, which is gone: it is only logged.
  try {
    const built = await nodemailer.createTransport({ streamTransport: true, buffer: true, newline: 'windows' }).sendMail(mail)
    const raw = built.message as unknown as Buffer
    const client = imapClient(config)
    await client.connect()
    try {
      const folders = await client.list()
      const sent = folders.find((folder) => folder.specialUse === '\\Sent')?.path
      if (sent) await client.append(sent, raw, ['\\Seen'])
    } finally {
      await client.logout().catch(() => {})
    }
  } catch (err) {
    console.error('[outreach-mail] the copy in Sent failed:', err instanceof Error ? err.message : err)
  }
  return messageId
}

function imapClient(config: MailConfig): ImapFlow {
  return new ImapFlow({
    host: config.imapHost,
    port: config.imapPort,
    secure: true,
    auth: { user: config.user, pass: config.pass },
    logger: false,
  })
}

export interface InboxHeader {
  uid: number
  messageId: string | null
  inReplyTo: string | null
  references: string[]
  from: string | null
  subject: string
  date: string | null
}

export interface Inbox {
  /** The headers of what arrived in the last days, oldest first. No text is read. */
  headers(sinceDays: number): Promise<InboxHeader[]>
  /** The plain text of one message */
  text(uid: number): Promise<string>
}

function messageIds(value: string | undefined | null): string[] {
  return value ? (value.match(/<[^<>\s]+>/g) ?? []) : []
}

function referencesOf(headers: Buffer | undefined): string[] {
  if (!headers) return []
  // Unfold the header block, then take the References line
  const text = headers.toString('utf8').replace(/\r?\n[ \t]+/g, ' ')
  const line = text.split(/\r?\n/).find((l) => /^references:/i.test(l))
  return messageIds(line)
}

/** Open the inbox read-only for the time of `work` */
export async function withInbox<T>(config: MailConfig, work: (inbox: Inbox) => Promise<T>): Promise<T> {
  const client = imapClient(config)
  await client.connect()
  try {
    const lock = await client.getMailboxLock('INBOX', { readOnly: true })
    try {
      return await work({
        async headers(sinceDays) {
          const since = new Date(Date.now() - sinceDays * 86_400_000)
          const out: InboxHeader[] = []
          for await (const message of client.fetch({ since }, { uid: true, envelope: true, headers: ['references'] })) {
            const envelope = message.envelope
            const date = envelope?.date ? new Date(envelope.date) : null
            out.push({
              uid: message.uid,
              messageId: messageIds(envelope?.messageId)[0] ?? null,
              inReplyTo: messageIds(envelope?.inReplyTo)[0] ?? null,
              references: referencesOf(message.headers),
              from: envelope?.from?.[0]?.address?.toLowerCase() ?? null,
              subject: (envelope?.subject ?? '').slice(0, 300),
              date: date && !Number.isNaN(date.getTime()) ? date.toISOString() : null,
            })
          }
          return out.sort((a, b) => a.uid - b.uid)
        },
        async text(uid) {
          const message = await client.fetchOne(String(uid), { source: true }, { uid: true })
          if (!message || !message.source) return ''
          const parsed = await simpleParser(message.source)
          if (parsed.text) return parsed.text
          return typeof parsed.html === 'string' ? parsed.html.replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') : ''
        },
      })
    } finally {
      lock.release()
    }
  } finally {
    await client.logout().catch(() => {})
  }
}
