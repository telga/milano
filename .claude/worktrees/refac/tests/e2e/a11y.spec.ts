import { expect, test, type Page } from '@playwright/test'

/**
 * Locks in the accessibility floor established by the design refactor.
 *
 * These assertions are computed from live rendered styles rather than read out
 * of the token file: the point is to catch a regression introduced anywhere
 * downstream of the tokens — an inline style, a one-off utility, or a
 * component that quietly reintroduces `text-[10px]`.
 */

const PUBLIC_ROUTES = ['/', '/about', '/services', '/gallery', '/contact'] as const

type AuditResult = {
  smallText: string[]
  lowContrast: string[]
  smallTargets: string[]
}

/**
 * Runs in the browser and collects every offending element rather than the
 * first, so one failure shows the whole surface to fix in a single pass.
 *
 * Passed to `page.evaluate` as a function, not a string: evaluating a string
 * returns the function object itself rather than calling it.
 */
function audit(page: Page): Promise<AuditResult> {
  return page.evaluate(() => {
    type Rgb = { r: number; g: number; b: number; a: number }

    const parseRgb = (s: string): Rgb | null => {
      const m = s.match(/rgba?\(([^)]+)\)/)
      if (!m) return null
      const p = m[1].split(',').map((v) => parseFloat(v.trim()))
      return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }
    }
    const lin = (c: number) => {
      const v = c / 255
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
    }
    const lum = (c: Rgb) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b)
    const ratio = (a: Rgb, b: Rgb) => {
      const l1 = lum(a)
      const l2 = lum(b)
      const hi = l1 > l2 ? l1 : l2
      const lo = l1 > l2 ? l2 : l1
      return (hi + 0.05) / (lo + 0.05)
    }
    const over = (fg: Rgb, bg: Rgb): Rgb => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
      a: 1,
    })

    // Walk ancestors until an opaque background is found, composing any
    // translucent layers back down so the result is what the eye sees.
    const effectiveBg = (el: Element): Rgb => {
      const layers: Rgb[] = []
      let node: Element | null = el
      while (node && node !== document.documentElement) {
        const bg = parseRgb(getComputedStyle(node).backgroundColor)
        if (bg && bg.a > 0) {
          layers.push(bg)
          if (bg.a === 1) break
        }
        node = node.parentElement
      }
      let base: Rgb = { r: 255, g: 255, b: 255, a: 1 }
      const rootBg = parseRgb(getComputedStyle(document.body).backgroundColor)
      if (rootBg && rootBg.a === 1) base = rootBg
      for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base)
      return base
    }

    const describe = (el: Element) => {
      const cls =
        typeof el.className === 'string' && el.className.trim()
          ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.')
          : ''
      return `${el.tagName.toLowerCase()}${cls} :: "${(el.textContent || '').trim().slice(0, 40)}"`
    }

    const hasOwnText = (el: Element) =>
      Array.from(el.childNodes).some(
        (n) => n.nodeType === 3 && (n.textContent || '').trim().length > 0,
      )

    // Text sitting on a photo has no CSS background to measure against, so it
    // is skipped rather than guessed at — a wrong number is worse than none.
    const overImage = (el: Element) => {
      let node: Element | null = el
      while (node && node !== document.body) {
        if (node.querySelector(':scope > img')) return true
        const bgImg = getComputedStyle(node).backgroundImage
        if (bgImg && bgImg !== 'none') return true
        node = node.parentElement
      }
      return false
    }

    const smallText: string[] = []
    const lowContrast: string[] = []
    const smallTargets: string[] = []

    for (const el of Array.from(document.querySelectorAll('main *, header *, footer *'))) {
      const cs = getComputedStyle(el)
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0)
        continue
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      if (!hasOwnText(el)) continue
      // aria-hidden content is deliberately outside the accessible experience.
      // The seal badge is the case in point: an emblem whose micro-lettering is
      // an image of text, which WCAG exempts as a logotype.
      if (el.closest('[aria-hidden="true"]')) continue

      const size = parseFloat(cs.fontSize)
      const weight = parseInt(cs.fontWeight, 10) || 400

      if (size < 12) smallText.push(`${describe(el)} @ ${size}px`)

      if (overImage(el)) continue

      const fg = parseRgb(cs.color)
      if (!fg) continue
      const bg = effectiveBg(el)
      const composed = fg.a < 1 ? over(fg, bg) : fg
      const r = ratio(composed, bg)
      // WCAG AA: 3:1 at >=18.66px or bold >=14px, otherwise 4.5:1.
      const large = size >= 18.66 || (weight >= 700 && size >= 14)
      const need = large ? 3 : 4.5
      if (r < need) {
        lowContrast.push(`${describe(el)} @ ${size}px ${r.toFixed(2)}:1 (needs ${need}:1)`)
      }
    }

    // Site chrome only. Links inside running prose are legitimately inline and
    // are not held to the 44px control minimum.
    const controls = document.querySelectorAll(
      'header a, header button, footer a, nav a, nav button, main button',
    )
    for (const el of Array.from(controls)) {
      const cs = getComputedStyle(el)
      if (cs.display === 'none' || cs.visibility === 'hidden') continue
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      if (rect.height < 44) smallTargets.push(`${describe(el)} @ ${Math.round(rect.height)}px tall`)
    }

    return { smallText, lowContrast, smallTargets }
  })
}

