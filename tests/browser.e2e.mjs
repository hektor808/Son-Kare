import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { tsImport } from 'tsx/esm/api'

const url = process.env.SON_KARE_TEST_URL ?? 'http://127.0.0.1:3000/'
const systemBrowser = existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined
let browser
before(async () => {
  browser = await chromium.launch({ executablePath: process.env.SON_KARE_CHROMIUM ?? systemBrowser })
})
after(async () => { await browser?.close() })

const cell = (page, row, col) => page.locator(`[data-cell="${row},${col}"]`)
const button = (page, name) => page.getByRole('button', { name, exact: true })
const person = (page, name) => page.locator('.person-picker').getByRole('button', { name, exact: true })
const feedback = page => page.locator('.feedback')
const detail = page => page.locator('.plan-detail')

async function openFile(page, id, name) {
  await button(page, 'Vaka defteri').first().click()
  await page.locator('.case-file').filter({ hasText: name }).click()
  await page.getByRole('heading', { name, exact: true }).waitFor()
  assert.match(await page.locator('.case-index').innerText(), new RegExp(id))
}

async function checkAccusation(page, name, tap = false) {
  const action = tap ? 'tap' : 'click'
  await button(page, 'Suçla')[action]()
  await page.getByRole('dialog').locator('label').filter({ hasText: name })[action]()
  await button(page, 'Suçlamayı doğrula')[action]()
}

test('touch plays the guide from its first candidate through the proof and next file', async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    await page.goto(url)
    assert.equal(await person(page, 'Lale').getAttribute('aria-pressed'), 'true')
    assert.equal(await button(page, 'Not al').getAttribute('aria-pressed'), 'true')
    assert.match(await page.locator('.lesson').innerText(), /İkinci satırda hangi karelerde/)
    await cell(page, 2, 1).tap()
    assert.match(await cell(page, 2, 1).getAttribute('aria-label'), /Adaylar: Lale/)
    assert.equal(await page.locator('.occupant, .resolution, .hinted').count(), 0)

    await button(page, '10 engeli işaretle').tap()
    assert.equal(await page.locator('.physical-cross').count(), 10)
    assert.match(await page.locator('.lesson').innerText(), /bu satırı kullanamazsa/)
    await person(page, 'Nihat').tap()
    await button(page, 'Yerleştir').tap()
    await cell(page, 4, 4).tap()
    assert.match(await page.locator('.lesson').innerText(), /4\. sütun kapandı/)
    await person(page, 'Lale').tap()
    await cell(page, 2, 1).tap()
    assert.match(await page.locator('.lesson').innerText(), /Dört karenin üçü engelli/)
    await button(page, 'Suçla').tap()
    const placementDialog = page.getByRole('dialog', { name: 'Yerleşimi tamamla' })
    assert.match(await placementDialog.innerText(), /yerleştir/)
    assert.equal(await placementDialog.locator('p > strong').first().innerText(), 'Ekin')
    assert.equal(await placementDialog.getByRole('radio').count(), 0)
    await button(page, 'Plana git').tap()
    await page.locator('button:focus').filter({ hasText: 'Yerleştir' }).waitFor()
    await person(page, 'Ekin, Kurban').tap()
    await cell(page, 1, 3).tap()
    assert.match(await page.locator('.lesson').innerText(), /kim vardı/)
    await checkAccusation(page, 'Lale', true)
    assert.match(await page.locator('.accuse-error').innerText(), /doğrulanmadı/)
    assert.equal(await page.locator('.occupant').count(), 3)
    await button(page, 'Plana dön').tap()
    await person(page, 'Nihat').tap()
    await button(page, 'Suçla').tap()
    assert.equal(await page.getByRole('dialog').getByRole('radio', { name: /Nihat/ }).isChecked(), true)
    await button(page, 'Suçlamayı doğrula').tap()
    await page.getByText('Dosya kapandı', { exact: true }).first().waitFor()
    assert.equal(await page.locator('.identified').count(), 2)
    assert.equal(await page.locator('.cell.muted').count(), 8)
    await button(page, 'Çözümü adım adım incele').tap()
    assert.match(await page.locator('.proof-step').innerText(), /İfadeler ve zemin/)
    await button(page, 'Sonraki adım').tap()
    assert.match(await page.locator('.proof-step').innerText(), /elenir/)
    await button(page, 'Pencereyi kapat').tap()
    await button(page, 'Sonraki vaka').tap()
    assert.equal(await page.locator('h1').innerText(), 'Son Seans')
    await page.reload()
    assert.equal(await page.locator('h1').innerText(), 'Son Seans')
    await button(page, 'Vaka defteri').click()
    assert.equal(await page.locator('.film-strip .exposed').count(), 1)
    assert.match(await page.locator('.case-file').first().innerText(), /Çözüldü/)
  } finally { await context.close() }
})

