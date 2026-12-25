import { deduce } from './deduction'
import { compileCase, countSolutions, matches, parseRule, type CaseData, type Cell } from './rules'
import { names, portraitFor } from './cast'
import { settings } from './stories'
import { levels, profiles, type Level } from './levels'

class Random {
  constructor(private seed: number) {}

  // Mulberry32. Keep all choices, including retries, reproducible from the file ID.
  int(limit: number) {
    this.seed = (this.seed + 0x6d2b79f5) | 0
    let x = this.seed
    x = Math.imul(x ^ x >>> 15, x | 1)
    x ^= x + Math.imul(x ^ x >>> 7, x | 61)
    return Math.floor(((x ^ x >>> 14) >>> 0) / 2 ** 32 * limit)
  }

  pick<T>(items: readonly T[]) {
    return items[this.int(items.length)]
  }

  shuffle<T>(items: readonly T[]) {
    const result = [...items]
    for (let i = result.length - 1; i > 0; i--) {
      const j = this.int(i + 1)
      ;[result[i], result[j]] = [result[j], result[i]]
    }
    return result
  }
}

const range = (length: number) => Array.from({ length }, (_, i) => i)
const rows = (grid: (string | number)[], size: number) =>
  range(size).map(i => grid.slice(i * size, (i + 1) * size).join(''))

function makePlan(size: number, random: Random) {
  // Start with connected blocks, then move boundary squares between rooms.
  const indices = range(size * size)
  const neighbors = indices.map(i => [i - size, i + size, i - 1, i + 1].filter(j =>
    j >= 0 && j < indices.length && (Math.abs(i - j) === size || Math.floor(i / size) === Math.floor(j / size))))
  const grid = indices.map(i => {
    const x = i % size, y = Math.floor(i / size)
    if (size === 4) return y < 2 ? 1 : x < 2 ? 2 : 3
    if (size === 5) return (x < 2 ? 1 : 2) + (y < 2 ? 0 : 2)
    return y < 3 ? (x < 3 ? 1 : 2) : 3 + Math.floor(x / 2)
  })
  for (const i of random.shuffle(indices)) {
    const from = grid[i]
    const adjacent = neighbors[i].filter(j => grid[j] !== from)
    if (!adjacent.length || random.int(3) === 0) continue
    const remaining = indices.filter(j => grid[j] === from && j !== i)
    if (remaining.length < 4) continue
    const seen = new Set([remaining[0]])
    for (const j of seen) {
      for (const k of neighbors[j]) if (k !== i && grid[k] === from) seen.add(k)
    }
    if (seen.size === remaining.length) grid[i] = grid[random.pick(adjacent)]
  }
  const flip = random.int(2), transpose = random.int(2)
  if (flip) grid.reverse()
  const oriented = transpose ? indices.map(i => grid[i % size * size + Math.floor(i / size)]) : grid
  const rooms = [...new Set(oriented)]
  return oriented.map(room => rooms.indexOf(room) + 1)
}

function arrange(size: number, grid: number[], allRooms: boolean, random: Random) {
  // A permutation uses each row and column exactly once. Pick the victim only
  // from a room with exactly two occupants, then hide the order of the suspects.
  for (let trial = 0; trial < 60; trial++) {
    const positions = random.shuffle(range(size)).map((col, row) => row * size + col)
    const rooms = positions.map(i => grid[i])
    if (allRooms && new Set(rooms).size !== size - 1) continue
    const pairs = positions.filter(i => rooms.filter(room => room === grid[i]).length === 2)
    if (pairs.length) {
      const victim = random.pick(pairs)
      return random.shuffle(positions.filter(i => i !== victim)).concat(victim)
    }
  }
}

function furnish(size: number, rooms: string[], props: string, grid: number[], positions: number[], random: Random) {
  const indices = range(grid.length)
  const floor = indices.map(() => random.pick([...'....SSK']))
  const lines = range(size)
  const groups = [
    ...lines.map(row => indices.filter(i => Math.floor(i / size) === row)),
    ...lines.map(col => indices.filter(i => i % size === col)),
    ...rooms.map((_, room) => indices.filter(i => grid[i] === room + 1)),
  ]
  const blocked = new Set<number>()
  let furniture: string[] = []
  for (const i of random.shuffle(indices)) {
    if (positions.includes(i) || groups.some(group => group.includes(i) && group.filter(j => !blocked.has(j)).length <= 2)) continue
    if (!furniture.length) furniture = random.shuffle([...props])
    floor[i] = furniture.pop()!
    blocked.add(i)
    if (blocked.size >= Math.round(grid.length / 3)) break
  }
  rooms.forEach((room, index) => {
    if (!room.startsWith('Oda ')) return
    const cells = indices.filter(i => grid[i] === index + 1)
    floor[random.pick(cells.filter(i => !blocked.has(i)))] = 'Y'
    const obstacles = cells.filter(i => blocked.has(i))
    if (obstacles.length) floor[random.pick(obstacles)] = 'T'
  })
  return rows(floor, size)
}

