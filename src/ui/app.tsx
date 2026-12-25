import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight, BookOpen, Check, ChevronDown, CircleHelp, Crosshair, Eraser, Fingerprint,
  FolderOpen, Grid2X2, Images, Infinity as InfinityIcon, Layers, Lightbulb, Map, Pencil, Redo2, RotateCcw, ScanLine,
  Search, Target, Undo2, X,
} from 'lucide-react'
import { cases, difficulty } from '../game/data'
import { deduce } from '../game/deduction'
import { hintFor, reviewPlacement, tutorial } from '../game/guidance'
import { commit, initialRecord, lastCaseKey, loadRecord, redo, saveRecord, toggle, undo, useTool, type RecordState, type Tool } from '../game/progress'
import { coord, furniture, roomLocative, statement, validate, type CaseData, type Floor } from '../game/rules'
import { loadSeries, newFile, saveSeries, updateSeries, type Series, type SeriesByLevel } from '../game/series'
import type { Level } from '../game/levels'
import { Emblem, FurnitureArt, Portrait } from './art'
import { Board, roomColors } from './board'
import { Endless } from './endless'
import { Archive } from './archive'
import { Portraits } from './portraits'
import { Dialog } from './dialog'

type Modal = 'portraits' | 'endless' | 'next' | 'help' | 'legend' | 'reset' | 'accuse' | 'proof' | null

const tools = [
  { id: 'inspect', label: 'İncele', Icon: Search },
  { id: 'note', label: 'Not al', Icon: Pencil },
  { id: 'exclude', label: 'Ele', Icon: X },
  { id: 'place', label: 'Yerleştir', Icon: Target },
  { id: 'erase', label: 'Sil', Icon: Eraser },
] as const

function boot() {
  const fresh = Object.fromEntries(cases.map(data => [data.raw.id, initialRecord(data)]))
  try {
    const storage = window.localStorage
    const stored = storage.getItem(lastCaseKey) ?? '00'
    const records = Object.fromEntries(cases.map(data => [data.raw.id, loadRecord(data, storage)]))
    const series = loadSeries(storage)
    const found = Object.hasOwn(records, stored) || Object.values(series).some(file => file.data.raw.id === stored)
    return { id: found ? stored : '00', records, series, available: true }
  } catch {
    return { id: '00', records: fresh, series: {}, available: false }
  }
}

