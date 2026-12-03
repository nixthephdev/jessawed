import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
import { createServer, preview } from 'vite'

const browserPaths = [
  process.env.CHROME_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].filter(path => path && existsSync(path))
assert(browserPaths.length, 'Set CHROME_PATH to a local Chrome or Edge executable.')

const output = '.impeccable/review'
mkdirSync(output, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4179, strictPort: true } })
let browser
let fixtureServer
try {
  browser = await puppeteer.launch({ executablePath: browserPaths[0], headless: true })
  const url = 'http://127.0.0.1:4179/'
  for (const [width, height] of [[320, 640], [390, 844], [844, 390], [1440, 900]]) {
    const page = await browser.newPage()
    await page.setViewport({ width, height, hasTouch: width < 700, isMobile: width < 700 })
    await page.goto(url, { waitUntil: 'networkidle0' })
    const cover = await page.$eval('.cover', el => el.scrollWidth === el.clientWidth)
    assert(cover, `Cover has horizontal overflow at ${width}px`)
    const nameFits = await page.$eval('.cover h1', heading => {
      const range = document.createRange()
      range.selectNodeContents(heading)
      const box = range.getBoundingClientRect()
      return box.left >= 0 && box.right <= document.documentElement.clientWidth + 1
    })
    assert(nameFits, `Names clip at ${width}px`)
    if (width === 390 || width === 1440) {
      await page.screenshot({ path: `${output}/cover-${width}.png` })
    }
    if (width === 390) {
      assert(await page.$eval('audio', audio => audio.paused && audio.currentTime === 0))
      await page.tap('.envelope-hit-area')
      await page.waitForFunction(() => {
        const flap = document.querySelector('.envelope__flap')
        const card = document.querySelector('.envelope-card')
        return flap?.style.transform.includes('rotateX') && card?.style.transform.includes('translateY')
      })
    } else {
      await page.keyboard.press('Tab')
      assert(await page.$eval('.cover .button--light', el => document.activeElement === el && el.matches(':focus-visible')))
      await page.keyboard.press(width === 320 ? 'Space' : 'Enter')
    }
    await page.waitForFunction(() => document.activeElement?.tagName === 'MAIN')
    if (width === 390 || width === 1440) {
      await page.waitForFunction(() => document.querySelector('audio')?.currentTime > 0)
    }
    if (width === 390) {
      await page.tap('button[aria-label="Pause music"]')
      await page.waitForFunction(() => document.querySelector('audio')?.paused)
      await page.waitForSelector('button[aria-label="Play music"]')
      await page.tap('button[aria-label="Play music"]')
      await page.waitForFunction(() => document.querySelector('audio')?.paused === false)
    }
    await page.waitForFunction(() => document.querySelector('.portrait-image')?.naturalWidth > 0)
    assert(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth))
    assert(await page.$eval('.portrait-image', el => el.getBoundingClientRect().height > 300))
    if (width === 390 || width === 1440) {
      await page.screenshot({ path: `${output}/invitation-${width}.png`, fullPage: true })
    }
    await page.close()
  }

  const reduced = await browser.newPage()
  await reduced.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true })
  await reduced.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  await reduced.goto(url, { waitUntil: 'networkidle0' })
  await reduced.click('.cover .button--light')
  await reduced.waitForFunction(() => document.activeElement?.tagName === 'MAIN', { timeout: 900 })
  await reduced.waitForFunction(() => document.querySelector('audio')?.currentTime > 0)
  console.log('Passed MP3 playback from envelope touch and keyboard opening, pause and resume, and playback with reduced motion.')
  console.log('Passed cover and invitation layout at 320, 390, 844, and 1440px, touch and keyboard opening, focus transfer, reduced motion, and rendered botanical artwork.')

  fixtureServer = await createServer({
    server: { host: '127.0.0.1', port: 4180, strictPort: true },
    plugins: [{
      name: 'test-portrait-config',
      enforce: 'pre',
      transform(source, id) {
        if (!id.endsWith('/src/weddingConfig.ts')) return
        return source.replace(/photoPath: '[^']*'/, "photoPath: '/__test-portrait.svg'")
      },
    }],
  })
  await fixtureServer.listen()
  await reduced.setRequestInterception(true)
  let simulateFailure = false
  reduced.on('request', request => {
    if (!request.url().endsWith('/__test-portrait.svg')) return request.continue()
    if (simulateFailure) return request.respond({ status: 404 })
    return request.respond({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="180"><rect width="120" height="180" fill="#782038"/></svg>',
    })
  })
  const fixtureUrl = 'http://127.0.0.1:4180/'
  await reduced.goto(fixtureUrl, { waitUntil: 'networkidle0' })
  await reduced.click('.cover .button--light')
  await reduced.waitForFunction(() => {
    const img = document.querySelector('.portrait-image')
    return img?.naturalWidth === 120 && getComputedStyle(img).objectPosition === '50% 38%'
  })
  const frameHeight = await reduced.$eval('.portrait-frame', el => el.getBoundingClientRect().height)
  simulateFailure = true
  await reduced.reload({ waitUntil: 'networkidle0' })
  await reduced.click('.cover .button--light')
  await reduced.waitForFunction(() => {
    const img = document.querySelector('.portrait-image')
    return img?.src.endsWith('/botanical-placeholder.png') && img.naturalWidth > 0
  })
  assert.equal(await reduced.$eval('.portrait-frame', el => el.getBoundingClientRect().height), frameHeight)
  console.log('Passed configured image decoding, focal positioning, HTTP 404 fallback, and unchanged frame size.')
} finally {
  await browser?.close()
  await fixtureServer?.close()
  server.httpServer.closeAllConnections()
  server.httpServer.close()
}
