import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { parseAbcCatalog, toBookingMenu } from '../../src/lib/abc-booking/catalog.ts'
import type { AbcService } from '../../src/lib/abc-booking/types.ts'

function svc(category: string, categoryIndex: number, name: string, index: number, price: number | null, showPrice = true): AbcService {
  return {
    id: `${category.toLowerCase()}::${name.toLowerCase()}::${index}`,
    category,
    categoryKey: category.toLowerCase(),
    categoryIndex,
    name,
    originalName: name.toLowerCase(),
    noEveryone: false,
    price,
    durationMinutes: 20,
    showPrice,
    index,
  }
}

describe('toBookingMenu', () => {
  it("keeps ABC's names and order, and only ABC's visible prices", () => {
    const { services, categories } = toBookingMenu([
      svc('Manicure Service', 0, 'Classic Manicure', 0, 30),
      svc('Manicure Service', 0, 'Nail Art', 6, 0),
      svc('Manicure Service', 0, 'Acrylic Remove W/service', 21, 10, false),
      svc('Pedicure Service', 1, 'Classic Pedicure', 0, 35),
    ])
    assert.deepEqual(categories, ['Manicure Service', 'Pedicure Service'])
    assert.deepEqual(
      services.map((s) => [s.name, s.price]),
      [['Classic Manicure', 30], ['Nail Art', null], ['Acrylic Remove W/service', null], ['Classic Pedicure', 35]],
    )
  })
})

describe('parseAbcCatalog showPrice', () => {
  it('shows a price unless ABC explicitly turns "show price" off', () => {
    const services = parseAbcCatalog({
      manicure: {
        init: 'MANI',
        index: 0,
        'herbal manicure': { price: 55, onbooking_showprice: true, index: 0 },
        'christmas manicure': { price: 50, index: 1 }, // flag missing: ABC's page shows $50
        'hidden manicure': { price: 40, onbooking_showprice: false, index: 2 },
      },
    })
    assert.deepEqual(
      toBookingMenu(services).services.map((s) => [s.name, s.price]),
      [['Herbal Manicure', 55], ['Christmas Manicure', 50], ['Hidden Manicure', null]],
    )
  })
})
