export const furniture = {
  '.': { name: 'Boş zemin', at: 'boş zeminde', genitive: 'boş zeminin', open: true },
  S: { name: 'Sandalye', at: 'sandalyede', genitive: 'sandalyenin', open: true },
  Y: { name: 'Yatak', at: 'yatakta', genitive: 'yatağın', open: true },
  K: { name: 'Kanepe', at: 'kanepede', genitive: 'kanepenin', open: true },
  M: { name: 'Masa', at: 'masada', genitive: 'masanın', open: false },
  B: { name: 'Bitki', at: 'bitkide', genitive: 'bitkinin', open: false },
  P: { name: 'Müzik çalar', at: 'müzik çalarda', genitive: 'müzik çaların', open: false },
  R: { name: 'Raf', at: 'rafta', genitive: 'rafın', open: false },
  C: { name: 'Kasa', at: 'kasada', genitive: 'kasanın', open: false },
  T: { name: 'Küvet', at: 'küvette', genitive: 'küvetin', open: false },
  D: { name: 'Dolap', at: 'dolapta', genitive: 'dolabın', open: false },
} as const

export type Floor = keyof typeof furniture
type Condition =
  | { kind: 'kose'; negated: boolean }
  | { kind: 'satir' | 'sutun' | 'oda'; value: number; negated: boolean }
  | { kind: 'ust' | 'yan'; value: Floor; negated: boolean }

export interface RawCase {
  id: string
  baslik: string
  giris: string
  kapanis?: string
  odalar: string[]
  plan: string[]
  zemin: string[]
  bosOdaYok: boolean
  supheliler: string[][]
  kurban: string
}

export interface Cell {
  index: number
  row: number
  col: number
  room: number
  floor: Floor
  open: boolean
  edges: [boolean, boolean, boolean, boolean]
  neighbors: number[]
  corner: boolean
}

export interface CaseData {
  raw: RawCase
  size: number
  cells: Cell[]
  people: { name: string; clues: Condition[]; victim: boolean }[]
  victim: number
}

const directions = [[-1, 0], [0, 1], [1, 0], [0, -1]] as const

export function parseRule(code: string, size: number, rooms: number): Condition {
  const negated = code.startsWith('!')
  const rule = negated ? code.slice(1) : code
  if (rule === 'kose') return { kind: rule, negated }
  const [kind, value, extra] = rule.split('=')
  if (extra === undefined && value !== undefined) {
    if ((kind === 'satir' || kind === 'sutun' || kind === 'oda') && /^[1-9]\d*$/.test(value)) {
      const number = Number(value)
      if (number <= (kind === 'oda' ? rooms : size)) return { kind, value: number, negated }
    }
    if ((kind === 'ust' || kind === 'yan') && Object.hasOwn(furniture, value)) {
      return { kind, value: value as Floor, negated }
    }
  }
  throw new Error(`Tanınmayan koşul: ${code}`)
}

export function compileCase(raw: RawCase): CaseData {
  const size = raw.plan.length
  if (!size || raw.zemin.length !== size || raw.supheliler.length + 1 > size
    || [...raw.plan, ...raw.zemin].some(line => line.length !== size)) {
    throw new Error(`Geçersiz plan boyutu: ${raw.id}`)
  }
  const cells = raw.plan.flatMap((line, y) => [...line].map((roomCode, x): Cell => {
    const index = y * size + x
    const room = Number(roomCode)
    const floor = raw.zemin[y][x] as Floor
    if (!room || room > raw.odalar.length || !Object.hasOwn(furniture, floor)) {
      throw new Error(`Geçersiz kare: ${raw.id} / ${y + 1},${x + 1}`)
    }
    const edges = directions.map(([dy, dx]) => raw.plan[y + dy]?.[x + dx] !== roomCode) as Cell['edges']
    const neighbors = directions.flatMap(([dy, dx], i) => edges[i] ? [] : [(y + dy) * size + x + dx])
    return {
      index, row: y + 1, col: x + 1, room, floor, open: furniture[floor].open, edges, neighbors,
      corner: (edges[0] || edges[2]) && (edges[1] || edges[3]),
    }
  }))
  raw.odalar.forEach((name, i) => {
    const roomCells = cells.filter(cell => cell.room === i + 1)
    const connected = new Set(roomCells.slice(0, 1).map(cell => cell.index))
    for (const index of connected) cells[index].neighbors.forEach(neighbor => connected.add(neighbor))
    if (!connected.size || connected.size !== roomCells.length) throw new Error(`Bağlantısız oda: ${name}`)
  })
  const people = raw.supheliler.map(([name, ...rules]) => ({
    name, victim: false, clues: rules.map(rule => parseRule(rule, size, raw.odalar.length)),
  }))
  people.push({ name: raw.kurban, victim: true, clues: [] })
  return { raw, size, cells, people, victim: people.length - 1 }
}

export const coord = (cell: Cell) => `(${cell.row},${cell.col})`
export const nextTo = (data: CaseData, cell: Cell, floor: Floor) => cell.neighbors.some(i => data.cells[i].floor === floor)

