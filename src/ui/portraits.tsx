import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { names } from '../game/cast'
import { cases } from '../game/data'
import type { CaseData } from '../game/rules'
import { Portrait } from './art'
import { Dialog } from './dialog'

const cast = [...new Set([...names, ...cases.flatMap(file => file.people.map(person => person.name))])]
  .sort(new Intl.Collator('tr').compare)

export function Portraits({ people, selected, onClose }: {
  people: CaseData['people']; selected: number | null; onClose: () => void
}) {
  const [all, setAll] = useState(false)
  const [name, setName] = useState(people[selected ?? 0].name)
  const current = useRef<HTMLButtonElement>(null)
  const list = all ? cast : people.map(person => person.name)
  const index = list.indexOf(name)

  useEffect(() => {
    current.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [name, all])

  function move(step: number) {
    setName(list[(index + step + list.length) % list.length])
  }

  return <Dialog title="Portreler" onClose={onClose} onKeyDown={event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }}>
    <div className="portrait-album">
      <div className="view-switch" role="group" aria-label="Portre seçkisi">
        <button aria-pressed={!all} onClick={() => {
          setAll(false)
          if (!people.some(person => person.name === name)) setName(people[selected ?? 0].name)
        }}>Bu dosya</button>
        <button aria-pressed={all} onClick={() => setAll(true)}>Tüm kadro ({cast.length})</button>
      </div>
      <figure>
        <Portrait name={name}/>
        <button className="icon-button" aria-label="Önceki portre" onClick={() => move(-1)}><ChevronLeft/></button>
        <button className="icon-button" aria-label="Sonraki portre" onClick={() => move(1)}><ChevronRight/></button>
        <figcaption aria-live="polite" aria-atomic="true">
          <strong>{name}</strong>
          <span>{index + 1} / {list.length}</span>
        </figcaption>
      </figure>
      <div className="portrait-strip">
        {list.map(item => <button key={item} aria-pressed={name === item} aria-label={item}
          ref={name === item ? current : null} tabIndex={-1} onClick={() => setName(item)}>
          <Portrait name={item} lazy/>
        </button>)}
      </div>
    </div>
  </Dialog>
}
