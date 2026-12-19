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
  Number.isInteger(code) && code > 0 && code <= 0x10ffff && (code < 0xd800 || code > 0xdfff)
    ? String.fromCodePoint(code)
    : entity

/**
 * Decode numeric entities (`&#39;`, `&#x27;`) and the common named ones
 * (`&amp;`, `&nbsp;`, `&hellip;`…). Unknown entities are left as they are.
 */
export const unescapeHtml = (input: string): string =>
  String(input ?? '').replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, body: string) => {
    if (body[0] !== '#') return NAMED[body.toLowerCase()] ?? entity
    const hex = body[1] === 'x' || body[1] === 'X'
    return fromCodePoint(parseInt(body.slice(hex ? 2 : 1), hex ? 16 : 10), entity)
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
  let cursor = 0
  while (cursor < source.length) {
    const start = source.indexOf('<', cursor)
    if (start < 0) break
    text += source.slice(cursor, start)
    if (source.startsWith('<!--', start)) {
      const end = source.indexOf('-->', start + 4)
      if (end < 0) return unescapeHtml(text).replace(/\s+/g, ' ').trim()
      cursor = end + 3
      continue
    }
    if (!/^<(?:[!?]|\/?[a-z])/i.test(source.slice(start, start + 3))) {
      text += '<'
      cursor = start + 1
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
