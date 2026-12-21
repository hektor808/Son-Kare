import rawCases from './cases.json'
import { compileCase } from './rules'

export const cases = rawCases.map(compileCase)

export function difficulty(id: string) {
  const number = Number(id)
  if (number === 0) return 'Rehberli Eğitim'
  if (number <= 3) return 'Acemi Dedektif'
  if (number <= 6) return 'Komiser'
  return 'Başmüfettiş'
}