test('keyboard plays a full file using one tab stop for the board and native dialog controls', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } })
  try {
    const page = await context.newPage()
    await page.goto(url)
    await button(page, 'Vaka defteri').press('Enter')
    await page.locator('.case-file').filter({ hasText: 'Son Seans' }).press('Enter')
    await button(page, 'Yerleştir').press('Enter')
    await page.keyboard.press('Tab')
    await cell(page, 1, 1).focus()
    async function move(directions) {
      for (const direction of directions) await page.keyboard.press(direction)
      await page.keyboard.press('Space')
    }
    await move(['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight'])
    assert.match(await detail(page).innerText(), /\(4,3\)/)
    await person(page, 'Murat').press('Enter')
    await cell(page, 4, 3).focus()
    await move(['ArrowUp', 'ArrowLeft', 'ArrowLeft'])
    await person(page, 'Aslı').press('Enter')
    await cell(page, 3, 1).focus()
    await move(['ArrowUp', 'ArrowUp', 'ArrowRight', 'ArrowRight', 'ArrowRight'])
    await person(page, 'Cevdet, Kurban').press('Enter')
    await cell(page, 1, 4).focus()
    await move(['ArrowDown', 'ArrowLeft', 'ArrowLeft'])
    assert.equal(await page.locator('.plan button[tabindex="0"]').count(), 1)
    await button(page, 'Suçla').press('Enter')
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog').count(), 0)
    await button(page, 'Suçla').press('Enter')
    await page.getByRole('radio').first().focus()
    await page.keyboard.press('Space')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await button(page, 'Suçlamayı doğrula').press('Enter')
    assert.equal(await page.locator('.identified').count(), 2)
    await page.reload()
    assert.equal(await page.locator('.identified').count(), 2)
  } finally { await context.close() }
})

