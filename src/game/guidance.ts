import { deduce, explainStep } from './deduction'
import type { RecordState } from './progress'
import { candidates, coord, roomLocative, sharesLine, victimOptions, type CaseData } from './rules'

export function reviewPlacement(data: CaseData, positions: (number | null)[]) {
  const options = candidates(data).map((squares, person) => squares.filter(square =>
    (positions[person] === null || positions[person] === square)
    && positions.every((position, other) => position === null || person === other
      || !sharesLine(data.cells[square], data.cells[position])),
  ))
  const finish = (warning = '') => ({ options, warning })
  const occupied = positions.slice(0, data.victim).filter(index => index !== null)
  const victimPosition = positions[data.victim]
  const wrongStatement = options.findIndex((squares, i) => i !== data.victim && positions[i] !== null && !squares.length)
  if (wrongStatement !== -1) return finish(`${data.people[wrongStatement].name} için seçilen kare ifadeye uymuyor.`)

  if (occupied.length === data.victim) {
    const remaining = victimOptions(data, occupied)
    if (remaining.length === 0) return finish('Kurbana uygun kare kalmadı. Şüphelilerin kullandığı satır ve sütunları gözden geçir.')
    if (remaining.length > 1) return finish('Kurbana birden fazla kare kaldı. Şüpheliler tek bir uygun kare bırakmalı.')
    const [cell] = remaining
    const room = data.raw.odalar[cell.room - 1]
    const roommates = occupied.filter(index => data.cells[index].room === cell.room).length
    if (!roommates) return finish(`Kurban ${roomLocative(room)} yalnız kalıyor. Aynı odada bir şüpheli olmalı.`)
    if (roommates > 1) return finish(`${roomLocative(room)} kurbanla birden fazla şüpheli kalıyor.`)
  }

  const stranded = options.findIndex((squares, i) => i !== data.victim && !squares.length)
  if (stranded !== -1) return finish(`${data.people[stranded].name} için ifadesine uyan boş kare kalmadı. Yerleşimleri gözden geçir.`)

  const suspects = options.slice(0, data.victim)
  const emptyRoom = data.raw.bosOdaYok && data.raw.odalar.find((_, i) =>
    !suspects.some(squares => squares.some(index => data.cells[index].room === i + 1)),
  )
  if (emptyRoom) return finish(`${roomLocative(emptyRoom)} bulunabilecek şüpheli kalmadı. Bu vakada boş oda olmamalı.`)

  options[data.victim] = options[data.victim].filter(index => {
    const cell = data.cells[index]
    const compatible = suspects.map(squares => squares.filter(square => !sharesLine(cell, data.cells[square])))
    if (compatible.some(squares => !squares.length)) return false
    const possible = compatible.filter(squares => squares.some(square => data.cells[square].room === cell.room))
    const required = possible.filter(squares => squares.every(square => data.cells[square].room === cell.room))
    return possible.length > 0 && required.length < 2
  })
  if (!options[data.victim].length) {
    return finish(victimPosition === null ? 'Kurbana uygun kare kalmadı. Kurbanın odasında tam bir şüpheli bulunmalı.'
      : 'Kurbanın odasında yalnızca bir şüpheli kalmalı. Yerleşimleri gözden geçir.')
  }
  return finish()
}

