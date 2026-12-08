/**
 * Service-menu search (ported from Milano Frisco): case- and accent-
 * insensitive, tolerant of extra whitespace and punctuation. Every word typed
 * must appear somewhere in the service's name, description, inclusions or
 * category name.
 */

export type SearchableService = {
  name: string
  description?: string | null
  bullets?: Array<{ text: string } | string> | null
}

/** Lowercase, strip accents, and reduce punctuation/whitespace to single spaces. */
export function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function searchTerms(query: string): string[] {
  const normalized = normalizeSearch(query)
  return normalized ? normalized.split(' ') : []
}

export function bulletText(bullet: { text: string } | string): string {
  return typeof bullet === 'object' ? bullet.text : bullet
}

export function serviceMatches(service: SearchableService, categoryName: string, terms: string[]): boolean {
  if (!terms.length) return true
  const haystack = normalizeSearch(
    [categoryName, service.name, service.description || '', ...(service.bullets || []).map(bulletText)].join(' '),
  )
  return terms.every((term) => haystack.includes(term))
}

/**
 * True when the match shows without opening the entry (name, description or
 * category). Otherwise the hit is inside "What's included" and the entry
 * should open itself.
 */
export function matchIsVisible(service: SearchableService, categoryName: string, terms: string[]): boolean {
  if (!terms.length) return true
  const haystack = normalizeSearch([categoryName, service.name, service.description || ''].join(' '))
  return terms.every((term) => haystack.includes(term))
}

/**
 * Split `text` into plain and matched runs for highlighting. Matching is
 * case-insensitive on the original text; accent-folded hits that can't be
 * located verbatim are simply left unhighlighted.
 */
export function highlightRuns(text: string, terms: string[]): { text: string; hit: boolean }[] {
  if (!terms.length || !text) return [{ text, hit: false }]
  const escaped = [...terms]
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  // With one capturing group, split() alternates plain, match, plain, …
  return text
    .split(new RegExp(`(${escaped.join('|')})`, 'gi'))
    .map((part, index) => ({ text: part, hit: index % 2 === 1 }))
    .filter((run) => run.text !== '')
}
