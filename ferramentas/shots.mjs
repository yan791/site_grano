// Tira fotos do hero em vários pontos da rolagem.
// node shots.mjs <url> <pasta> [--movel]
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const [url, pasta] = process.argv.slice(2)
const movel = process.argv.includes('--movel')
fs.mkdirSync(pasta, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars'],
})
const page = await browser.newPage()
const erros = []
page.on('console', (m) => m.type() === 'error' && erros.push(m.text()))
page.on('pageerror', (e) => erros.push(e.message))
await page.setViewport(movel ? { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { width: 1440, height: 900 })
await page.goto(url, { waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 3500))
const curso = await page.evaluate(() => document.querySelector('.hero').offsetHeight - innerHeight)
const pontos = [0, 0.08, 0.16, 0.3, 0.42, 0.5, 0.62, 0.72, 0.8, 0.9, 1]
for (const p of pontos) {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(curso * p))
  await new Promise((r) => setTimeout(r, 1300))
  await page.screenshot({ path: `${pasta}/${movel ? 'cel' : 'pc'}-${String(Math.round(p * 100)).padStart(3, '0')}.jpg`, quality: 72, type: 'jpeg' })
}
const largura = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
console.log('largura', largura, 'erros', erros.length ? erros : 'nenhum')
await browser.close()
