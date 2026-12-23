import { candidates, coord, roomLocative, validate, type CaseData } from './rules'

export interface Deduction {
  kind: 'line' | 'pair' | 'room'
  question: string
  reason: string
  focus: number[]
  removed: { person: number; cells: number[] }[]
  fixed: { person: number; cell: number }[]
}

export function deduce(data: CaseData, placements: (number | null)[] = []) {
  const options = candidates(data).map((cells, i) => {
    const index = placements[i]
    return index == null ? cells : cells.filter(cell => cell === index)
  })
  const steps: Deduction[] = []
  const suspects = data.people.slice(0, data.victim).map((_, i) => i)
  const names = data.people.map(person => person.name)
  const victim = data.victim

  function apply(kind: Deduction['kind'], question: string, reason: string, focus: number[], people: number[], keep: (cell: number) => boolean) {
    const removed = people.flatMap(person => {
      const cells = options[person].filter(index => !keep(index))
      return cells.length ? [{ person, cells }] : []
    })
    if (!removed.length) return false
    const fixed: Deduction['fixed'] = []
    for (const change of removed) {
      options[change.person] = options[change.person].filter(keep)
      if (options[change.person].length === 1) fixed.push({ person: change.person, cell: options[change.person][0] })
    }
    steps.push({ kind, question, reason, focus, removed, fixed })
    return true
  }

  const allPeople = names.map((_, i) => i)
  const lineNumbers = Array.from({ length: data.size }, (_, i) => i + 1)
  const roomNumbers = data.raw.odalar.map((_, i) => i + 1)
  const roomOf = (index: number) => data.cells[index].room

  function narrow(): boolean {
    for (const axis of ['row', 'col'] as const) {
      const label = axis === 'row' ? 'satır' : 'sütun'
      const object = axis === 'row' ? 'satırı' : 'sütunu'
      const lineOf = (index: number) => data.cells[index][axis]
      const cellsOn = (lines: number[]) => data.cells.filter(cell => lines.includes(cell[axis])).map(cell => cell.index)
      const linesFor = options.map(list => [...new Set(list.map(lineOf))])
      for (const person of allPeople) {
        if (linesFor[person].length !== 1) continue
        const [line] = linesFor[person]
        if (apply('line',
          `${names[person]} için kalan kareler hangi ${label}da?`,
          `${names[person]} için bütün adaylar ${line}. ${label}da. Bu ${object} başka biri kullanamaz.`,
          cellsOn([line]), allPeople.filter(i => i !== person), cell => lineOf(cell) !== line,
        )) return true
      }
      if (names.length === data.size) {
        for (const line of lineNumbers) {
          const possible = allPeople.filter(i => linesFor[i].includes(line))
          if (possible.length !== 1) continue
          const [person] = possible
          if (apply('line',
            `${line}. ${object} kim kullanabilir?`,
            `Her ${label} kullanılmalı. ${line}. ${label}a yalnız ${names[person]} girebildiği için bu ${label} ona ayrılır.`,
            cellsOn([line]), [person], cell => lineOf(cell) === line,
          )) return true
        }
      }
      for (const a of allPeople) for (const b of allPeople.slice(a + 1)) {
        const shared = [...new Set([...linesFor[a], ...linesFor[b]])].sort((x, y) => x - y)
        if (shared.length !== 2) continue
        if (apply('pair',
          `${names[a]} ve ${names[b]} birlikte hangi iki ${object} kullanabilir?`,
          `${names[a]} ile ${names[b]} için yalnız ${shared.join(' ve ')} numaralı ${label}lar kalıyor. İkisi bu hatları paylaşır.`,
          cellsOn(shared), allPeople.filter(i => i !== a && i !== b), cell => !shared.includes(lineOf(cell)),
        )) return true
      }
    }

    const victimRooms = new Set(options[victim].map(roomOf))
    for (const room of roomNumbers) {
      const name = data.raw.odalar[room - 1]
      const where = roomLocative(name)
      const roomCells = data.cells.filter(cell => cell.room === room).map(cell => cell.index)
      const possible = suspects.filter(i => options[i].some(cell => roomOf(cell) === room))
      const certain = possible.filter(i => options[i].every(cell => roomOf(cell) === room))
      if (possible.length === 0 || certain.length >= 2) {
        if (apply('room',
          `${where} kurbanla yalnız kalabilecek tam bir şüpheli var mı?`,
          possible.length === 0 ? `${where} bulunabilecek şüpheli kalmadı. Kurban burada olamaz.`
            : `${where} en az iki şüpheli bulunmak zorunda. Kurban burada olamaz.`,
          roomCells, [victim], cell => roomOf(cell) !== room,
        )) return true
      }
      const victimHere = victimRooms.size === 1 && victimRooms.has(room)
      if ((data.raw.bosOdaYok || victimHere) && possible.length === 1) {
        if (apply('room',
          `${where} kim bulunabilir?`,
          `${where} bir şüpheli olmalı ve buraya yalnız ${names[possible[0]]} girebiliyor.`,
          roomCells, possible, cell => roomOf(cell) === room,
        )) return true
      }
      if (certain.length === 1 && (victimHere || (data.raw.bosOdaYok && suspects.length === roomNumbers.length))) {
        if (apply('room',
          `${where} ikinci bir şüpheli bulunabilir mi?`,
          `${names[certain[0]]} ${where.toLocaleLowerCase('tr')} bulunmak zorunda. ${victimHere
            ? 'Kurbanın yanında yalnız bir şüpheli olabilir.' : 'Oda ve şüpheli sayıları eşit, her odada bir şüpheli olmalı.'}`,
          roomCells, possible.filter(i => i !== certain[0]), cell => roomOf(cell) !== room,
        )) return true
      }
    }
    return false
  }

  while (options.every(list => list.length > 0) && narrow()) { /* one justified elimination per iteration */ }
  return {
    initial: candidates(data),
    options,
    steps,
    contradiction: options.some(list => list.length === 0),
    solution: options.every(list => list.length === 1) ? validate(data, options.map(list => list[0])) : null,
  }
}

export function explainStep(data: CaseData, step: Deduction) {
  const removed = step.removed.map(change =>
    `${data.people[change.person].name} için ${change.cells.map(cell => coord(data.cells[cell])).join(', ')} elenir.`)
  const fixed = step.fixed.map(change => `${data.people[change.person].name} için ${coord(data.cells[change.cell])} kalır.`)
  return [step.reason, ...removed, ...fixed].join(' ')
}