test('board tools are atomic, preserve notes and crosses independently, and survive refresh', async () => {
  const context = await browser.newContext()
  try {
    const page = await context.newPage()
    await page.goto(url)
    await button(page, 'Suçla').click()
    const placementDialog = page.getByRole('dialog', { name: 'Yerleşimi tamamla' })
    assert.match(await placementDialog.innerText(), /Lale, Nihat, Ekin/)
    await button(page, 'Plana git').click()
    await button(page, 'İncele').click()
    await cell(page, 1, 1).click()
    assert.match(await feedback(page).innerText(), /Raf.*engeller/)
    await button(page, 'Not al').click()
    await cell(page, 2, 4).click()
    await person(page, 'Nihat').click()
    await cell(page, 2, 4).click()
    await button(page, 'Okundu işaretle').click()
    assert.equal(await button(page, 'Okundu').getAttribute('aria-pressed'), 'true')
    assert.match(await cell(page, 2, 4).getAttribute('aria-label'), /Adaylar: Lale, Nihat/)
    await button(page, 'Çözüm ızgarası').click()
    assert.equal(await page.locator('.plan .furniture').count(), 0)
    assert.equal(await page.locator('.physical-cross').count(), 0)
    await button(page, 'Engelleri işaretle').click()
    assert.equal(await page.locator('.physical-cross').count(), 10)
    await button(page, 'Engel işaretlerini gizle').click()
    await button(page, 'Yerleştir').click()
    await cell(page, 1, 1).click()
    assert.match(await feedback(page).innerText(), /raf yerleşimi engelliyor/)
    await button(page, 'Ele').click()
    await cell(page, 4, 4).click()
    await button(page, 'Not al').click()
    await cell(page, 1, 3).click()
    assert.equal(await cell(page, 1, 3).locator('.tile-notes').innerText(), 'N')
    await button(page, 'Yerleştir').click()
    await cell(page, 4, 4).click()
    assert.equal(await cell(page, 4, 4).locator('.user-cross').count(), 0)
    assert.equal(await cell(page, 2, 4).locator('.tile-notes').count(), 0)
    assert.equal(await cell(page, 1, 3).locator('.tile-notes').count(), 0)
    await button(page, 'Geri al').click()
    assert.equal(await cell(page, 1, 3).locator('.tile-notes').innerText(), 'N')
    assert.equal(await cell(page, 2, 4).locator('.tile-notes span').count(), 2)
    assert.equal(await cell(page, 4, 4).locator('.user-cross').count(), 1)
    await button(page, 'Yinele').click()
    assert.equal(await cell(page, 1, 3).locator('.tile-notes').count(), 0)
    await cell(page, 2, 4).click()
    assert.equal(await cell(page, 4, 4).locator('.occupant').count(), 0)
    await button(page, 'Geri al').click()
    assert.equal(await cell(page, 4, 4).locator('.occupant').count(), 1)
    await button(page, 'Yinele').click()
    assert.equal(await cell(page, 2, 4).locator('.occupant').count(), 1)
    await person(page, 'Lale').click()
    await cell(page, 2, 4).click()
    assert.match(await feedback(page).innerText(), /karede Nihat/)
    await cell(page, 2, 1).click()
    assert.match(await feedback(page).innerText(), /satırda Nihat/)
    await cell(page, 4, 4).click()
    assert.match(await feedback(page).innerText(), /sütunda Nihat/)
    await button(page, 'Sil').click()
    await cell(page, 2, 4).click()
    assert.equal(await cell(page, 2, 4).locator('.tile-notes').innerText(), 'L')
    await button(page, 'İpucu').click()
    assert.match(await page.locator('.hint-box').innerText(), /1 \/ 3/)
    await button(page, 'İpucu').click()
    assert.ok(await page.locator('.hinted').count() > 0)
    await button(page, 'İpucu').click()
    assert.match(await page.locator('.hint-box').innerText(), /3 \/ 3/)
    await page.reload()
    assert.equal(await button(page, 'Çözüm ızgarası').getAttribute('aria-pressed'), 'true')
    assert.equal(await cell(page, 2, 4).locator('.tile-notes').innerText(), 'L')
    await button(page, 'Sil').click()
    await person(page, 'Nihat').click()
    assert.equal(await button(page, 'Okundu').getAttribute('aria-pressed'), 'true')
    await cell(page, 2, 4).click()
    assert.equal(await cell(page, 2, 4).locator('.tile-notes').count(), 0)

    // A correctly guessed name must fail when a physically valid placement contradicts the clues.
    await button(page, 'Yerleştir').click()
    await cell(page, 3, 1).click()
    await person(page, 'Lale').click()
    await cell(page, 2, 4).click()
    await person(page, 'Ekin, Kurban').click()
    await cell(page, 1, 3).click()
    await checkAccusation(page, 'Nihat')
    assert.match(await page.locator('.accuse-error').innerText(), /doğrulanmadı/)
    await button(page, 'Plana dön').click()
    assert.equal(await page.locator('.occupant').count(), 3)
    await openFile(page, '09', 'Son Poz')
    await cell(page, 2, 2).click()
    await openFile(page, '00', 'İlk Baskı')
    await button(page, 'Dosyayı sıfırla').click()
    await button(page, 'Vazgeç').click()
    assert.equal(await page.locator('.occupant').count(), 3)
    await button(page, 'Dosyayı sıfırla').click()
    await page.getByRole('dialog').getByRole('button', { name: 'Dosyayı sıfırla', exact: true }).click()
    assert.equal(await page.locator('.occupant, .tile-notes').count(), 0)
    await openFile(page, '09', 'Son Poz')
    await page.reload()
    assert.equal(await page.locator('h1').innerText(), 'Son Poz')
    assert.equal(await cell(page, 2, 2).locator('.tile-notes span').count(), 1)
  } finally { await context.close() }
})

