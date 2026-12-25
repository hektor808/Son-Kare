import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cases } from '../src/game/data'
import { deduce } from '../src/game/deduction'
import { reviewPlacement } from '../src/game/guidance'
import { initialRecord, loadRecord, redo, undo, useTool } from '../src/game/progress'
import { compileCase, countSolutions, furniture, nextTo, statement, victimOptions } from '../src/game/rules'

const expected = [
  ['21 44 13', 'Nihat', 'Arşiv'],
  ['43 31 14 22', 'Aslı', 'Fuaye'],
  ['42 33 11 24', 'Suzan', 'Yolcu Salonu'],
  ['33 21 42 14', 'Tülin', 'Reji'],
  ['42 14 53 25 31', 'Derya', 'Depo'],
  ['41 53 22 14 35', 'Cihan', 'Kulis'],
  ['15 53 22 31 44', 'Ahu', 'Hol'],
  ['56 15 22 31 44 63', 'Ekrem', 'Restorasyon Atölyesi'],
  ['45 32 53 21 14 66', 'Suna', 'Telgraf Odası'],
  ['45 61 16 54 33 22', 'Rana', 'Stüdyo'],
]

for (const [i, data] of cases.entries()) {
  test(`Dosya ${data.raw.id} has one exact solution and a deduction-only proof`, () => {
    const [positions, killer, room] = expected[i]
    const solutions = countSolutions(data)
    assert.equal(solutions.length, 1)
    const [solution] = solutions
    assert.equal(solution.placements.map(index => {
      const { row, col } = data.cells[index]
      return `${row}${col}`
    }).join(' '), positions)
    assert.equal(data.people[solution.killer].name, killer)
    assert.equal(data.raw.odalar[solution.room - 1], room)
    const proof = deduce(data)
    assert.ok(proof.steps.length)
    assert.deepEqual(proof.solution, solution)
    for (const step of proof.steps) {
      assert.ok(step.reason && step.focus.length && step.removed.length)
      for (const change of step.removed) assert.ok(!change.cells.includes(solution.placements[change.person]))
    }
    for (let mask = 0; mask < 2 ** solution.placements.length; mask++) {
      const partial = solution.placements.map((index, person) => mask & (1 << person) ? index : null)
      const review = reviewPlacement(data, partial)
      assert.equal(review.warning, '')
      assert.ok(review.options.every((squares, person) => squares.includes(solution.placements[person])))
    }
  })
}

test('tutorial keeps one row and column unused and derives the victim', () => {
  const data = cases[0]
  assert.equal(data.cells.filter(cell => cell.open).length, 6)
  assert.deepEqual(victimOptions(data, [4, 15]).map(cell => cell.index), [2])
})

test('excluding a square clears only its notes in one undoable move, even without a selected person', () => {
  const data = cases[0]
  const record = initialRecord(data)
  record.tool = 'exclude'
  record.selected = null
  record.board.notes = [[4, 7], [7, 15], [2, 7]]
  record.board.crosses = [0]

  const excluded = useTool(data, record, 7).next
  assert.deepEqual(excluded.board.notes, [[4], [15], [2]])
  assert.deepEqual(excluded.board.crosses, [0, 7])
  const restored = undo(excluded)
  assert.deepEqual(restored.board.notes, [[4, 7], [7, 15], [2, 7]])
  assert.deepEqual(restored.board.crosses, [0])
  assert.deepEqual(redo(restored).board, excluded.board)

  const reopened = useTool(data, excluded, 7).next
  assert.deepEqual(reopened.board.crosses, [0])
  assert.deepEqual(reopened.board.notes, [[4], [15], [2]])
})

test('existing saves remove stale notes for placed people and keep the notes in earlier unplaced snapshots', () => {
  const data = cases[4]
  const before = initialRecord(data).board
  before.notes[1] = [3, 5]
  before.notes[3] = [9, 15]
  const after = { ...before, positions: [null, 3, null, null, null] }
  const stored = { ...initialRecord(data), board: after, past: [before], future: [after], started: true }
  const record = loadRecord(data, { getItem: () => JSON.stringify(stored), setItem: () => {} })
  assert.deepEqual(record.board.notes[1], [])
  assert.deepEqual(record.board.notes[3], [9, 15])
  assert.deepEqual(record.future[0].notes[1], [])
  assert.deepEqual(undo(record).board.notes[1], [3, 5])
})

test('adjacency needs a same-room shared edge and corners need perpendicular walls', () => {
  const data = cases[2]
  assert.equal(nextTo(data, data.cells[0], 'R'), true)
  assert.equal(nextTo(data, data.cells[4], 'R'), false)
  assert.equal(nextTo(data, data.cells[13], 'R'), false)
  assert.equal(data.cells[5].corner, true)
  assert.equal(data.cells[4].corner, false)
})

test('changing room occupancy can produce multiple placements for one culprit', () => {
  const data = compileCase({ ...cases[2].raw, bosOdaYok: false })
  const results = countSolutions(data)
  assert.equal(results.length, 2)
  assert.equal(results[0].killer, results[1].killer)
  assert.notDeepEqual(results[0].placements, results[1].placements)
})

test('impossible conditions yield no placement and unknown codes are rejected', () => {
  const raw = cases[0].raw
  assert.equal(countSolutions(compileCase({ ...raw, supheliler: [['Lale', 'satir=2', 'sutun=2'], raw.supheliler[1]] })).length, 0)
  assert.throws(() => compileCase({ ...raw, supheliler: [['Lale', '???']] }), /Tanınmayan koşul/)
})

test('every furniture type follows the terrain contract', () => {
  assert.deepEqual(Object.entries(furniture).filter(([, item]) => item.open).map(([code]) => code), ['.', 'S', 'Y', 'K'])
  for (const code of Object.keys(furniture)) {
    const raw = { ...cases[0].raw, zemin: [code + 'BSM', ...cases[0].raw.zemin.slice(1)] }
    assert.equal(compileCase(raw).cells[0].open, ['.', 'S', 'Y', 'K'].includes(code))
  }
})

test('clue text inflects room and object names in Turkish', () => {
  const raw = { ...cases[0].raw, odalar: ['Oda 12', 'Gişe'], supheliler: [
    ['Lale', 'oda=1', 'oda=2', 'yan=P', '!yan=R', '!ust=K'],
    ['Nihat', 'oda=2'],
  ] }
  const data = compileCase(raw)
  assert.deepEqual(data.people[0].clues.map(clue => statement(data, clue)), [
    '12 numaralı odadaydı.', 'Gişedeydi.', 'Bir müzik çaların yanındaydı.',
    'Hiçbir rafın yanında değildi.', 'Kanepede değildi.',
  ])
  const kulis = cases[5]
  assert.equal(statement(kulis, kulis.people[3].clues[0]), 'Kulisteydi.')
})
