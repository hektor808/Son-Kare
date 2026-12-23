import { generateCase, nextSeed } from './generator'
import type { Level } from './levels'

interface Request {
  level: Level
  recent: string[]
  previousPlan?: string
}

self.onmessage = ({ data }: MessageEvent<Request>) => {
  const { level, recent, previousPlan } = data
  for (let attempt = 0; attempt < 5; attempt++) {
    const file = generateCase(level, nextSeed(recent))
    if (file.raw.plan.join('') !== previousPlan) {
      self.postMessage(file)
      return
    }
  }
  throw new Error('Farklı bir kat planı üretilemedi.')
}