test('Perde Arası explains dead ends before accusation and updates optional candidates', async () => {
  const page = await browser.newPage()
  try {
    await page.goto(url)
    await openFile(page, '05', 'Perde Arası')
    await button(page, 'Yerleştir').click()
    async function place(name, row, column) {
      await person(page, name).click()
      await cell(page, row, column).click()
    }
    await place('Jale', 3, 2)
    await place('Erol', 5, 3)
    await place('Şirin', 4, 1)
    await place('Cihan', 1, 5)
    const warning = page.locator('.placement-warning')
    assert.match(await warning.innerText(), /Kurban Sahnede yalnız kalıyor/)
    // Erase both pieces before swapping their rows and columns.
    await button(page, 'Sil').click()
    await cell(page, 3, 2).click()
    await cell(page, 4, 1).click()
    await button(page, 'Yerleştir').click()
    await place('Jale', 4, 1)
    await place('Şirin', 2, 2)
    assert.match(await warning.innerText(), /Kurbana uygun kare kalmadı/)
    await place('Cihan', 1, 4)
    assert.equal(await warning.innerText(), '')
    await person(page, 'Teoman, Kurban').click()
    assert.equal(await page.locator('.candidate-mark').count(), 0)
    await button(page, 'Aday kareleri göster').click()
    assert.equal(await page.locator('.candidate-mark').count(), 1)
    assert.match(await cell(page, 3, 5).getAttribute('aria-label'), /Teoman için aday kare/)
    await button(page, 'Geri al').click()
    assert.match(await warning.innerText(), /Kurbana uygun kare kalmadı/)
    assert.equal(await page.locator('.candidate-mark').count(), 0)
    await button(page, 'Yinele').click()
    await cell(page, 3, 5).click()
    await checkAccusation(page, 'Cihan')
    assert.equal(await page.locator('.identified').count(), 2)
  } finally { await page.close() }
})

test('320, 390, 768 and 1440 px layouts fit all controls and 4×4/6×6 cells', async () => {
  const page = await browser.newPage()
  try {
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 850 })
      await page.goto(url)
      for (const [id, title, size] of [['00', 'İlk Baskı', 4], ['07', 'Kayıp Minyatür', 6]]) {
        await openFile(page, id, title)
        for (const view of ['Olay yeri', 'Çözüm ızgarası']) {
          await button(page, view).click()
          assert.equal(await page.locator('.cell').count(), size * size)
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth === window.innerWidth), `Page overflow at ${width} / ${id} / ${view}`)
          const box = await cell(page, size, size).boundingBox()
          assert.ok(box && box.width >= 44 && box.height >= 44 && box.x + box.width <= width)
          await cell(page, size, size).scrollIntoViewIfNeeded()
          const unobstructed = await cell(page, size, size).evaluate(element => {
            const rect = element.getBoundingClientRect()
            return element.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
          })
          assert.ok(unobstructed, `Last cell obscured at ${width} / ${id} / ${view}`)
          assert.ok(await page.locator('.active-statement').evaluate(element => element.scrollWidth <= element.clientWidth))
        }
      }
    }
  } finally { await page.close() }
})

test('damaged records are isolated, storage denial falls back to memory', async () => {
  const context = await browser.newContext()
  try {
    const page = await context.newPage()
    await page.goto(url)
    await cell(page, 2, 1).click()
    await openFile(page, '09', 'Son Poz')
    await cell(page, 2, 2).click()
    await page.evaluate(() => localStorage.setItem('son-kare:v1:00', '{corrupt'))
    await page.reload()
    assert.equal(await page.locator('.tile-notes').count(), 1)
    await openFile(page, '00', 'İlk Baskı')
    assert.equal(await page.locator('.tile-notes').count(), 0)
  } finally { await context.close() }

  const denied = await browser.newContext()
  try {
    await denied.addInitScript(() => Object.defineProperty(window, 'localStorage', {
      get() { throw new Error('storage unavailable') },
    }))
    const page = await denied.newPage()
    await page.goto(url)
    assert.match(await page.locator('.storage-notice').innerText(), /bellekte/)
    await cell(page, 2, 1).click()
    assert.equal(await page.locator('.tile-notes').count(), 1)
  } finally { await denied.close() }
})

test('production assets contain no expected placement fixtures and initial UI emits no answers', async () => {
  const js = readdirSync('dist/assets').filter(name => name.endsWith('.js'))
    .map(name => readFileSync(`dist/assets/${name}`, 'utf8')).join('\n')
  assert.ok(js.length)
  for (const sequence of ['21 44 13', '43 31 14 22', '56 15 22 31 44 63', '45 61 16 54 33 22']) assert.ok(!js.includes(sequence))
  const page = await browser.newPage()
  try {
    const consoleMessages = []
    page.on('console', message => consoleMessages.push(message.text()))
    for (const [id, title] of [['00', 'İlk Baskı'], ['09', 'Son Poz']]) {
      await page.goto(url)
      await openFile(page, id, title)
      assert.equal(await page.locator('.occupant, .identified, .resolution, .proof-step').count(), 0)
      assert.ok((await page.locator('.cell').evaluateAll(cells => cells.map(cell => cell.getAttribute('aria-label')))).every(text => !text.includes('Yerleşen:')))
    }
    assert.deepEqual(consoleMessages, [])
  } finally { await page.close() }
})

