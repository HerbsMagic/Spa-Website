// Check public pages and discovered detail pages, with real image decoding.
// Usage: node scripts/check-site-images.mjs [baseUrl] [outputDirectory]
import { chromium, expect } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const [base = 'http://localhost:3000', out = 'screenshots/image-audit', ...requested] = process.argv.slice(2)
fs.mkdirSync(out, { recursive: true })
const report = { base, checkedAt: new Date().toISOString(), pages: [], interactions: [] }
const routes = requested.length ? requested : ['', '/procedures', '/programs', '/gift-cards', '/business', '/about', '/herbaura', '/journal', '/specialists', '/contact', '/booking', '/faq', '/testimonials', '/find-your-aura'].map(p => '/en' + p)
const browser = await chromium.launch()
try {
  for (const [viewport, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' })
    await ctx.addInitScript(() => localStorage.setItem('aura-consent', JSON.stringify({ v: '2026-11-v1', id: '00000000-0000-4000-8000-000000000000', analytics: false, marketing: false, externalMedia: false, at: new Date().toISOString() })))
    // Include Georgian examples for the new layouts, too.
    const queue = requested.length ? [...routes] : [...routes, '/ka', '/ka/procedures', '/ka/business', '/ka/gift-cards']
    for (const route of queue) {
      const page = await ctx.newPage()
      const errors = []
      const onError = e => errors.push(String(e))
      page.on('pageerror', onError)
      const result = { viewport, route, errors }
      try {
        const response = await page.goto(base + route, { waitUntil: 'load', timeout: 120000 })
        result.status = response?.status()
        await page.evaluate(() => document.fonts.ready)
        if (result.status !== 200) throw new Error(`HTTP ${result.status}`)
        // Pick one published detail page from each listing; do not guess slugs.
        if (!requested.length && viewport === 'desktop' && /^\/en\/(procedures|programs|journal|specialists)$/.test(route)) {
          const detail = await page.locator(`main a[href^="${route}/"]`).first().getAttribute('href').catch(() => null)
          if (detail && !routes.includes(detail)) { routes.push(detail); queue.push(detail) }
          if (route === '/en/procedures') {
            const facial = await page.locator('main a[href$="/facial-care"]').first().getAttribute('href').catch(() => null)
            if (facial && !routes.includes(facial)) { routes.push(facial); queue.push(facial) }
          }
        }
        const images = page.locator('img')
        result.images = []
        for (const img of await images.all()) {
          if (!(await img.isVisible())) continue
          await img.scrollIntoViewIfNeeded()
          await expect(img).toHaveJSProperty('complete', true, { timeout: 30000 })
          const info = await img.evaluate(async i => { await i.decode(); return { src: i.currentSrc, width: i.naturalWidth } })
          if (!info.width) throw new Error(`Broken image: ${info.src}`)
          result.images.push(info)
        }
        if (['/en', '/en/procedures', '/en/programs', '/en/journal'].includes(route)) {
          const sources = result.images.map(i => {
            const url = new URL(i.src)
            return url.searchParams.get('url') ?? url.pathname
          })
          result.uniqueImages = new Set(sources).size
          if (result.uniqueImages !== sources.length) throw new Error('Repeated image across different content on the same page')
        }
        result.overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
        if (result.overflow > 1) throw new Error(`Horizontal overflow: ${result.overflow}px`)
        const og = await page.locator('meta[property="og:image"]').getAttribute('content')
        if (!og) throw new Error('Missing social preview image')
        await page.evaluate(() => scrollTo(0, 0))
        await page.waitForTimeout(500)
        result.screenshot = `${viewport}-${route.replaceAll('/', '_')}.png`
        await page.screenshot({ path: path.join(out, result.screenshot), fullPage: true })
        if (route === '/en/procedures') {
          await page.getByRole('button', { name: 'Face', exact: true }).click()
          await expect(page).toHaveURL(/category=face/)
          await expect(page.locator('.proc-row')).toHaveCount(1)
          await expect(page.locator('.proc-thumbnail img')).toHaveAttribute('src', /facial/)
          await page.locator('.proc-actions button').click()
          await expect(page.locator('.compare-tray')).toBeVisible()
          report.interactions.push(`${viewport}: facial filter, matching thumbnail, compare tray`)
        }
        if (route === '/en/gift-cards') {
          await expect(page.locator('.gift-art img')).toHaveCount(1)
          const choice = page.locator('.value-option').nth(1)
          const amount = await choice.locator('span').textContent()
          await choice.click()
          await expect(page.locator('.gift-preview .amount')).toHaveCount(1)
          await expect(page.locator('.gift-preview .amount')).toHaveText(amount.trim())
          report.interactions.push(`${viewport}: gift preview artwork loaded; denomination updates preview`)
        }
      } catch (e) { errors.push(String(e)) }
      page.off('pageerror', onError)
      await page.close()
      report.pages.push(result)
      fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2))
      console.log(`${viewport} ${route}: HTTP ${result.status}, images=${result.images?.length ?? 0}, overflow=${result.overflow}, errors=${errors.length}${errors.length ? ' ' + errors.join(' | ') : ''}`)
    }
    await ctx.close()
  }
} finally { await browser.close() }
const failures = report.pages.filter(p => p.errors.length)
console.log(`${report.pages.length} page/viewport checks; ${failures.length} failures`)
if (failures.length) process.exitCode = 1
