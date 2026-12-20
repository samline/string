const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

/** Make text safe inside HTML text and quoted attributes: `<b>` → `&lt;b&gt;`. */
export const escapeHtml = (input: string): string =>
  String(input ?? '').replace(/[&<>"']/g, char => ESCAPES[char]!)

const NAMED: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  copy: '©',
  reg: '®',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  laquo: '«',
  raquo: '»',
}

const fromCodePoint = (code: number, entity: string) =>
  code > 0 && code <= 0x10ffff && (code < 0xd800 || code > 0xdfff)
    ? String.fromCodePoint(code)
    : entity

/**
 * Decode numeric entities (`&#39;`, `&#x27;`) and the common named ones
 * (`&amp;`, `&nbsp;`, `&hellip;`…). Unknown entities are left as they are.
 */
export const unescapeHtml = (input: string): string =>
  String(input ?? '').replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, body: string) => {
    if (body[0] !== '#') return NAMED[body.toLowerCase()] ?? entity
    // The pattern accepts only digits or x-prefixed hexadecimal digits.
    return fromCodePoint(Number('0' + body.slice(1)), entity)
  })

const BLOCK =
  /^<\/?(?:p|div|br|li|ul|ol|h[1-6]|tr|td|th|table|section|article|header|footer|blockquote|pre|hr)\b/i
const RAW = /^<(script|style|template|noscript)(?=[\t\n\f\r />])/i

/**
 * Plain text from HTML, for excerpts, meta descriptions and search indexes:
 * removes comments, `<script>` and `<style>` with their content and every
 * tag, turns block tags into spaces, decodes entities and collapses spaces.
 *
 * The result is text: insert it with `textContent`. It is not an HTML
 * sanitizer.
 */
export const stripTags = (input: string): string => {
  const source = String(input ?? '')
  let text = ''
  const opening = /<(?:[!?]|\/?[a-z])/gi
  let cursor = 0
  while (cursor < source.length) {
    opening.lastIndex = cursor
    const match = opening.exec(source)
    if (!match) break
    const start = match.index
    text += source.slice(cursor, start)
    if (source.startsWith('<!--', start)) {
      const end = source.indexOf('-->', start + 4)
      cursor = end < 0 ? source.length : end + 3
      continue
    }
    const end = source.indexOf('>', start + 1)
    if (end < 0) {
      cursor = start
      break
    }
    cursor = end + 1
    const tag = source.slice(start, cursor)
    if (BLOCK.test(tag)) text += ' '
    const raw = RAW.exec(tag)
    if (raw) {
      const close = new RegExp('</' + raw[1] + '\\s*>', 'gi')
      close.lastIndex = cursor
      cursor = close.test(source) ? close.lastIndex : source.length
    }
  }
  return unescapeHtml(text + source.slice(cursor))
    .replace(/\s+/g, ' ')
    .trim()
}
