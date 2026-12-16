// Renders what the agents write (Markdown) for the dashboard.
// The agents read the open web, so their text is not trusted: raw HTML is shown as
// text, and links can only go to http(s), mailto or a path.
import { Marked, type Tokens } from 'marked'

const SAFE_HREF = /^(https?:\/\/|mailto:|\/|#)/i

const marked = new Marked({
  gfm: true,
  breaks: false,
  walkTokens(token) {
    if (token.type === 'link' || token.type === 'image') {
      const link = token as Tokens.Link | Tokens.Image
      if (!SAFE_HREF.test(link.href.trim())) link.href = '#'
    }
  },
  renderer: {
    // Raw HTML in the source is escaped, never passed through
    html({ text }: Tokens.HTML | Tokens.Tag) {
      return escapeHtml(text)
    },
    // Remote images are not loaded: show them as a link
    image({ href, text }: Tokens.Image) {
      return `<a href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text || href)}</a>`
    },
    link({ href, tokens }: Tokens.Link) {
      const external = /^https?:\/\//i.test(href)
      const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : ''
      // `this.parser` renders the link text with the same rules
      const inner = (this as unknown as { parser: { parseInline(t: Tokens.Generic[]): string } }).parser.parseInline(
        tokens as Tokens.Generic[],
      )
      return `<a href="${escapeAttr(href)}"${attrs}>${inner}</a>`
    },
  },
})

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function escapeAttr(text: string): string {
  return escapeHtml(text).replace(/"/g, '&quot;')
}

export function renderMarkdown(source: string | null | undefined): string {
  if (!source) return ''
  return marked.parse(source, { async: false }) as string
}
