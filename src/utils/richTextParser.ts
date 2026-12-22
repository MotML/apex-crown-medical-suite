export type RichTokenType =
  | 'text'
  | 'bold'
  | 'underline'
  | 'cr'
  | 'am'
  | 'em'
  | 'bl'
  | 'code'
  | 'why'

export interface RichAstToken {
  type: RichTokenType
  content: string
}

const TOKEN_REGEX = /\{\{(b|ul|cr|am|em|bl|code|why):([^{}]+)\}\}/g

const TYPE_MAP: Record<string, RichTokenType> = {
  b: 'bold',
  ul: 'underline',
  cr: 'cr',
  am: 'am',
  em: 'em',
  bl: 'bl',
  code: 'code',
  why: 'why',
}

/**
 * Converts canonical ASCII medical shorthands into crisp display typography
 * while keeping underlying source files strict-ASCII clean.
 */
export function formatMedicalTypography(raw: string): string {
  return raw
    .replace(/\bdegC\b/g, '°C')
    .replace(/<->/g, '↔')
    .replace(/->/g, '→')
    .replace(/>=/g, '≥')
    .replace(/<=/g, '≤')
    .replace(/\+\/-/g, '±')
}

/**
 * Single-pass flat AST parser for 5-channel RichText tokens.
 * Guaranteed O(N), non-recursive, producing zero nested interactive tags.
 */
export function parseRichTextAst(input: string, prettySymbols = true): RichAstToken[] {
  const tokens: RichAstToken[] = []
  let lastIndex = 0
  TOKEN_REGEX.lastIndex = 0

  let match: RegExpExecArray | null = TOKEN_REGEX.exec(input)
  while (match !== null) {
    if (match.index > lastIndex) {
      const plain = input.slice(lastIndex, match.index)
      tokens.push({
        type: 'text',
        content: prettySymbols ? formatMedicalTypography(plain) : plain,
      })
    }

    const tag = match[1]
    const body = match[2]
    tokens.push({
      type: TYPE_MAP[tag] ?? 'text',
      content: prettySymbols ? formatMedicalTypography(body) : body,
    })

    lastIndex = match.index + match[0].length
    match = TOKEN_REGEX.exec(input)
  }

  if (lastIndex < input.length) {
    const tail = input.slice(lastIndex)
    tokens.push({
      type: 'text',
      content: prettySymbols ? formatMedicalTypography(tail) : tail,
    })
  }

  return tokens
}

/**
 * Strips all {{tag:...}} markup cleanly for Anki TSV, DOCX, Markdown, and Web-Speech TTS.
 */
export function stripRichTextMarkup(input: string, includeWhy = true): string {
  return input
    .replace(TOKEN_REGEX, (_full, tag: string, body: string) => {
      if (tag === 'why') {
        return includeWhy ? ` (Mechanism: ${body.trim()})` : ''
      }
      return body
    })
    .replace(/\s{2,}/g, ' ')
    .trim()
}

/**
 * Resolves public asset URLs (e.g. '/slides/lec01_s03.jpg') against Vite BASE_URL ('./')
 * so static deployments work identically on root domains (*.pages.dev) and subpaths (github.io/<repo>/).
 */
export function resolveAssetUrl(url: string): string {
  if (!url.startsWith('/') || url.startsWith('//')) return url
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : './'
  const prefix = base.endsWith('/') ? base : `${base}/`
  return `${prefix}${url.slice(1)}`
}
