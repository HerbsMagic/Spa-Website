// Lists elements wider than the viewport: node scripts/find-overflow.mjs <url> [width]
import { chromium } from '@playwright/test'
const [url, width = '390'] = process.argv.slice(2)
const b = await chromium.launch()
const p = await (await b.newContext({ viewport: { width: Number(width), height: 844 } })).newPage()
await p.goto(url, { waitUntil: 'load', timeout: 300000 })
await p.waitForTimeout(2500)
const found = await p.evaluate(() => {
  const vw = document.documentElement.clientWidth
  const out = []
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect()
    if (r.right > vw + 1 && r.width > 0) out.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 50)} right=${Math.round(r.right)} text="${(el.textContent || '').trim().slice(0, 40)}"`)
  }
  return out.slice(0, 15)
})
console.log(found.join('\n') || 'none')
await b.close()
