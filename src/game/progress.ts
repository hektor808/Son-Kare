import { coord, furniture, validate, type CaseData } from './rules'

export type Tool = 'inspect' | 'note' | 'exclude' | 'place' | 'erase'
export type View = 'scene' | 'grid'

export interface BoardState {
  positions: (number | null)[]
  notes: number[][]
  crosses: number[]
  read: string[]
  obstacles: boolean
}

export interface HintState {
  key: string
  level: number
  used: number
  step?: number
}

export interface RecordState {
  version: 1
  board: BoardState
  past: BoardState[]
  future: BoardState[]
  selected: number | null
  tool: Tool
  view: View
  hint: HintState
  guided: boolean
  started: boolean
  solved: boolean
  completed: boolean
}

export const toolsList = ['inspect', 'note', 'exclude', 'place', 'erase'] as const
const prefix = 'son-kare:v1:'
const keyFor = (data: CaseData) => prefix + data.raw.id

export function initialRecord(data: CaseData, completed = false): RecordState {
  return {
    version: 1,
    board: {
      positions: data.people.map(() => null), notes: data.people.map(() => []),
      crosses: [], read: [], obstacles: false,
    },
    past: [], future: [], selected: 0, tool: 'note', view: 'scene',
    hint: { key: '', level: 0, used: 0 }, guided: data.raw.id === '00',
    started: false, solved: false, completed,
  }
}

export function commit(record: RecordState, board: BoardState): RecordState {
  return { ...record, board, past: [...record.past, record.board].slice(-100), future: [], started: true }
}

export function undo(record: RecordState): RecordState {
  if (!record.past.length || record.solved) return record
  return { ...record, board: record.past[record.past.length - 1], past: record.past.slice(0, -1), future: [record.board, ...record.future] }
}

export function redo(record: RecordState): RecordState {
  if (!record.future.length || record.solved) return record
  return { ...record, board: record.future[0], past: [...record.past, record.board], future: record.future.slice(1) }
}

export function toggle<T>(values: T[], value: T) {
  return values.includes(value) ? values.filter(other => value !== other) : [...values, value]
}

function clearPlacedNotes(board: BoardState): BoardState {
  return { ...board, notes: board.notes.map((list, i) => board.positions[i] === null ? list : []) }
}