test('the final file returns to the archive and a replay never adds a duplicate film frame', async () => {
  const page = await browser.newPage()
  try {
    await page.goto(url)
    await openFile(page, '09', 'Son Poz')
    assert.equal(await page.locator('.occupancy-rule').innerText(), 'Boş oda yoktu')
    const names = ['Nazan', 'Tarık', 'Füsun', 'Adnan', 'Rana', 'Metin, Kurban']
    const positions = [[4, 5], [6, 1], [1, 6], [5, 4], [3, 3], [2, 2]]
    async function solve() {
      await button(page, 'Yerleştir').click()
      for (const [i, name] of names.entries()) {
        await person(page, name).click()
        await cell(page, ...positions[i]).click()
      }
      await checkAccusation(page, 'Rana')
      assert.equal(await page.locator('.identified').count(), 2)
      assert.equal(await button(page, 'Sonraki vaka').count(), 0)
      await page.locator('.resolution').getByRole('button', { name: 'Vaka defteri' }).click()
      assert.equal(await page.locator('.film-strip .exposed').count(), 1)
    }
    await solve()
    await page.locator('.case-file').filter({ hasText: 'Son Poz' }).click()
    await button(page, 'Dosyayı sıfırla').click()
    await page.getByRole('dialog').getByRole('button', { name: 'Dosyayı sıfırla', exact: true }).click()
    await solve()
  } finally { await page.close() }
})

test('endless files support solving, proof, next case, resume and safe replacement on touch', async () => {
  const { compileCase, countSolutions } = await tsImport('../src/game/rules.ts', import.meta.url)
  const page = await browser.newPage({ viewport: { width: 320, height: 800 }, hasTouch: true, isMobile: true })
  try {
    await page.goto(url)
    await cell(page, 2, 1).tap()
    await button(page, 'Sonsuz vaka').tap()
    const dialog = page.getByRole('dialog')
    const generate = () => button(page, 'Yeni vaka üret').tap()
    await dialog.getByRole('radio', { name: /Ekstrem/ }).tap()
    assert.ok(await dialog.evaluate(el => el.scrollWidth === el.clientWidth))
    await generate()
    await page.locator('.case-index').filter({ hasText: 'Vaka 1' }).waitFor()
    assert.equal(await page.locator('.cell').count(), 36)
    assert.equal(await page.locator('.lesson, .occupant, .resolution').count(), 0)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth === window.innerWidth))
    await button(page, 'İpucu').tap()
    const readSeries = () => page.evaluate(() => JSON.parse(localStorage.getItem('son-kare:v1:series:Ekstrem')))
    assert.equal(await page.locator('.epilogue').count(), 0)
    const first = await readSeries()
    const data = compileCase(first.raw)
    const [solution] = countSolutions(data)
    await button(page, 'Yerleştir').tap()
    for (const [i, index] of solution.placements.entries()) {
      const { name, victim } = data.people[i]
      await person(page, victim ? name + ', Kurban' : name).tap()
      await cell(page, data.cells[index].row, data.cells[index].col).tap()
    }
    await checkAccusation(page, data.people[solution.killer].name, true)
    assert.equal((await readSeries()).completed, 1)
    assert.equal(await page.locator('.epilogue').innerText(), first.raw.kapanis.replace('{katil}', data.people[solution.killer].name))
    await button(page, 'Çözümü adım adım incele').tap()
    await button(page, 'Sonraki adım').tap()
    assert.match(await dialog.innerText(), /elenir/)
    await button(page, 'Pencereyi kapat').tap()
    await button(page, 'Sonraki vaka').tap()
    await page.locator('.case-index').filter({ hasText: 'Vaka 2' }).waitFor()
    const second = await readSeries()
    assert.notEqual(first.raw.baslik, second.raw.baslik)
    assert.notDeepEqual(first.raw.plan, second.raw.plan)
    assert.equal(second.completed, 1)
    assert.equal(await page.locator('.resolution, .hint-box, .occupant').count(), 0)
    await cell(page, 2, 2).tap()
    const beforeCancel = await readSeries()
    await page.reload()
    assert.equal(await page.locator('h1').innerText(), second.raw.baslik)
    assert.equal(await page.locator('.tile-notes').count(), 1)
    await button(page, 'Vaka defteri').tap()
    assert.equal(await page.locator('.film-strip .exposed').count(), 0)
    await page.locator('.case-file').first().tap()
    assert.match(await cell(page, 2, 1).getAttribute('aria-label'), /Adaylar: Lale/)
    await page.locator('nav .endless-button').tap()
    await dialog.getByRole('radio', { name: /Ekstrem/ }).tap()
    await dialog.getByRole('button', { name: /Devam et/ }).tap()
    assert.equal(await page.locator('.tile-notes').count(), 1)
    await button(page, 'Sonsuz vaka').tap()
    await generate()
    await button(page, 'Vazgeç').tap()
    assert.deepEqual(await readSeries(), beforeCancel)
    await generate()
    await dialog.getByText(/henüz çözülmedi/).waitFor()
    await generate()
    await page.locator('.case-index').filter({ hasText: 'Vaka 3' }).waitFor()
    assert.equal(await page.locator('.tile-notes').count(), 0)
    assert.equal((await readSeries()).completed, 1)
  } finally { await page.close() }
})

