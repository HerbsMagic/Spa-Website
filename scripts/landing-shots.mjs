// Visual QA for the interactive landing page: node scripts/landing-shots.mjs <baseUrl> <outDir> [locale]
import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const [base = 'http://localhost:3000', out = 'screenshots', locale = 'en'] = process.argv.slice(2)
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] })
const errors = []

for (const [name, w, h] of [
  ['desktop', 1440, 900],
  ['mobile', 390, 844],
]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: name === 'mobile' })
  await ctx.addInitScript(() => localStorage.setItem('aura-consent', JSON.stringify({ v: '2026-11-v1', id: '00000000-0000-4000-8000-000000000002', analytics: false, marketing: false, externalMedia: false, at: new Date().toISOString() })))
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(`${name}: ${e}`))
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text().slice(0, 160)}`))
  await page.goto(`${base}/${locale}`, { waitUntil: 'load', timeout: 300000 })
  await page.waitForTimeout(2500)
  const shot = (n) => page.screenshot({ path: path.join(out, `${locale}-${name}-${n}.png`) })
  await shot('1-hero')

  const btn = page.locator('.breathe-btn')
  const box = await btn.boundingBox()
  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2
  for (let i = 0; i < 3; i++) {
    await page.mouse.move(cx, cy)
    await page.mouse.down()
    await page.waitForTimeout(i === 0 ? 2200 : 4300)
    if (i === 0) {
      await shot('2-inhale')
      await page.waitForTimeout(2100)
    }
    await page.mouse.up()
    await page.waitForTimeout(3300)
  }
  await page.waitForTimeout(700)
  await shot('3-breathe-done')

  await page.locator('#discover').scrollIntoViewIfNeeded()
  await page.waitForTimeout(600)
  await shot('4-quiz-intro')
  await page.locator('.quiz-panel .btn-gold').click()
  await page.waitForTimeout(500)
  await page.locator('.quiz-option').nth(2).click()
  await page.waitForTimeout(1200)
  await shot('5-quiz-step2')
  await page.locator('.quiz-option').nth(1).click()
  await page.waitForTimeout(900)
  await page.locator('.quiz-option').nth(1).click()
  await page.waitForTimeout(1400)
  await shot('6-quiz-result')

  await page.locator('.gift-home').scrollIntoViewIfNeeded()
  await page.waitForTimeout(800)
  if (name === 'desktop') {
    const card = await page.locator('.tilt-card').boundingBox()
    await page.mouse.move(card.x + card.width * 0.85, card.y + card.height * 0.2)
    await page.waitForTimeout(700)
  }
  await page.locator('.tilt-values .chip').last().click()
  await page.waitForTimeout(700)
  await shot('7-gift')
  await page.locator('.rail').scrollIntoViewIfNeeded()
  await page.waitForTimeout(600)
  await shot('8-rail')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  console.log(`${name}: overflow=${overflow}px`)
  await ctx.close()
}
await browser.close()
console.log(errors.length ? `ERRORS:\n${errors.join('\n')}` : 'no console errors')