export function App() {
  const [loaded] = useState(boot)
  const [records, setRecords] = useState(loaded.records)
  const [series, setSeries] = useState<SeriesByLevel>(loaded.series)
  const [id, setId] = useState(loaded.id)
  const [available, setAvailable] = useState(loaded.available)
  const [archive, setArchive] = useState(false)
  const [modal, setModal] = useState<Modal>(null)
  const [accused, setAccused] = useState<number | null>(null)
  const [accuseError, setAccuseError] = useState('')
  const [notice, setNotice] = useState('')
  const placeButton = useRef<HTMLButtonElement>(null)
  const [focused, setFocused] = useState<number | null>(null)
  const [showCandidates, setShowCandidates] = useState(false)
  const [proofIndex, setProofIndex] = useState(0)
  const caseIndex = cases.findIndex(item => item.raw.id === id)
  const files = Object.values(series)
  const file = files.find(item => item.data.raw.id === id)
  const initialLevel = file?.level ?? files.find(item => !item.record.solved)?.level ?? 'Orta'
  const data = file?.data ?? cases[caseIndex]
  const record = file?.record ?? records[id]
  const [hintVisible, setHintVisible] = useState(record.hint.used > 0)
  const endlessCount = files.reduce((sum, item) => sum + item.completed, 0)
  const { board, selected } = record
  const active = selected === null ? null : data.people[selected]
  const result = record.solved ? validate(data, board.positions) : null
  const solvedCount = Object.values(records).filter(item => item.completed).length
  const unplacedPeople = data.people.filter((_, i) => board.positions[i] === null)
  const placementCount = data.people.length - unplacedPeople.length
  const review = result || (!placementCount && !showCandidates) ? null : reviewPlacement(data, board.positions)
  const canShowCandidates = selected !== null && board.positions[selected] === null
  const victimBlocked = selected === data.victim && Boolean(review?.warning)
  const candidateCells = showCandidates && canShowCandidates && !victimBlocked ? review?.options[selected] ?? [] : []
  const inspected = focused === null ? null : data.cells[focused]
  const lesson = record.guided && !result ? tutorial(data, record) : null
  const hint = !result && record.hint.used ? hintFor(data, record) : null
  const hintLevel = hint && hint.key === record.hint.key ? record.hint.level : 0
  const proof = modal === 'proof' && result ? deduce(data) : null

  function storeFile(next: Series) {
    setSeries(previous => ({ ...previous, [next.level]: next }))
    try { saveSeries(next, window.localStorage) } catch { setAvailable(false) }
  }

  function createFile(level: Level, puzzle: CaseData) {
    storeFile(newFile(level, puzzle, series[level]))
    openCase(puzzle.raw.id)
  }

  function update(next: RecordState) {
    if (next === record) return
    if (file) return storeFile(updateSeries(file, next))
    setRecords(previous => ({ ...previous, [id]: next }))
    try { saveRecord(data, next, window.localStorage) } catch { setAvailable(false) }
  }

  function openCase(nextId: string) {
    setId(nextId)
    setArchive(false)
    setFocused(null)
    setModal(null)
    setNotice('')
    setHintVisible(false)
    setShowCandidates(false)
    try { window.localStorage.setItem(lastCaseKey, nextId) } catch { setAvailable(false) }
    window.scrollTo(0, 0)
  }

  function openArchive() {
    setArchive(true)
    setModal(null)
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !modal && !archive && selected !== null) {
        update({ ...record, selected: null })
        setNotice('Kişi seçimi kaldırıldı.')
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  })

  function selectTool(tool: Tool) {
    update({ ...record, tool })
    setNotice('')
  }

  function applyTool(index: number) {
    const { next, message } = useTool(data, record, index)
    setFocused(index)
    update(next)
    setNotice(message)
  }

  function markObstacles() {
    update(commit(record, { ...board, obstacles: !board.obstacles }))
    setNotice(board.obstacles ? 'Engel işaretleri gizlendi.' : `${data.cells.filter(cell => !cell.open).length} engel işaretlendi.`)
  }

  function startAccusation() {
    setAccused(selected !== null && selected < data.victim ? selected : null)
    setAccuseError('')
    setModal('accuse')
  }

  function accuse() {
    if (accused === null) {
      setAccuseError('Önce bir şüpheli seç.')
      return
    }
    const solution = validate(data, board.positions)
    if (!solution || solution.killer !== accused) {
      setAccuseError('Suçlama doğrulanmadı. İfadeleri, yerleşimleri ve kararını gözden geçir.')
      return
    }
    update({ ...record, completed: true, started: true, solved: true })
    setNotice('Dosya kapandı.')
    setModal(null)
  }

  function showHint() {
    const target = hintFor(data, record)
    const same = record.hint.key === target.key
    const advance = same && record.hint.level === 3 && target.more && hintVisible
    const level = same && !advance ? Math.min(3, record.hint.level + Number(hintVisible || record.hint.level === 0)) : 1
    const step = same ? (record.hint.step ?? 0) + Number(advance) : 0
    update({ ...record, started: true, hint: { key: target.key, level, step, used: record.hint.used + 1 } })
    setHintVisible(true)
  }

  const close = () => setModal(null)
  return <>
    <header className="masthead">
      <div className="shell masthead-inner">
        <button className="brand" onClick={() => openCase(id)} aria-label="Son Kare, açık dosyaya dön">
          <span className="brand-icon"><Emblem/></span>
          <span><strong>SON KARE</strong><small>İSTANBUL VAKA DEFTERİ</small></span>
        </button>
        <nav aria-label="Ana menü">
          <button className="nav-button endless-button" onClick={() => setModal('endless')}><InfinityIcon size={20}/> <span>Sonsuz vaka</span></button>
          <button className={`nav-button ${archive ? 'nav-active' : ''}`} onClick={openArchive}><BookOpen size={17}/> <span>Vaka defteri</span></button>
          <button className="nav-button help-button" onClick={() => setModal('help')}><CircleHelp size={17}/> <span>Nasıl oynanır?</span></button>
        </nav>
      </div>
    </header>

    {archive ? <Archive records={records} endlessCount={endlessCount} onEndless={() => setModal('endless')} onOpen={openCase} onBack={() => openCase(id)}/> : <main className="shell game">
      {!available && <p className="storage-notice" role="status">Yerel kayıt kullanılamıyor. İlerlemen bu oturumda bellekte tutulur.</p>}
      <section className="case-heading" aria-labelledby="case-title">
        <div>
          <div className="case-meta"><span className="case-index">{file
            ? <><InfinityIcon size={16}/> Sonsuz · Vaka {file.number}</>
            : <><FolderOpen size={14}/> Dosya {id}</>}</span><span className="meta-dot"/><span>{file?.level ?? difficulty(id)}</span></div>
          <h1 id="case-title">{data.raw.baslik}</h1>
          <p>{data.raw.giris}</p>
          {data.raw.bosOdaYok && <span className="occupancy-rule"><Layers size={15}/> Boş oda yoktu</span>}
        </div>
        {file ? <button className="case-counter series-count" onClick={() => setModal('endless')}>
          <InfinityIcon size={22}/> {endlessCount} sonsuz vaka çözüldü
        </button> : <button className="case-counter" onClick={openArchive} aria-label={`${solvedCount} / ${cases.length} dosya çözüldü. Vaka defterini aç`}>
          <span className="case-pips" aria-hidden="true">{cases.map(item => <span key={item.raw.id} className={`${records[item.raw.id].completed ? 'complete' : ''} ${item.raw.id === id ? 'current' : ''}`}/>)}</span>
          {solvedCount} / {cases.length} dosya çözüldü
        </button>}
      </section>

      <div className="workbench">
        <section className="plan-panel" aria-label="Olay yeri ve tahta araçları">
          <header className="plan-header">
            <div className="view-switch" role="group" aria-label="Tahta görünümü">
              <button aria-pressed={record.view === 'scene'} onClick={() => update({ ...record, view: 'scene' })}><Map size={16}/> Olay yeri</button>
              <button aria-pressed={record.view === 'grid'} onClick={() => update({ ...record, view: 'grid' })}><Grid2X2 size={15}/> Çözüm ızgarası</button>
            </div>
            <button className="quiet legend-button" onClick={() => setModal('legend')}><Layers size={16}/> <span>Eşya anahtarı</span></button>
          </header>

          <div className="plan-paper">
            <div className="plan-caption">
              <span><ScanLine size={14}/> KAT PLANI</span>
              <span className="plan-scale">{data.size} × {data.size}</span>
            </div>
            <div className="plan-inner">
              <Board key={id} data={data} record={record} result={result} hint={hintVisible && hintLevel >= 2 && hint ? hint.focus : []} candidates={candidateCells}
                onCell={applyTool} onFocusCell={index => setFocused(index)}/>
            </div>
            <div className="plan-notes">
              <div className="room-key">{data.raw.odalar.map((name, i) => <span key={name}><i style={{ background: roomColors[i] }}>{i + 1}</i>{name}</span>)}</div>
              <div className="plan-detail" aria-live="off">{inspected
                ? <><strong>{coord(inspected)}</strong><span>{data.raw.odalar[inspected.room - 1]} · {furniture[inspected.floor].name} · {inspected.open ? 'Uygun' : 'Engel'}</span></>
                : <><Crosshair size={15}/><span>Bir kareyi incele</span></>}</div>
            </div>
          </div>

          <div className="controls">
            <div className="tool-row" role="group" aria-label="Tahta araçları">
              {tools.map(({ id: tool, label, Icon }) => <button key={tool} aria-pressed={record.tool === tool}
                ref={tool === 'place' ? placeButton : undefined} onClick={() => selectTool(tool)} disabled={Boolean(result) && tool !== 'inspect'}><Icon size={18}/> {label}</button>)}
            </div>
            <div className="history" role="group" aria-label="Hamle geçmişi">
              <button className="icon-button" title="Geri al" aria-label="Geri al" disabled={!record.past.length || Boolean(result)}
                onClick={() => { update(undo(record)); setNotice('Son hamle geri alındı.') }}><Undo2 size={17}/></button>
              <button className="icon-button" title="Yinele" aria-label="Yinele" disabled={!record.future.length || Boolean(result)}
                onClick={() => { update(redo(record)); setNotice('Hamle yinelendi.') }}><Redo2 size={17}/></button>
              <button className="icon-button" title="Dosyayı sıfırla" aria-label="Dosyayı sıfırla"
                onClick={() => setModal('reset')}><RotateCcw size={16}/></button>
            </div>
          </div>
          <div className="plan-actions">
            {!result && <p className="placement-warning" role="status">{placementCount > 0 ? review?.warning : ''}</p>}
            {(!result && (record.view === 'grid' || board.obstacles)) && <button className="quiet obstacle-button" aria-pressed={board.obstacles}
              onClick={markObstacles}><Grid2X2 size={15}/>{board.obstacles ? 'Engel işaretlerini gizle' : 'Engelleri işaretle'}</button>}
            {!result && canShowCandidates && <button className="quiet candidate-button"
              aria-pressed={showCandidates} onClick={() => setShowCandidates(!showCandidates)}>
              <Target size={15}/> Aday kareleri göster
            </button>}
            <p className={`feedback ${notice ? 'has-notice' : ''}`} role="status" aria-live="polite">{notice}</p>
          </div>
        </section>

        <aside className="evidence" aria-label="İfadeler ve soruşturma">
          <div className="dossier">
            <div className="dossier-head"><div><p className="eyebrow"><Fingerprint size={15}/> SORUŞTURMA</p><h2>İfadeler</h2></div>
              <span className="suspect-count">{data.victim} şüpheli</span>
            </div>
            <div className={`person-picker ${data.people.length > 3 ? 'extended' : ''}`} aria-label="Kişi seç">
              {data.people.map((person, i) => <button key={person.name} className={`person-card ${person.victim ? 'victim-card' : ''}`}
                aria-pressed={selected === i} aria-label={person.victim ? `${person.name}, Kurban` : person.name}
                onClick={() => { update({ ...record, selected: i }); setNotice('') }}>
                <span className="photo"><Portrait name={person.name}/>{person.victim && <X className="victim-cross" size={15}/>}</span>
                <strong>{person.name}</strong>
                <span className="person-status">{person.victim && 'Kurban'}{person.victim && board.positions[i] !== null && ' · '}{board.positions[i] !== null ? coord(data.cells[board.positions[i] as number]) : !person.victim && 'Şüpheli'}</span>
              </button>)}
            </div>

            <div className="active-statement" aria-live="polite">
              {active && <button className="statement-photo" aria-label={`Portreyi büyüt · ${active.name}`} onClick={() => setModal('portraits')}>
                <Portrait name={active.name}/>
              </button>}
              <div className="statement-head"><span>{active ? (active.victim ? 'Kurban' : `${possessive(active.name)} ifadesi`) : 'İFADE KARTI'}</span>
                {active && !active.victim && <button aria-pressed={board.read.includes(String(selected))} className="read-button"
                  disabled={Boolean(result)} onClick={() => update(commit(record, { ...board, read: toggle(board.read, String(selected)) }))}>
                  <Check size={15}/> {board.read.includes(String(selected)) ? 'Okundu' : 'Okundu işaretle'}</button>}
              </div>
              {active && !active.victim
                ? <blockquote>{active.clues.map(clue => statement(data, clue)).join(' ')}</blockquote>
                : <p>{active ? 'Kullanılmayan satır ve sütunların kesişimindeki uygun kareyi bul.' : 'İfadesini görmek için bir kişi seç.'}</p>}
            </div>

            <div className="dossier-links">
              <button className="quiet" onClick={() => setModal('portraits')}><Images size={16}/> Portreler</button>
              <details className="all-statements">
                <summary><BookOpen size={15}/> Tüm ifadeler <ChevronDown size={16}/></summary>
                <ul>{data.people.slice(0, data.victim).map(person => <li key={person.name}>
                  <Portrait name={person.name}/><span><strong>{person.name}</strong> {person.clues.map(clue => statement(data, clue)).join(' ')}</span>
                </li>)}</ul>
              </details>
            </div>
          </div>

          {!result && <section className="guidance">
            {lesson && <div className="lesson">
              <div className="lesson-header"><span className="eyebrow"><Lightbulb size={15}/> REHBER · {lesson.step} / 5</span>
                <button className="quiet" onClick={() => update({ ...record, guided: false, started: true })}>Atla</button></div>
              <p>{lesson.text}</p>
              {lesson.action && <button className="quiet lesson-action" onClick={markObstacles}><Grid2X2 size={15}/> {lesson.action}<ArrowRight size={15}/></button>}
            </div>}
            {hintVisible && hint && hintLevel > 0 && <div className="hint-box" role="status">
              <strong>İpucu {hintLevel} / 3</strong>
              <p>{hintLevel === 3 ? hint.reason : hint.question}{hintLevel === 2 && hint.focus.length > 0 && ' İşaretli karelere bak.'}</p>
              <button className="icon-button" aria-label="İpucunu kapat" onClick={() => setHintVisible(false)}><X size={15}/></button>
            </div>}
          </section>}

          {result ? <section className="resolution">
            <span className="stamp" role="status"><Check size={16}/> Dosya kapandı</span>
            <h2>{data.raw.odalar[result.room - 1]}</h2>
            <p><strong>{data.people[result.killer].name}</strong> {coord(data.cells[result.placements[result.killer]])} karesindeydi. {data.raw.kurban} {coord(data.cells[result.placements[data.victim]])} karesindeydi. Bu ikisi {roomLocative(data.raw.odalar[result.room - 1])} yalnız kaldı.</p>
            <ul>{data.people.slice(0, data.victim).flatMap((person, i) => i === result.killer ? [] : [
              <li key={person.name}>{person.name} {roomLocative(data.raw.odalar[data.cells[result.placements[i]].room - 1])} {coord(data.cells[result.placements[i]])} karesindeydi.</li>,
            ])}</ul>
            {data.raw.kapanis && <p className="epilogue">{data.raw.kapanis.replace('{katil}', data.people[result.killer].name)}</p>}
            <button className="quiet proof-button" onClick={() => { setProofIndex(0); setModal('proof') }}><BookOpen size={16}/> Çözümü adım adım incele</button>
            <div className="result-actions">
              {caseIndex === cases.length - 1
                ? <button className="primary" onClick={() => setModal('endless')}><InfinityIcon size={18}/> Sonsuz vaka</button>
                : <button className="primary" onClick={() => file ? setModal('next') : openCase(cases[caseIndex + 1].raw.id)}>
                  Sonraki vaka <ArrowRight size={16}/>
                </button>}
              <button className="quiet" onClick={openArchive}><BookOpen size={16}/> Vaka defteri</button>
            </div>
          </section> : <div className="verdict">
            <div className="progress-line"><span>Yerleşim</span><strong>{placementCount} / {data.people.length}</strong></div>
            <div className="progress-track" aria-hidden="true">{data.people.map((person, i) => <span key={person.name} className={i < placementCount ? 'placed' : ''}/>)}</div>
            <div className="verdict-actions">
              <button className="secondary hint-button" onClick={showHint}><Lightbulb size={17}/> {hintVisible && hintLevel === 3 && hint?.more ? 'Sonraki ipucu' : 'İpucu'}</button>
              <button className="primary" onClick={startAccusation}><Fingerprint size={17}/> Suçla <ArrowRight size={17}/></button>
            </div>
          </div>}
        </aside>
      </div>
    </main>}

    {(modal === 'endless' || modal === 'next') && <Endless series={series} initialLevel={initialLevel}
      startNow={modal === 'next'} onOpen={openCase} onCreate={createFile} onClose={close}/>}

    {modal === 'portraits' && <Portraits people={data.people} selected={selected} onClose={close}/>}

    {modal === 'help' && <Dialog title="Nasıl oynanır?" onClose={close}>
      <ol className="help-list">
        <li><strong>Planı incele.</strong> Boş zemin, sandalye, yatak ve kanepe uygundur. Diğer eşyalar engeldir.</li>
        <li><strong>İfadeleri birlikte değerlendir.</strong> “Yanında” aynı odada ortak kenar demektir. Köşenin yatay ve dikey yönlerinde birer duvar bulunur.</li>
        <li><strong>Herkese bir kare ayır.</strong> Duvarlar satır ve sütun kuralını kesmez. Her satır ve sütunda en fazla bir kişi olabilir. Kişi sayısı plan boyutuna eşitse bütün satır ve sütunlar kullanılır.</li>
        <li><strong>Kurbanı yerleştir.</strong> Kalan satır ve sütunların kesişimindeki tek uygun kareyi bul. X işaretleri hesabı değiştirmez. Dosyada “Boş oda yoktu” yazıyorsa her odada biri olmalı.</li>
        <li><strong>Suçlamayı doğrula.</strong> Kurbanın odasında onunla yalnız kalmış tek bir şüpheli bulunmalı.</li>
      </ol>
      <p>Klavyeyle karelere ok tuşlarıyla geç, aracı Enter veya boşlukla uygula. Escape seçimi ya da pencereyi kapatır.</p>
    </Dialog>}

    {modal === 'legend' && <Dialog title="Eşya anahtarı" onClose={close}>
      <div className="legend-grid">{(Object.entries(furniture) as [Floor, (typeof furniture)[Floor]][]).map(([floor, item]) =>
        <div key={floor}><span className="legend-art"><FurnitureArt floor={floor}/></span><span><strong>{item.name}</strong><small>{item.open ? 'Yerleşilebilir' : 'Engel'}</small></span></div>)}</div>
      <p>Harfler aday notlarını, X elediğin kareleri, tarama kapanan satır ve sütunları gösterir. Aday görünümündeki halka, seçili kişinin ifadesine ve mevcut yerleşimlere uyan kareleri işaretler.</p>
    </Dialog>}

    {modal === 'reset' && <Dialog title="Dosya sıfırlansın mı?" onClose={close}>
      <p>Bu dosyadaki yerleşimler, notlar, hamle geçmişi ve ipuçları silinecek.</p>
      <div className="dialog-actions"><button className="secondary" onClick={close}>Vazgeç</button>
        <button className="danger" onClick={() => { update(initialRecord(data, record.completed)); setFocused(null); setHintVisible(false); setNotice('Dosya sıfırlandı.'); close() }}>Dosyayı sıfırla</button></div>
    </Dialog>}

    {modal === 'accuse' && unplacedPeople.length > 0 && <Dialog title="Yerleşimi tamamla" onClose={close}>
      <p>Suçlamadan önce aşağıdaki kişileri plana yerleştir.</p>
      <p><strong>{unplacedPeople.map(person => person.name).join(', ')}</strong></p>
      <p>Kişi kartını seç, <strong>Yerleştir</strong>’e bas ve planda bir kare seç.</p>
      <div className="dialog-actions"><button className="primary" onClick={() => {
        close()
        requestAnimationFrame(() => placeButton.current?.focus())
      }}>Plana git</button></div>
    </Dialog>}

    {modal === 'accuse' && unplacedPeople.length === 0 && <Dialog title="Kimi suçluyorsun?" onClose={close}>
      <p>Dosya, seçtiğin kişiyle birlikte tüm yerleşimleri değerlendirecek.</p>
      <fieldset className="accusation-list"><legend>Şüpheliler</legend>{data.people.slice(0, data.victim).map((person, i) =>
        <label key={person.name}><input type="radio" name="accused" checked={accused === i} onChange={() => { setAccused(i); setAccuseError('') }}/>
          <Portrait name={person.name}/><strong>{person.name}</strong><span>{coord(data.cells[board.positions[i] as number])}</span></label>)}</fieldset>
      <p className="accuse-error" role="status">{accuseError}</p>
      <div className="dialog-actions"><button className="secondary" onClick={close}>Plana dön</button><button className="primary" onClick={accuse}>Suçlamayı doğrula</button></div>
    </Dialog>}

    {modal === 'proof' && proof && <Dialog title="Çözümü adım adım incele" onClose={close}>
      <div className="proof-step">
        <span className="eyebrow">Adım {proofIndex + 1} / {proof.steps.length + 1}</span>
        {proofIndex === 0 ? <><h3>İfadeler ve zemin</h3><p>Her kişi için zemine ve ifadeye uyan karelerle başla.</p>
          <ul>{proof.initial.map((cells, i) => <li key={data.people[i].name}><strong>{data.people[i].name}</strong> {cells.map(index => coord(data.cells[index])).join(' ')}</li>)}</ul></>
          : <><h3>{proof.steps[proofIndex - 1].question}</h3><p>{proof.steps[proofIndex - 1].reason}</p>
            <ul>{proof.steps[proofIndex - 1].removed.map(change => <li key={change.person}><strong>{data.people[change.person].name}</strong> için {change.cells.map(index => coord(data.cells[index])).join(', ')} elenir.</li>)}
              {proof.steps[proofIndex - 1].fixed.map(change => <li key={`fixed-${change.person}`}><strong>{data.people[change.person].name}</strong> için {coord(data.cells[change.cell])} kesinleşir.</li>)}</ul></>}
      </div>
      <div className="dialog-actions"><button className="secondary" disabled={proofIndex === 0} onClick={() => setProofIndex(proofIndex - 1)}>Önceki adım</button>
        {proofIndex < proof.steps.length
          ? <button className="primary" onClick={() => setProofIndex(proofIndex + 1)}>Sonraki adım <ArrowRight size={16}/></button>
          : <button className="primary" onClick={close}>Plana dön</button>}</div>
    </Dialog>}

    <footer className="shell page-footer"><span><Emblem/> Son Kare</span><span>İstanbul Vaka Defteri</span></footer>
  </>
}

function possessive(name: string) {
  const vowel = 'aeıioöuü'.includes(name.slice(-1).toLocaleLowerCase('tr'))
  const last = [...name.toLocaleLowerCase('tr')].reverse().find(letter => 'aeıioöuü'.includes(letter))
  const ending = last && 'ou'.includes(last) ? 'un' : last && 'öü'.includes(last) ? 'ün' : last && 'aı'.includes(last) ? 'ın' : 'in'
  return `${name}’${vowel ? 'n' : ''}${ending}`
}