export function tutorial(data: CaseData, record: RecordState) {
  const { positions, crosses, obstacles } = record.board
  const [first, second] = data.people
  const options = candidates(data)
  const blocks = data.cells.filter(cell => !cell.open)
  const remaining = blocks.filter(cell => !crosses.includes(cell.index)).length
  const proof = deduce(data, positions)
  if (proof.contradiction) return { step: 2, text: 'Yerleşimlerden biri ifadelerle çelişiyor. Son konumu gözden geçir.' }
  if (positions[0] === null && positions[1] === null && !obstacles && remaining) {
    return {
      step: 1,
      text: `${first.name}’nin ifadesini oku. İkinci satırda hangi karelerde durabilir?`,
      action: `${blocks.length} engeli işaretle`,
    }
  }
  if (positions[1] === null) {
    const names = [first, second]
    const list = names.map((person, i) => `${person.name} için ${options[i].map(index => coord(data.cells[index])).join(' ve ')}`).join(', ')
    const row = data.cells[options[0][0]].row
    const col = data.cells[options[1][0]].col
    const ordinal = ['birinci', 'ikinci', 'üçüncü', 'dördüncü']
    return {
      step: 2,
      text: `${list} mümkün. ${row}. satır ${first.name}’ye ait. ${second.name} bu satırı kullanamazsa ${ordinal[col - 1]} sütunda neresi kalır?`,
    }
  }
  if (positions[0] === null) {
    const col = data.cells[positions[1]].col
    const available = options[0].filter(index => data.cells[index].col !== col)
    return { step: 3, text: `${col}. sütun kapandı. ${first.name} için yalnız ${available.map(index => coord(data.cells[index])).join(' ve ')} kaldı. Onu bu kareye yerleştir.` }
  }
  const suspects = positions.slice(0, data.victim) as number[]
  const open = victimOptions(data, suspects)
  if (positions[data.victim] === null) {
    const unused = (axis: 'row' | 'col') => [...new Set(data.cells.map(cell => cell[axis]))]
      .filter(line => suspects.every(index => data.cells[index][axis] !== line))
    const rows = unused('row')
    const cols = unused('col')
    return { step: 4, text: `${rows.join(' ve ')} numaralı satırlarla ${cols.join(' ve ')} numaralı sütunların kesişimine bak. Dört karenin üçü engelli. ${data.raw.kurban}’i kalan ${open.map(cell => coord(cell)).join(', ')} karesine yerleştir.` }
  }
  const room = data.cells[positions[data.victim] as number].room
  return { step: 5, text: `${data.raw.kurban}’le ${roomLocative(data.raw.odalar[room - 1]).toLocaleLowerCase('tr')} kim vardı?` }
}

export function hintFor(data: CaseData, record: RecordState, requestedStep = record.hint.step ?? 0) {
  const positions = record.board.positions
  const key = positions.map(index => index ?? '-').join(',')
  const proof = deduce(data, positions)
  const fallback = { key, focus: [] as number[], more: false }

  if (proof.contradiction || (proof.options.every(list => list.length === 1) && !proof.solution)) {
    return { ...fallback, question: 'Hangi konum bir ifadeyle ya da boş kalan hatlarla çelişiyor?',
      reason: 'Bu konumlarla geçerli bir çözüm kalmıyor. Son yerleşimleri ve ifadeleri yeniden incele.' }
  }

  if (positions.slice(0, data.victim).every(index => index !== null) && positions[data.victim] === null) {
    const options = victimOptions(data, positions.slice(0, data.victim) as number[])
    const focus = data.cells.filter(cell => positions.slice(0, data.victim).every(index => {
      const suspect = data.cells[index as number]
      return suspect.row !== cell.row && suspect.col !== cell.col
    })).map(cell => cell.index)
    return { key, focus, more: false, question: 'Kullanılmamış satır ve sütunların kesişiminde hangi kare uygundur?',
      reason: options.length === 1 ? `Kesişimdeki tek engelsiz kare ${coord(options[0])}. Kurbanı bu kareye yerleştirebilirsin.`
        : 'Kesişimde tek engelsiz kare kalmalı. Şüphelilerin yerleşimlerini yeniden incele.' }
  }

  const current = key === record.hint.key ? Math.min(requestedStep, proof.steps.length - 1) : 0
  const step = proof.steps[current]
  const roomStepAfterPlacements = step && positions[data.victim] !== null
    && step.focus.every(index => data.cells[index].room === data.cells[positions[data.victim] as number].room)
    && step.focus.length === data.cells.filter(cell => cell.room === data.cells[positions[data.victim] as number].room).length
  if (step && !roomStepAfterPlacements) return { key, focus: step.focus, more: current < proof.steps.length - 1, question: step.question, reason: explainStep(data, step) }

  return { ...fallback, question: 'Kurbanın odasında kaç şüpheli var?',
    reason: 'Kurbanın odasında tam iki kişi olmalı. Karar vermeden önce diğer odalardaki yerleşimleri de denetle.' }
}
