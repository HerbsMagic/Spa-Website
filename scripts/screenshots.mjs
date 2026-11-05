// Visual QA helper: node scripts/screenshots.mjs <baseUrl> <outDir> [paths...]
// Captures full-page screenshots at mobile and desktop widths and reports
// console errors and horizontal overflow per page.
import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const [base = 'http://localhost:3000', out = 'screenshots', ...paths] = process.argv.slice(2)
const routes = paths.length ? paths : ['/en', '/ka']
const widths = [
  ['mobile', 390, 844],
  ['desktop', 1440, 900],
]
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
for (const [name, w, h] of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'no-preference' })
  // Dismiss consent so it does not cover screenshots (choice = reject non-essential).
  await ctx.addInitScript(() => {
    localStorage.setItem('aura-consent', JSON.stringify({ v: '2026-11-v1', id: '00000000-0000-4000-8000-000000000000', analytics: false, marketing: false, externalMedia: false, at: new Date().toISOString() }))
  })
  const page = await ctx.newPage()
  for (const r of routes) {
    const errors = []
    page.removeAllListeners('console')
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)))
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)))
    const res = await page.goto(base + r, { waitUntil: 'load', timeout: 300000 })
    await page.waitForTimeout(2200)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    const file = path.join(out, `${name}${r.replace(/[^\w]+/g, '_') || '_root'}.png`)
    await page.screenshot({ path: file, fullPage: true })
    console.log(`${name} ${res?.status()} ${r} overflow=${overflow}px errors=${errors.length}${errors.length ? ' :: ' + errors.join(' | ') : ''}`)
  }
  await ctx.close()
}
await browser.close()
