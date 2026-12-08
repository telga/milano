import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import {
  highlightRuns,
  matchIsVisible,
  normalizeSearch,
  searchTerms,
  serviceMatches,
} from '../../src/lib/serviceSearch.ts'

const pedicure = {
  name: 'Deluxe Spa Pedicure',
  description: 'A soothing botanical ritual.',
  bullets: [{ text: 'Sea salt soak' }, { text: 'Hot stone massage' }],
}

describe('normalizeSearch', () => {
  it('lowercases, folds accents and collapses whitespace and punctuation', () => {
    assert.equal(normalizeSearch('  Gel-X   Extension  '), 'gel x extension')
    assert.equal(normalizeSearch('Crème  Brûlée'), 'creme brulee')
    assert.equal(normalizeSearch("Kid's"), 'kid s')
  })

  it('yields no terms for blank queries', () => {
    assert.deepEqual(searchTerms('   '), [])
    assert.deepEqual(searchTerms('\t\n'), [])
  })
})

describe('serviceMatches', () => {
  it('matches name, description, inclusions and category, case-insensitively', () => {
    assert.ok(serviceMatches(pedicure, 'Pedicure', searchTerms('DELUXE')))
    assert.ok(serviceMatches(pedicure, 'Pedicure', searchTerms('botanical')))
    assert.ok(serviceMatches(pedicure, 'Pedicure', searchTerms('hot  stone')))
    assert.ok(serviceMatches(pedicure, 'Gel Pedicure', searchTerms('gel')))
  })

  it('requires every term', () => {
    assert.ok(serviceMatches(pedicure, 'Pedicure', searchTerms('deluxe massage')))
    assert.ok(!serviceMatches(pedicure, 'Pedicure', searchTerms('deluxe acrylic')))
  })

  it('accepts plain-string bullets and missing fields', () => {
    assert.ok(serviceMatches({ name: 'Polish change', bullets: ['Cuticle care'] }, 'Manicure', searchTerms('cuticle')))
    assert.ok(serviceMatches({ name: 'Polish change', description: null, bullets: null }, 'Manicure', searchTerms('polish')))
  })

  it('matches everything when the query is empty', () => {
    assert.ok(serviceMatches(pedicure, 'Pedicure', []))
  })
})

describe('matchIsVisible', () => {
  it('is false when the hit is only inside the inclusions', () => {
    assert.ok(!matchIsVisible(pedicure, 'Pedicure', searchTerms('sea salt')))
    assert.ok(matchIsVisible(pedicure, 'Pedicure', searchTerms('botanical')))
    assert.ok(matchIsVisible(pedicure, 'Pedicure', []))
  })
})

describe('highlightRuns', () => {
  it('marks matched runs and keeps the original casing', () => {
    assert.deepEqual(highlightRuns('Hot Stone massage', ['stone']), [
      { text: 'Hot ', hit: false },
      { text: 'Stone', hit: true },
      { text: ' massage', hit: false },
    ])
  })

  it('escapes regex characters and returns plain text without terms', () => {
    assert.deepEqual(highlightRuns('a+b', []), [{ text: 'a+b', hit: false }])
    assert.equal(highlightRuns('Spa (deluxe)', ['deluxe']).filter((r) => r.hit).length, 1)
  })
})
