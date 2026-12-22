// Renders product and ingredient stills from the dev-only studio route.
// Usage: npm run dev, then: node scripts/shoot.mjs <outDir> <id[,id]> [w] [h] [extraQuery]
import puppeteer from 'puppeteer-core'
import sharp from 'sharp'
import fs from 'node:fs'

const [, , out, ids, w = '900', h = '1200', extra = ''] = process.argv
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
fs.mkdirSync(out, { recursive: true })
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
// Glass has no meaningful alpha of its own, so cut-outs take colour from a dark-backed pass
// and their silhouette from a transparent one.
const key = async (colorPng, alphaPng) => {
  const { data, info } = await sharp(colorPng).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const mask = await sharp(alphaPng).ensureAlpha().raw().toBuffer()
  for (let i = 3; i < data.length; i += 4) data[i] = Math.min(255, mask[i] * 1.7)
  return sharp(data, { raw: info }).trim({ threshold: 1 }).extend({ top: 24, bottom: 24, left: 24, right: 24, background: { r: 0, g: 0, b: 0, alpha: 0 } })
}

for (const id of ids.split(',')) {
  let color
  const cut = extra.includes('cut')
  for (const pass of cut ? ['&bg=1c100d', ''] : ['']) {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.log(id, 'ERR', String(e).slice(0, 300)))
  page.on('console', (m) => m.type() === 'error' && console.log(id, m.text().slice(0, 400)))
  await page.setViewport({ width: +w, height: +h })
  await page.goto(`${process.env.BASE ?? 'http://localhost:5173'}/?studio=${id}${extra}${pass}`)
  try {
    await page.waitForFunction(() => document.title === 'shot', { timeout: 40000 })
    const png = await page.screenshot({ omitBackground: true })
    if (pass) { color = png; await page.close(); continue }
    await (cut ? await key(color, png) : sharp(png)).webp({ quality: 84, alphaQuality: 90 }).toFile(`${out}/${id}.webp`)
  } catch (e) { console.log(id, 'failed', e.message) }
  await page.close()
  }
}
await browser.close()
