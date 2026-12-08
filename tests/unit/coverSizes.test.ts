import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { coverSizes } from '../../src/lib/media.ts'
import type { Media } from '../../src/payload-types.ts'

const photo = (width: number, height: number) => ({ id: 1, alt: '', width, height }) as Media

describe('coverSizes', () => {
  it('widens every breakpoint when a landscape photo fills a portrait frame', () => {
    assert.equal(
      coverSizes('(max-width:1024px) 90vw, 40vw', photo(1600, 900), 4 / 5),
      '(max-width:1024px) calc(90vw * 2.22), calc(40vw * 2.22)',
    )
  })

  it('leaves sizes alone when the photo is no wider than the frame', () => {
    assert.equal(coverSizes('25vw', photo(900, 1200), 4 / 5), '25vw')
  })

  it('widens a photo that already fits when the frame zooms it', () => {
    assert.equal(coverSizes('25vw', photo(900, 1200), 3 / 4, 1.15), 'calc(25vw * 1.15)')
  })

  it('leaves sizes alone without known dimensions', () => {
    assert.equal(coverSizes('25vw', null, 4 / 5), '25vw')
    assert.equal(coverSizes('25vw', { id: 1, alt: '' } as Media, 4 / 5), '25vw')
  })
})
