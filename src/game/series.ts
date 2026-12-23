import { deduce } from './deduction'
import { levels, profiles, type Level } from './levels'
import { initialRecord, restoreRecord, type RecordState, type StorageAccess } from './progress'
import { compileCase, type CaseData } from './rules'

export interface Series {
  level: Level
  number: number
  completed: number
  recent: string[]
  data: CaseData
  record: RecordState
}

export type SeriesByLevel = Partial<Record<Level, Series>>

export function newFile(level: Level, data: CaseData, previous?: Series): Series {
  return {
    level, data, record: initialRecord(data),
    number: (previous?.number ?? 0) + 1,
    completed: previous?.completed ?? 0,
    recent: [data.raw.baslik, ...(previous?.recent ?? [])].slice(0, 10),
  }
}

export function updateSeries(series: Series, record: RecordState): Series {
  const firstSolve = record.completed && !series.record.completed
  return { ...series, record, completed: series.completed + Number(firstSolve) }
}

// Replace one difficulty atomically. Store the puzzle itself, never a solution,
// so later generator changes cannot move the squares beneath an existing save.
const keyFor = (level: Level) => 'son-kare:v1:series:' + level

export function saveSeries({ data, ...series }: Series, storage: StorageAccess) {
  storage.setItem(keyFor(series.level), JSON.stringify({ ...series, raw: data.raw }))
}

export function loadSeries(storage: StorageAccess): SeriesByLevel {
  const result: SeriesByLevel = {}
  for (const level of levels) {
    const json = storage.getItem(keyFor(level))
    if (!json) continue
    try {
      const { raw, record, number, completed, recent } = JSON.parse(json)
      const size = profiles[level].size
      if (!Number.isSafeInteger(number) || number < 1 || !Number.isSafeInteger(completed) || completed < 0 || completed > number
        || !Array.isArray(recent) || recent.length > 10 || !recent.every(item => typeof item === 'string')
        || typeof raw.id !== 'string' || !raw.id.startsWith(`s${levels.indexOf(level) + 1}-`)
        || (raw.kapanis !== undefined && typeof raw.kapanis !== 'string') || typeof raw.bosOdaYok !== 'boolean'
        || typeof raw.baslik !== 'string' || typeof raw.giris !== 'string' || typeof raw.kurban !== 'string'
        || raw.plan.length !== size || raw.odalar.length !== size - 1 || raw.supheliler.length !== size - 1
        || !raw.odalar.every((room: unknown) => typeof room === 'string')
        || !raw.supheliler.every((person: unknown) => Array.isArray(person) && typeof person[0] === 'string')) continue
      const data = compileCase(raw)
      if (!deduce(data).solution) continue
      result[level] = { level, data, record: restoreRecord(data, record), recent, number, completed }
    } catch { /* A damaged puzzle must not affect the other levels or the campaign. */ }
  }
  return result
}
