// Foto que aparece quando o link do site é enviado no WhatsApp, Instagram etc. (1200x630).
// É a própria capa do site, sem os botões do menu e sem o aviso de aberto/fechado.
// Com o site rodando (dentro de site/: npm run dev ou npm run preview):
//   node ferramentas/og.mjs http://localhost:5173/
// Sai em site/public/og.jpg. Outro Chrome: CHROME=/caminho/do/chrome node ferramentas/og.mjs ...
import puppeteer from 'puppeteer-core'
import path from 'node:path'
import fs from 'node:fs'

const url = process.argv[2] ?? 'http://localhost:5173/'
const destino = path.join(import.meta.dirname, '..', 'site', 'public', 'og.jpg')
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--hide-scrollbars', '--no-sandbox'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 })
await page.goto(url, { waitUntil: 'networkidle0' })
await page.addStyleTag({ content: '.topo__links, .topo__direita, .capa__detalhe, .corpo { visibility: hidden !important }' })
// espera a entrada da capa terminar (letras, zoom da foto)
await page.waitForSelector('html.pronto')
await new Promise((r) => setTimeout(r, 4000))
await page.screenshot({ path: destino, type: 'jpeg', quality: 84 })
await browser.close()
console.log(destino, Math.round(fs.statSync(destino).size / 1024), 'KB')
