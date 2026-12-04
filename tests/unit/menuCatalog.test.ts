import assert from 'node:assert/strict'
import { test } from 'node:test'

import { SERVICE_CATEGORIES } from '../../src/lib/data/services'

// The seed upserts categories by slug and services by name within a category.
test('menu slugs and service names are unique', () => {
  const slugs = SERVICE_CATEGORIES.map((c) => c.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  for (const category of SERVICE_CATEGORIES) {
    const names = category.services.map((s) => s.name)
    assert.equal(new Set(names).size, names.length, `duplicate service in ${category.slug}`)
  }
})

test('Seasonal and Specialty close out the menu', () => {
  const order = [...SERVICE_CATEGORIES].sort((a, b) => a.sortOrder - b.sortOrder).map((c) => c.slug)
  assert.deepEqual(order.slice(-2), ['seasonal', 'specialty'])
})