/** The announcement popup overlays content; dismiss it before auditing. */
async function dismissPopup(page: Page) {
  const dialog = page.locator('[role="dialog"]')
  await dialog.waitFor({ state: 'visible', timeout: 3000 }).catch(() => null)
  if (await dialog.isVisible().catch(() => false)) {
    await page.keyboard.press('Escape').catch(() => null)
    await dialog.waitFor({ state: 'detached', timeout: 3000 }).catch(() => null)
  }
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`accessibility — ${scheme} mode`, () => {
    test.use({ colorScheme: scheme })

    for (const route of PUBLIC_ROUTES) {
      test(`${route} meets contrast, type-size and target minimums`, async ({ page }) => {
        test.slow()
        await page.goto(route)
        await dismissPopup(page)
        const { smallText, lowContrast, smallTargets } = await audit(page)

        expect(
          lowContrast,
          `Contrast below WCAG AA on ${route} (${scheme}):\n${lowContrast.join('\n')}`,
        ).toEqual([])
        expect(
          smallText,
          `Text under 12px on ${route} (${scheme}):\n${smallText.join('\n')}`,
        ).toEqual([])
        expect(
          smallTargets,
          `Controls under 44px tall on ${route} (${scheme}):\n${smallTargets.join('\n')}`,
        ).toEqual([])
      })
    }
  })
}

test.describe('accessibility — structure', () => {
  test('hero photo is present on a phone viewport', async ({ page }) => {
    // Regression guard: the hero image was previously hidden below lg, leaving
    // phone visitors a text-only hero on a site whose pitch is the work.
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await dismissPopup(page)
    // The hero renders both a desktop and a mobile image node, one of which is
    // display:none at any width — so assert that *some* image is visible here,
    // not that the first in document order is.
    const heroImages = page.locator('section').first().locator('img')
    expect(await heroImages.count()).toBeGreaterThan(0)
    await expect(heroImages.locator('visible=true').first()).toBeVisible()
  })

  test('active nav link is marked by more than colour', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/about')
    await dismissPopup(page)
    const active = page.getByRole('navigation', { name: 'Main' }).locator('[aria-current="page"]')
    await expect(active).toHaveCount(1)
    const borderWidth = await active.evaluate((el) => getComputedStyle(el).borderBottomWidth)
    expect(parseFloat(borderWidth)).toBeGreaterThan(0)
  })

  test('every interactive control has an accessible name', async ({ page }) => {
    await page.goto('/')
    await dismissPopup(page)
    const unnamed = await page.evaluate(() => {
      const bad: string[] = []
      for (const el of document.querySelectorAll('button, a[href]')) {
        const cs = getComputedStyle(el)
        if (cs.display === 'none' || cs.visibility === 'hidden') continue
        // A control wrapping only an image is named by that image's alt text,
        // so alt counts toward the accessible name alongside text content.
        const imgAlt = Array.from(el.querySelectorAll('img'))
          .map((img) => img.getAttribute('alt') || '')
          .join(' ')
        const name = (
          el.getAttribute('aria-label') ||
          el.getAttribute('title') ||
          el.textContent ||
          imgAlt ||
          ''
        ).trim()
        if (!name) bad.push(el.tagName.toLowerCase() + ' ' + (el.className || ''))
      }
      return bad
    })
    expect(unnamed, `Controls with no accessible name:\n${unnamed.join('\n')}`).toEqual([])
  })

  test('keyboard focus is visible on the primary call to action', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await dismissPopup(page)
    const cta = page.locator('header').getByRole('link', { name: /Book Now/i }).first()
    await cta.focus()
    const focus = await cta.evaluate((el) => {
      const cs = getComputedStyle(el)
      return { width: cs.outlineWidth, style: cs.outlineStyle, ring: cs.boxShadow }
    })
    const hasOutline = parseFloat(focus.width) > 0 && focus.style !== 'none'
    const hasRing = focus.ring !== 'none' && focus.ring !== ''
    expect(hasOutline || hasRing).toBeTruthy()
  })
})