test('endless difficulty slots work independently by keyboard without local storage', async () => {
  const page = await browser.newPage()
  try {
    await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
      get() { throw new Error('storage unavailable') },
    }))
    await page.goto(url)
    await button(page, 'Vaka defteri').press('Enter')
    await page.locator('.archive-endless').press('Enter')
    const dialog = page.getByRole('dialog')
    for (const [level, size] of [['Kolay', 4], ['Orta', 5], ['Zor', 6]]) {
      await dialog.getByRole('radio', { name: new RegExp(level) }).press('Space')
      await button(page, 'Yeni vaka üret').press('Enter')
      await page.locator('.case-meta').filter({ hasText: level }).waitFor()
      assert.equal(await page.locator('.cell').count(), size ** 2)
      await cell(page, size, size).press('Enter')
      await button(page, 'Sonsuz vaka').press('Enter')
    }
    await dialog.getByRole('radio', { name: /Kolay/ }).press('Space')
    await dialog.getByRole('button', { name: /Devam et/ }).press('Enter')
    assert.equal(await cell(page, 4, 4).locator('.tile-notes').count(), 1)
    assert.match(await page.locator('.storage-notice').innerText(), /bellekte/)
  } finally { await page.close() }
})

test('the album shows the same faces on mobile and browses the cast without changing the game', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true })
  try {
    await page.goto(url)
    const lale = person(page, 'Lale')
    const src = await lale.locator('img').getAttribute('src')
    await button(page, 'Portreyi büyüt · Lale').tap()
    const album = page.getByRole('dialog', { name: 'Portreler' })
    const name = album.locator('figcaption strong')
    assert.equal(await album.locator('figure img').getAttribute('src'), src)
    await page.keyboard.press('ArrowRight')
    assert.equal(await name.innerText(), 'Nihat')
    await button(page, 'Sonraki portre').tap()
    assert.equal(await name.innerText(), 'Ekin')
    await album.getByRole('button', { name: /Tüm kadro/ }).tap()
    assert.ok(await album.evaluate(el => el.scrollWidth === el.clientWidth && el.scrollHeight === el.clientHeight))
    const photos = album.locator('.portrait-strip img')
    const urls = await photos.evaluateAll(images => images.map(image => image.src))
    assert.equal(urls.length, 112)
    assert.equal(new Set(urls).size, urls.length)
    await photos.evaluateAll(images => Promise.all(images.map(image => {
      image.loading = 'eager'
      return image.decode()
    })))
    await album.getByRole('button', { name: 'Işıl', exact: true }).tap()
    assert.equal(await name.innerText(), 'Işıl')
    await page.keyboard.press('Escape')
    assert.equal(await lale.getAttribute('aria-pressed'), 'true')
    await button(page, 'Portreler').tap()
    assert.equal(await name.innerText(), 'Lale')
    assert.equal(await photos.count(), 3)
  } finally { await page.close() }
})
