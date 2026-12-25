import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { X } from 'lucide-react'
import { coord, furniture, sharesLine, type CaseData, type Solution } from '../game/rules'
import type { RecordState } from '../game/progress'
import { FurnitureArt, Portrait } from './art'

export const roomColors = ['#e3e6d1', '#dce6e2', '#eee1c9', '#e8ddd6', '#e3e2ec']

function Walls({ data }: { data: CaseData }) {
  return <svg className="walls" viewBox={`0 0 ${data.size} ${data.size}`} aria-hidden="true">
    {data.cells.flatMap(({ row, col, index, edges }) => {
      const paths = [
        edges[0] && `M${col - 1} ${row - 1}h1`,
        col === data.size && `M${col} ${row - 1}v1`,
        row === data.size && `M${col - 1} ${row}h1`,
        edges[3] && `M${col - 1} ${row - 1}v1`,
      ]
      return paths.map((path, i) => path ? <path key={index * 4 + i} d={path} vectorEffect="non-scaling-stroke"/> : null)
    })}
  </svg>
}

export function MiniPlan({ data }: { data: CaseData }) {
  return <svg className="mini-plan" viewBox={`-.1 -.1 ${data.size + .2} ${data.size + .2}`} aria-hidden="true">
    {data.cells.map(cell => <g key={cell.index} transform={`translate(${cell.col - 1} ${cell.row - 1})`}>
      <rect width="1" height="1" fill={roomColors[cell.room - 1]} stroke="#777559" strokeWidth=".024"/>
      {cell.floor !== '.' && <rect x=".31" y=".31" width=".38" height=".38" rx=".05" fill={cell.open ? '#a3ad90' : '#a09b84'}/>}
      <path d={`${cell.edges[0] ? 'M0 0h1' : ''}${cell.edges[1] ? 'M1 0v1' : ''}${cell.edges[2] ? 'M0 1h1' : ''}${cell.edges[3] ? 'M0 0v1' : ''}`} stroke="#4c5547" fill="none" strokeWidth=".066"/>
    </g>)}
  </svg>
}

interface BoardProps {
  data: CaseData
  record: RecordState
  result: Solution | null
  hint: number[]
  candidates: number[]
  onCell: (index: number) => void
  onFocusCell: (index: number) => void
}

export function Board({ data, record, result, hint, candidates, onCell, onFocusCell }: BoardProps) {
  const [cursor, setCursor] = useState(0)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const { board, selected, view } = record
  const roomFirst = data.raw.odalar.map((_, i) => data.cells.find(cell => cell.room === i + 1)?.index)
  const numbers = Array.from({ length: data.size }, (_, i) => i + 1)
  const first = Math.min(cursor, data.cells.length - 1)

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const { row, col } = data.cells[index]
    let to = index
    if (event.key === 'ArrowUp' && row > 1) to -= data.size
    else if (event.key === 'ArrowDown' && row < data.size) to += data.size
    else if (event.key === 'ArrowLeft' && col > 1) to -= 1
    else if (event.key === 'ArrowRight' && col < data.size) to += 1
    if (event.key.startsWith('Arrow')) {
      event.preventDefault()
      refs.current[to]?.focus()
    }
  }

  return <div className={`plan-layout ${view === 'grid' ? 'worksheet' : 'scene'} ${result ? 'revealed' : ''}`}
    style={{ '--size': data.size } as CSSProperties}>
    <div className="column-numbers" aria-hidden="true">{numbers.map(number => <span key={number}>{number}</span>)}</div>
    <div className="row-numbers" aria-hidden="true">{numbers.map(number => <span key={number}>{number}</span>)}</div>
    <div className="plan" role="group" aria-label={view === 'scene' ? 'Olay yeri planı' : 'Çözüm ızgarası'}>
      {data.cells.map(cell => {
        const { index } = cell
        const occupant = board.positions.indexOf(index)
        const closed = occupant === -1 && board.positions.some(position => position !== null && sharesLine(cell, data.cells[position]))
        const notes = !closed && occupant === -1 ? board.notes.flatMap((list, person) => list.includes(index) ? [person] : []) : []
        const candidate = candidates.includes(index)
        const crossed = board.crosses.includes(index)
        const blocked = board.obstacles && !cell.open
        const muted = result !== null && result.room !== cell.room
        const important = result && (occupant === result.killer || occupant === data.victim)
        const name = data.raw.odalar[cell.room - 1]
        const occupantName = occupant === -1 ? '' : data.people[occupant].name
        const details = [
          coord(cell), name, furniture[cell.floor].name, cell.open ? 'Uygun zemin' : 'Engel',
          occupantName ? `Yerleşen: ${occupantName}` : '', closed ? 'Satır veya sütun kapalı' : '',
          crossed ? 'Oyuncu tarafından elendi' : '',
          candidate && selected !== null ? `${data.people[selected].name} için aday kare` : '',
          notes.length ? `Adaylar: ${notes.map(person => data.people[person].name).join(', ')}` : '',
        ].filter(Boolean).join('. ')
        return <button key={index} ref={node => { refs.current[index] = node }}
          type="button" className={`cell ${closed ? 'closed' : ''} ${muted ? 'muted' : ''} ${hint.includes(index) ? 'hinted' : ''}`}
          style={{ '--room-bg': roomColors[cell.room - 1] } as CSSProperties}
          tabIndex={index === first ? 0 : -1}
          aria-label={details}
          data-cell={`${cell.row},${cell.col}`}
          onFocus={() => { setCursor(index); onFocusCell(index) }}
          onKeyDown={event => move(event, index)}
          onClick={() => onCell(index)}>
          <span className="tile-content" aria-hidden="true">
            {roomFirst.includes(index) && <span className="room-number">{cell.room}</span>}
            {view === 'scene' && <FurnitureArt floor={cell.floor}/>}
            {blocked && <span className="physical-cross"><X size={22} strokeWidth={1.6}/></span>}
            {crossed && <span className="user-cross"><X size={26} strokeWidth={2.3}/></span>}
            {candidate && <span className="candidate-mark"/>}
            {notes.length > 0 && <span className={`tile-notes ${notes.length > 3 ? 'many-notes' : ''}`}>
              {notes.map(person => <span key={person} className={person === selected ? 'active-note' : ''}>{data.people[person].name[0]}</span>)}
            </span>}
            {occupant !== -1 && <span className={`occupant ${occupant === data.victim ? 'victim' : ''} ${important ? 'identified' : ''}`}>
              {important ? <Portrait name={occupantName} victim={occupant === data.victim}/> : occupantName.slice(0, 2)}
            </span>}
          </span>
        </button>
      })}
      <Walls data={data}/>
    </div>
  </div>
}
