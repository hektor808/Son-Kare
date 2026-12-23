import { ArrowLeft, ArrowUpRight, Check, Circle, Infinity as InfinityIcon } from 'lucide-react'
import { cases, difficulties, difficulty } from '../game/data'
import type { RecordState } from '../game/progress'
import { MiniPlan } from './board'

export function Archive({ records, onOpen, onBack, endlessCount, onEndless }: {
  endlessCount: number; onEndless: () => void
  records: Record<string, RecordState>; onOpen: (id: string) => void; onBack: () => void
}) {
  const completed = cases.filter(data => records[data.raw.id].completed).length
  return <main className="archive shell">
    <button className="quiet back-link" onClick={onBack}><ArrowLeft size={16}/> Açık dosyaya dön</button>
    <div className="archive-head">
      <div><h1>Vaka defteri</h1><p>İstanbul’un on dosyasını incele</p></div>
      <div className="archive-count"><strong>{completed} / {cases.length}</strong><span>Dosya kapandı</span></div>
    </div>
    <div className="film-strip" aria-label={`${completed} dosya çözüldü`}>
      {cases.map(data => <button key={data.raw.id} className={records[data.raw.id].completed ? 'exposed' : ''} onClick={() => onOpen(data.raw.id)}
        aria-label={`Dosya ${data.raw.id} · ${data.raw.baslik}`}>
        {records[data.raw.id].completed ? <MiniPlan data={data}/> : data.raw.id}
      </button>)}
    </div>
    <button className="archive-endless" onClick={onEndless}>
      <InfinityIcon size={36}/>
      <span><strong>Sonsuz vaka</strong><small>{endlessCount ? `${endlessCount} vaka çözüldü` : 'Zorluğu seç, yeni bir vaka üret.'}</small></span>
      <ArrowUpRight size={20}/>
    </button>
    {difficulties.map(level => <section className="case-level" key={level} aria-label={level}>
      <h2>{level}</h2>
      <div className="case-list">{cases.filter(data => difficulty(data.raw.id) === level).map(data => {
        const record = records[data.raw.id]
        const status = record.completed ? 'Çözüldü' : record.started ? 'Devam ediyor' : 'Başlanmadı'
        return <button className="case-file" onClick={() => onOpen(data.raw.id)} key={data.raw.id}>
          <div className="case-thumb"><MiniPlan data={data}/></div>
          <div className="file-caption"><span className="eyebrow">Dosya {data.raw.id} · {data.size} × {data.size} · {data.victim} şüpheli</span>
            <strong>{data.raw.baslik}</strong>
            <span className={`file-status ${record.completed ? 'complete' : ''}`}>
              {record.completed ? <Check size={14}/> : <Circle size={10}/>} {status}
            </span>
          </div>
          <ArrowUpRight size={17} className="file-arrow"/>
        </button>
      })}</div>
    </section>)}
  </main>
}
