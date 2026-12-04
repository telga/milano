#!/usr/bin/env node
/**
 * Bakes the cotton-paper textures into static WebP tiles in public/textures
 * (the same approach as Milano Frisco's plaster, on Flower Mound's stock).
 *
 * The textures are SVG fractal-noise filters. Served as data-URI backgrounds,
 * browsers re-run those filters whenever a new tile of a section is painted —
 * on phones that shows up as a stutter while scrolling. Pre-rendered bitmaps
 * decode once and composite for free. Edit the filters here and re-run
 * `npm run render:textures`.
 *
 *   paper-cockle-*  the sheet's gentle surface ripple, lit from the upper left
 *   paper-fiber-*   fine, slightly directional cotton fibres
 */
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

type Texture = {
  name: string
  width: number
  height: number
  turbulence: string
  /** Diffuse lighting for relief; omitted for flat grain. */
  lighting?: string
  matrix: string
  /** Scales the baked alpha, so a layer needs no opacity of its own. */
  strength?: number
}

const cockle = (light: boolean): Texture => ({
  name: `paper-cockle-${light ? 'light' : 'dark'}`,
  width: 1000,
  height: 1000,
  turbulence: `baseFrequency=".0045 .006" numOctaves="3" seed="23" stitchTiles="stitch"`,
  lighting: `surfaceScale="2.4"><feDistantLight azimuth="225" elevation="58"/>`,
  matrix: light
    ? '0 0 0 0 .42 0 0 0 0 .31 0 0 0 0 .16 -.07 -.07 -.07 0 .19'
    : '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -.09 -.09 -.09 0 .25',
})

const fiber = (light: boolean): Texture => ({
  name: `paper-fiber-${light ? 'light' : 'dark'}`,
  width: 240,
  height: 240,
  // Stretched horizontally, so the grain reads as fibre rather than sand.
  turbulence: `baseFrequency=".75 .2" numOctaves="3" seed="5" stitchTiles="stitch"`,
  matrix: light
    ? '0 0 0 0 .34 0 0 0 0 .25 0 0 0 0 .12 0 0 0 .7 -.22'
    : '0 0 0 0 1 0 0 0 0 .94 0 0 0 0 .84 0 0 0 .7 -.22',
  strength: light ? 0.16 : 0.07,
})

const svg = (t: Texture) => `<svg xmlns="http://www.w3.org/2000/svg" width="${t.width}" height="${t.height}">
  <filter id="p" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" ${t.turbulence}/>
${t.lighting ? `    <feDiffuseLighting lighting-color="#fff" ${t.lighting}</feDiffuseLighting>
` : ''}    <feColorMatrix values="${t.matrix}"/>
  </filter>
  <rect width="100%" height="100%" filter="url(#p)"/>
</svg>`

async function main() {
  const out = path.join(process.cwd(), 'public', 'textures')
  await mkdir(out, { recursive: true })

  for (const texture of [cockle(true), cockle(false), fiber(true), fiber(false)]) {
    const file = path.join(out, `${texture.name}.webp`)
    // The filter's colour is constant; only alpha carries the texture. Keep the
    // alpha exactly (the values are tiny) and lay it over a flat tint so the
    // file holds no noise under transparent pixels.
    const alpha = await sharp(Buffer.from(svg(texture))).extractChannel('alpha').raw().toBuffer()
    if (texture.strength) for (let i = 0; i < alpha.length; i++) alpha[i] = Math.round(alpha[i] * texture.strength)
    const [r, g, b] = texture.matrix.split(' ').map(Number).filter((_, i) => i === 4 || i === 9 || i === 14)
    await sharp({
      create: {
        width: texture.width,
        height: texture.height,
        channels: 3,
        background: { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) },
      },
    })
      .joinChannel(alpha, { raw: { width: texture.width, height: texture.height, channels: 1 } })
      .webp({ lossless: true, effort: 6 })
      .toFile(file)
    console.log(`wrote ${path.relative(process.cwd(), file)}`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
