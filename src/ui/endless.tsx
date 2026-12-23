import { useEffect, useState } from 'react'
import { ArrowRight, Check, Infinity as InfinityIcon, LoaderCircle } from 'lucide-react'
import { levels, profiles, type Level } from '../game/levels'
import type { CaseData } from '../game/rules'
import type { SeriesByLevel } from '../game/series'
import { MiniPlan } from './board'
import { Dialog } from './dialog'

interface EndlessProps {
  series: SeriesByLevel
  initialLevel: Level
  startNow: boolean
  onOpen: (id: string) => void
  onCreate: (level: Level, data: CaseData) => void
  onClose: () => void
}

export function Endless({ series, initialLevel, startNow, onOpen, onCreate, onClose }: EndlessProps) {
  const [level, setLevel] = useState(initialLevel)
  const [mode, setMode] = useState<'select' | 'confirm' | 'generating' | 'error'>(startNow ? 'generating' : 'select')
  const file = series[level]
  const unfinished = file?.record.started && !file.record.solved

  useEffect(() => {
    if (mode !== 'generating') return
    let worker: Worker
    try {
      worker = new Worker(new URL('../game/generate.worker.ts', import.meta.url), { type: 'module' })
    } catch {
      setMode('error')
      return
    }
    worker.onmessage = (event: MessageEvent<CaseData>) => onCreate(level, event.data)
    worker.onerror = () => setMode('error')
    const recent = [...(file?.recent ?? []), ...Object.values(series).map(item => item.data.raw.baslik)]
    worker.postMessage({ level, recent, previousPlan: file?.data.raw.plan.join('') })
    return () => worker.terminate()
  }, [mode, level, file, series, onCreate])

  if (mode === 'generating') return <Dialog title="Vaka hazırlanıyor" onClose={onClose}>
    <p className="generating" role="status"><LoaderCircle size={20}/> Plan ve çözüm adımları denetleniyor…</p>
  </Dialog>

  if (mode === 'confirm' && file) return <Dialog title="Yeni vaka üretilsin mi?" onClose={onClose}>
    <p><strong>{file.data.raw.baslik}</strong> henüz çözülmedi. Yeni vaka bu dosyanın yerini alacak ve notların silinecek.</p>
    <div className="dialog-actions">
      <button className="secondary" onClick={() => setMode('select')}>Vazgeç</button>
      <button className="danger" onClick={() => setMode('generating')}>Yeni vaka üret</button>
    </div>
  </Dialog>

  return <Dialog title="Sonsuz vaka" onClose={onClose}>
    <p>Her seferinde yeni bir kat planı, farklı ifadeler ve tek bir çözüm. Her zorlukta son dosyan saklanır.</p>
    <fieldset className="level-options">
      <legend className="eyebrow">ZORLUK SEÇ</legend>
      {levels.map((option, index) => {
        const { size } = profiles[option]
        return <label key={option}>
          <input type="radio" name="level" value={option} checked={option === level} onChange={() => setLevel(option)}/>
          <span><strong>{option}</strong><small>{size} × {size} · {size - 1} şüpheli</small>
            {series[option] && <small className="level-status">{series[option].record.solved ? 'Çözüldü' : 'Açık dosya'}</small>}
          </span>
          <span className="level-scale" aria-hidden="true">{levels.map((key, i) => <i className={i <= index ? 'filled' : ''} key={key}/>)}</span>
        </label>
      })}
    </fieldset>
    {file && <button className="resume-file" onClick={() => onOpen(file.data.raw.id)}>
      <MiniPlan data={file.data}/>
      <span><small>{level} · Vaka {file.number}</small><strong>{file.data.raw.baslik}</strong></span>
      <span>{file.record.solved ? <><Check size={14}/> İncele</> : 'Devam et'} <ArrowRight size={15}/></span>
    </button>}
    {mode === 'error' && <p role="alert" className="storage-notice">Vaka hazırlanamadı. Mevcut dosyan korundu. Tekrar dene.</p>}
    <div className="endless-actions">
      <span>{level} · {file?.completed ?? 0} vaka çözüldü</span>
      <button className="primary" onClick={() => setMode(unfinished ? 'confirm' : 'generating')}>
        <InfinityIcon size={19}/> Yeni vaka üret
      </button>
    </div>
  </Dialog>
}
