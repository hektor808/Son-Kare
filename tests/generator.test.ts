import assert from 'node:assert/strict'
import { test } from 'node:test'
import { portraitFor } from '../src/game/cast'
import { deduce } from '../src/game/deduction'
import { generateCase, nextSeed } from '../src/game/generator'
import { reviewPlacement } from '../src/game/guidance'
import { levels, profiles } from '../src/game/levels'
import { initialRecord, useTool } from '../src/game/progress'
import { compileCase, countSolutions, matches, statement } from '../src/game/rules'
import { loadSeries, newFile, saveSeries, updateSeries } from '../src/game/series'
import { settings } from '../src/game/stories'

for (const level of levels) {
  test(`${level}: every setting produces distinct, uniquely provable cases at the requested difficulty`, () => {
    const { size, minTotal, maxTotal, maxOptions, minSteps } = profiles[level]
    const plans = new Set<string>()
    const killers = new Set<number>()
    const titles = new Set<string>()
    const storyCount = settings.flatMap(setting => setting.leads).length
    for (let seed = 0; seed < storyCount; seed++) {
      const { raw } = generateCase(level, seed)
      const data = compileCase(raw)
      assert.equal(data.size, size)
      assert.equal(data.people.length, size)
      assert.equal(new Set(raw.odalar).size, size - 1)
      assert.equal(new Set(data.people.map(person => person.name[0])).size, size)
      assert.equal(new Set(data.people.map(person => JSON.stringify(portraitFor(person.name)))).size, size)
      assert.ok(raw.giris.includes(raw.kurban))
      assert.ok(raw.kapanis?.includes('{katil}'))
      titles.add(raw.baslik)
      plans.add(raw.plan.join(''))
      const solutions = countSolutions(data)
      assert.equal(solutions.length, 1, raw.id)
      const [solution] = solutions
      killers.add(solution.killer)
      const proof = deduce(data)
      assert.deepEqual(proof.solution, solution, raw.id)
      assert.ok(proof.steps.length >= minSteps)
      if (level === 'Ekstrem') assert.ok(proof.steps.some(step => step.kind !== 'line'))
      for (const step of proof.steps) {
        for (const { person, cells } of step.removed) assert.ok(!cells.includes(solution.placements[person]))
      }
      const counts = proof.initial.slice(0, -1).map(list => list.length)
      assert.ok(counts.every(count => count >= 2 && count <= maxOptions))
      const total = counts.reduce((a, b) => a + b)
      assert.ok(total >= minTotal && total <= maxTotal)
      const suspects = data.people.slice(0, -1)
      assert.ok(suspects.some(person => person.clues.some(c => c.kind !== 'satir' && c.kind !== 'sutun')))
      for (const [i, person] of suspects.entries()) {
        assert.ok(person.clues.length >= 1 && person.clues.length <= 2)
        for (const clue of person.clues) {
          assert.ok(statement(data, clue).endsWith('.'))
          if (person.clues.length > 1) {
            assert.ok(data.cells.filter(cell => cell.open && matches(data, cell, clue)).length > counts[i])
          }
        }
      }
      for (let n = 0; n <= size; n++) {
        const positions = solution.placements.map((index, i) => i < n ? index : null)
        const review = reviewPlacement(data, positions)
        assert.equal(review.warning, '')
        assert.ok(review.options.every((cells, i) => cells.includes(solution.placements[i])))
      }
    }
    assert.equal(titles.size, storyCount)
    assert.ok(plans.size > storyCount / 2)
    assert.ok(killers.size >= 3)
  })
}

test('seeds reproduce full case data, recent stories can be excluded', () => {
  const seed = 0xffffffff
  assert.deepEqual(generateCase('Zor', seed), generateCase('Zor', seed))
  const titles = settings.flatMap(setting => setting.leads.map(([title]) => title))
  const expected = titles.pop()
  assert.equal(generateCase('Orta', nextSeed(titles)).raw.baslik, expected)
})

test('each level keeps only its current file and counts a replay once', () => {
  const items = new Map<string, string>()
  const storage = { getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => items.set(key, value) }
  const data = generateCase('Orta', 18)
  let file = newFile('Orta', data)
  const solve = () => updateSeries(file, {
    ...file.record, solved: true, completed: true, started: true,
    board: { ...file.record.board, positions: countSolutions(data)[0].placements },
  })
  file = solve()
  saveSeries(file, storage)
  assert.deepEqual(loadSeries(storage).Orta, file)
  file = updateSeries(file, initialRecord(data, true))
  file = solve()
  assert.equal(file.completed, 1)
  for (let seed = 0; seed < 12; seed++) {
    file = newFile('Orta', generateCase('Orta', seed), file)
    saveSeries(file, storage)
  }
  assert.equal(file.number, 13)
  assert.equal(file.completed, 1)
  assert.equal(file.recent.length, 10)
  assert.equal(file.record.completed, false)
  assert.equal(items.size, 1)
  const other = newFile('Zor', generateCase('Zor', 1527))
  const started = updateSeries(other, useTool(other.data, other.record, 3).next)
  saveSeries(started, storage)
  assert.deepEqual(loadSeries(storage), { Orta: file, Zor: started })
  items.set('son-kare:v1:series:Orta', '{broken')
  assert.deepEqual(loadSeries(storage), { Zor: started })
})