function possibleStatements(data: CaseData, level: Level, open: Cell[]) {
  const codes = [
    'kose', ...data.raw.odalar.map((_, i) => `oda=${i + 1}`),
    ...[...new Set(open.map(cell => cell.floor))].map(f => `ust=${f}`),
    ...[...new Set(data.cells.map(cell => cell.floor))].map(f => `yan=${f}`).filter(code => code !== 'yan=.'),
  ]
  if (level === 'Kolay' || level === 'Orta') {
    codes.push(...range(data.size).flatMap(i => [`satir=${i + 1}`, `sutun=${i + 1}`]))
  }
  return codes.flatMap(code => {
    const rule = parseRule(code, data.size, data.raw.odalar.length)
    const cells = open.filter(cell => matches(data, cell, rule)).map(cell => cell.index)
    if (cells.length === open.length || cells.length === 0) return []
    const positive = { code, cells }
    if (level === 'Kolay' || rule.kind === 'satir' || rule.kind === 'sutun' || code === 'ust=.') return [positive]
    return [positive, { code: '!' + code, cells: open.map(cell => cell.index).filter(i => !cells.includes(i)) }]
  })
}

function clueChoices(statements: ReturnType<typeof possibleStatements>, position: number, level: Level) {
  const trueClues = statements.filter(s => s.cells.includes(position) && s.cells.length >= 2)
  const choices: { codes: string[]; count: number }[] = []
  const max = profiles[level].maxOptions
  for (const [i, a] of trueClues.entries()) {
    if (a.cells.length <= max) choices.push({ codes: [a.code], count: a.cells.length })
    if (level === 'Kolay') continue
    for (const b of trueClues.slice(i + 1)) {
      if (a.code.startsWith('!') && b.code.startsWith('!')) continue
      const count = a.cells.filter(cell => b.cells.includes(cell)).length
      // Both halves of a statement must contribute, without giving away a square.
      if (count >= 2 && count <= max && count < Math.min(a.cells.length, b.cells.length)) {
        choices.push({ codes: [a.code, b.code], count })
      }
    }
  }
  return choices
}

function chooseCast(size: number, random: Random) {
  const cast: string[] = []
  const portraits = new Set<string>()
  for (const name of random.shuffle(names)) {
    const { cut, palette } = portraitFor(name)
    const portrait = `${cut}-${palette}`
    if (portraits.has(portrait) || cast.some(other => other[0] === name[0])) continue
    cast.push(name)
    portraits.add(portrait)
    if (cast.length === size) break
  }
  return cast
}

const stories = settings.flatMap(setting => setting.leads.map(([baslik, lead, kapanis]) =>
  ({ setting, baslik, lead, kapanis })))

export function nextSeed(recent: string[]) {
  const [seed, roll] = crypto.getRandomValues(new Uint32Array(2))
  const available = stories.map((_, i) => i).filter(i => !recent.includes(stories[i].baslik))
  if (!available.length) return seed
  const index = available[roll % available.length]
  // Keep the story recoverable from the seed, independent of the player's history.
  return Math.floor(seed / stories.length) * stories.length + index
}

export function generateCase(level: Level, seed: number): CaseData {
  const random = new Random(seed)
  const { size, minTotal, maxTotal, minSteps } = profiles[level]
  const { setting, baslik, lead, kapanis } = stories[seed % stories.length]
  const cast = chooseCast(size, random)
  const kurban = cast.pop()!
  const odalar = random.shuffle(setting.rooms.slice(0, size - 1))
  const id = `s${levels.indexOf(level) + 1}-${seed.toString(36)}`
  const giris = lead.replace('{ad}', kurban)

  for (let attempt = 0; attempt < 80; attempt++) {
    const grid = makePlan(size, random)
    const bosOdaYok = level === 'Ekstrem' || random.int(2) === 0
    const positions = arrange(size, grid, bosOdaYok, random)
    if (!positions) continue
    const plan = rows(grid, size)
    const zemin = furnish(size, odalar, setting.props, grid, positions, random)
    const raw = { id, baslik, giris, kapanis, odalar, plan, zemin, bosOdaYok, kurban, supheliler: cast.map(name => [name]) }
    const scene = compileCase(raw)
    const statements = possibleStatements(scene, level, scene.cells.filter(cell => cell.open))
    const options = cast.map((_, i) => clueChoices(statements, positions[i], level))
    if (options.some(list => !list.length)) continue

    for (let trial = 0; trial < 30; trial++) {
      const clues = options.map(list => random.pick(list))
      const total = clues.reduce((sum, clue) => sum + clue.count, 0)
      if (total < minTotal || total > maxTotal) continue
      const kinds = new Set(clues.flatMap(c => c.codes.map(code => code.replace('!', '').split('=')[0])))
      if (kinds.size < 2 || [...kinds].every(kind => kind === 'satir' || kind === 'sutun')) continue
      const supheliler = cast.map((name, i) => [name, ...clues[i].codes])
      const data = compileCase({ ...raw, supheliler })
      const proof = deduce(data)
      if (!proof.solution || proof.steps.length < minSteps) continue
      if (level === 'Ekstrem' && !proof.steps.some(step => step.kind === 'pair' || step.kind === 'room')) continue
      if (countSolutions(data).length === 1) return data
    }
  }
  throw new Error('Tek çözümlü bir vaka üretilemedi.')
}