export function useTool(data: CaseData, record: RecordState, index: number): { next: RecordState; message: string } {
  const cell = data.cells[index]
  const { board, tool, selected } = record
  const label = coord(cell)
  const unchanged = (message: string) => ({ next: record, message })
  const update = (change: Partial<BoardState>, message: string) => ({ next: commit(record, { ...board, ...change }), message })
  const occupant = board.positions.indexOf(index)

  if (tool === 'inspect') return unchanged(`${label} · ${data.raw.odalar[cell.room - 1]} · ${furniture[cell.floor].name}. ${cell.open ? 'Kişi yerleşebilir.' : 'Eşya yerleşimi engeller.'}`)
  if (record.solved) return unchanged('Dosya kapandı. Yeniden oynamak için dosyayı sıfırlayabilirsin.')
  if (tool === 'exclude' || tool === 'erase') {
    if (tool === 'erase' && occupant !== -1) return update({ positions: board.positions.map((position, i) => i === occupant ? null : position) }, `${data.people[occupant].name} kaldırıldı.`)
    if (board.crosses.includes(index)) return update({ crosses: board.crosses.filter(other => other !== index) }, `${label} üzerindeki X silindi.`)
    const owners = board.notes.flatMap((list, person) => list.includes(index) ? [person] : [])
    if (tool === 'exclude') {
      const crosses = [...board.crosses, index]
      if (!owners.length) return update({ crosses }, `${label} elendi.`)
      const notes = board.notes.map(list => list.filter(other => other !== index))
      return update({ crosses, notes }, `${label} elendi. ${owners.length} aday notu silindi.`)
    }
    const owner = selected !== null && owners.includes(selected) ? selected : owners.length === 1 ? owners[0] : null
    if (owner !== null) {
      return update({ notes: board.notes.map((list, i) => i === owner ? list.filter(other => other !== index) : list) }, `${data.people[owner].name} için ${label} aday notu silindi.`)
    }
    if (owners.length) return unchanged('Silmek istediğin aday notunun sahibini seç.')
    return unchanged('Bu karede silinecek bir kayıt yok.')
  }
  if (selected === null) return unchanged('Önce bir kişi seç.')
  const name = data.people[selected].name
  if (tool === 'note') {
    if (board.positions[selected] !== null) return unchanged(`${name} yerleştirildi. Aday notu almak için önce konumunu kaldır.`)
    const notes = board.notes.map((list, i) => i === selected ? toggle(list, index) : list)
    return update({ notes }, `${name} için ${label} aday notu ${notes[selected].includes(index) ? 'eklendi' : 'silindi'}.`)
  }
  if (occupant !== -1 && occupant !== selected) return unchanged(`Bu karede ${data.people[occupant].name} var.`)
  if (!cell.open) return unchanged(`${label} karesindeki ${furniture[cell.floor].name.toLocaleLowerCase('tr')} yerleşimi engelliyor.`)
  for (const [i, position] of board.positions.entries()) {
    if (i === selected || position === null) continue
    const other = data.cells[position]
    if (cell.row === other.row) return unchanged(`Bu satırda ${data.people[i].name} var.`)
    if (cell.col === other.col) return unchanged(`Bu sütunda ${data.people[i].name} var.`)
  }
  if (board.positions[selected] === index && !board.crosses.includes(index)) return unchanged(`${name} zaten ${label} karesinde.`)
  return update({
    positions: board.positions.map((position, i) => i === selected ? index : position),
    notes: board.notes.map((list, i) => i === selected ? [] : list),
    crosses: board.crosses.filter(other => other !== index),
  }, `${name} ${label} karesine yerleştirildi.`)
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isIndex(value: unknown, limit: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < limit
}

function isBoard(value: unknown, data: CaseData): value is BoardState {
  if (!isObject(value) || !Array.isArray(value.positions) || value.positions.length !== data.people.length
    || !Array.isArray(value.notes) || value.notes.length !== data.people.length
    || !Array.isArray(value.crosses) || !Array.isArray(value.read) || typeof value.obstacles !== 'boolean') return false
  const isCell = (cell: unknown) => isIndex(cell, data.cells.length)
  const occupied = value.positions.filter(position => position !== null)
  if (!occupied.every(isCell)) return false
  const cells = occupied.map(position => data.cells[position])
  return cells.every((cell, index) => cell.open && cells.slice(0, index).every(other => other.row !== cell.row && other.col !== cell.col))
    && value.notes.every(list => Array.isArray(list) && list.every(isCell))
    && value.crosses.every(isCell) && value.read.every(mark => typeof mark === 'string')
}

function validRecord(value: unknown, data: CaseData): value is RecordState {
  if (!isObject(value) || value.version !== 1 || !isBoard(value.board, data)
    || !Array.isArray(value.past) || !Array.isArray(value.future)
    || !value.past.every(board => isBoard(board, data)) || !value.future.every(board => isBoard(board, data))
    || !(value.selected === null || isIndex(value.selected, data.people.length))
    || !toolsList.includes(value.tool as Tool) || (value.view !== 'scene' && value.view !== 'grid')
    || (value.guided && data.raw.id !== '00') || typeof value.guided !== 'boolean' || typeof value.started !== 'boolean' || typeof value.solved !== 'boolean'
    || typeof value.completed !== 'boolean' || !isObject(value.hint)
    || typeof value.hint.key !== 'string' || !isIndex(value.hint.level, 4)
    || (value.hint.step !== undefined && !isIndex(value.hint.step, Number.MAX_SAFE_INTEGER))
    || typeof value.hint.used !== 'number' || !Number.isSafeInteger(value.hint.used) || value.hint.used < 0) return false
  return !value.solved || (value.completed && Boolean(validate(data, value.board.positions)))
}

export interface StorageAccess {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function restoreRecord(data: CaseData, value: unknown) {
  if (!validRecord(value, data)) return initialRecord(data)
  return {
    ...value,
    board: clearPlacedNotes(value.board),
    past: value.past.map(clearPlacedNotes),
    future: value.future.map(clearPlacedNotes),
  }
}

export function loadRecord(data: CaseData, storage: StorageAccess) {
  const json = storage.getItem(keyFor(data))
  if (json !== null) {
    try { return restoreRecord(data, JSON.parse(json)) } catch { /* recover this file independently */ }
  }
  return initialRecord(data)
}
export const saveRecord = (data: CaseData, record: RecordState, storage: StorageAccess) => storage.setItem(keyFor(data), JSON.stringify(record))
export const lastCaseKey = prefix + 'active'
