import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { withRetry } from '../../src/lib/abc-booking/client.ts'

describe('ABC read retry', () => {
  it('retries a dropped connection and returns the next answer', async () => {
    let calls = 0
    const result = await withRetry(async () => {
      calls += 1
      if (calls < 3) throw new TypeError('fetch failed')
      return 'ok'
    })
    assert.equal(result, 'ok')
    assert.equal(calls, 3)
  })

  it('gives up after three tries', async () => {
    let calls = 0
    await assert.rejects(
      withRetry(async () => {
        calls += 1
        throw new TypeError('fetch failed')
      }),
    )
    assert.equal(calls, 3)
  })
})