export function matches(data: CaseData, cell: Cell, clue: Condition): boolean {
  let match: boolean
  switch (clue.kind) {
    case 'kose': match = cell.corner; break
    case 'satir': match = cell.row === clue.value; break
    case 'sutun': match = cell.col === clue.value; break
    case 'oda': match = cell.room === clue.value; break
    case 'ust': match = cell.floor === clue.value; break
    case 'yan': match = nextTo(data, cell, clue.value); break
  }
  return clue.negated ? !match : match
}

const possessedRoomNouns = new Set(['köşkü', 'salonu', 'odası', 'galerisi', 'atölyesi', 'ofisi', 'lokantası', 'bahçesi', 'arşivi'])

export function roomLocative(room: string): string {
  const numbered = /^Oda (\d+)$/.exec(room)
  if (numbered) return `${numbered[1]} numaralı odada`
  if (room === 'Hol' || room === 'Santral') return room + 'de'
  const lower = room.toLocaleLowerCase('tr')
  const vowel = [...lower].reverse().find(letter => 'aeıioöuüâîû'.includes(letter))
  const vowelSuffix = vowel && 'eiöüî'.includes(vowel) ? 'e' : 'a'
  const consonant = 'fstkçşhp'.includes(lower.slice(-1)) ? 't' : 'd'
  const words = lower.split(' ')
  const nasal = words.length > 1 && possessedRoomNouns.has(words.at(-1) ?? '') ? 'n' : ''
  return room + nasal + consonant + vowelSuffix
}

export function statement(data: CaseData, clue: Condition): string {
  const past = (location: string) => {
    const vowel = location.slice(-1)
    return clue.negated ? `${location} değildi.` : `${location}yd${vowel === 'a' ? 'ı' : 'i'}.`
  }
  switch (clue.kind) {
    case 'satir': return past(`${clue.value}. satırda`)
    case 'sutun': return past(`${clue.value}. sütunda`)
    case 'oda': return past(roomLocative(data.raw.odalar[clue.value - 1]))
    case 'kose': return clue.negated ? 'Köşede değildi.' : 'Odanın bir köşesindeydi.'
    case 'ust': {
      const { at } = furniture[clue.value]
      if (clue.negated) return past(at[0].toLocaleUpperCase('tr') + at.slice(1))
      if (clue.value === 'S') return 'Sandalyede oturuyordu.'
      return past(at[0].toLocaleUpperCase('tr') + at.slice(1))
    }
    case 'yan': {
      const { genitive } = furniture[clue.value]
      return clue.negated ? `Hiçbir ${genitive} yanında değildi.` : `Bir ${genitive} yanındaydı.`
    }
  }
}

export const candidates = (data: CaseData) => data.people.map(person => data.cells
  .filter(cell => cell.open && person.clues.every(clue => matches(data, cell, clue)))
  .map(cell => cell.index))

export function sharesLine(a: Cell, b: Cell) {
  return a.row === b.row || a.col === b.col
}

export function victimOptions(data: CaseData, suspects: number[]) {
  return data.cells.filter(cell => cell.open && suspects.every(index => !sharesLine(cell, data.cells[index])))
}

export interface Solution {
  placements: number[]
  killer: number
  room: number
}

export function validate(data: CaseData, placements: (number | null)[]): Solution | null {
  if (placements.length !== data.people.length || placements.some(index => index === null || !data.cells[index]?.open)) return null
  const positions = placements as number[]
  const cells = positions.map(index => data.cells[index])
  if (cells.some((cell, i) => cells.slice(0, i).some(other => sharesLine(cell, other))
    || !data.people[i].clues.every(clue => matches(data, cell, clue)))) return null
  const possible = victimOptions(data, positions.slice(0, data.victim))
  if (possible.length !== 1 || possible[0].index !== positions[data.victim]) return null
  if (data.raw.bosOdaYok && new Set(cells.map(cell => cell.room)).size !== data.raw.odalar.length) return null
  const room = cells[data.victim].room
  const sameRoom = cells.flatMap((cell, i) => i !== data.victim && cell.room === room ? [i] : [])
  if (sameRoom.length !== 1) return null
  return { placements: [...positions], killer: sameRoom[0], room }
}

export function countSolutions(data: CaseData, limit = 2): Solution[] {
  const options = candidates(data)
  const positions = Array<number>(data.victim).fill(-1)
  const results: Solution[] = []

  function search(remaining: number[], used: number[]) {
    if (results.length >= limit) return
    if (remaining.length === 0) {
      const victim = victimOptions(data, used)
      if (victim.length === 1) {
        const result = validate(data, [...positions, victim[0].index])
        if (result) results.push(result)
      }
      return
    }
    const sorted = remaining.map(person => ({
      person, cells: options[person].filter(index => used.every(other => !sharesLine(data.cells[index], data.cells[other]))),
    })).sort((a, b) => a.cells.length - b.cells.length)
    const [{ person, cells }, ...others] = sorted
    const next = others.map(other => other.person)
    for (const index of cells) {
      positions[person] = index
      search(next, [...used, index])
      if (results.length >= limit) return
    }
  }

  search(Array.from({ length: data.victim }, (_, i) => i), [])
  return results
}
