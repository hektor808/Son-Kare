import { levels } from './levels'
import rawCases from './cases.json'
import { compileCase } from './rules'

export const cases = rawCases.map(compileCase)

export const difficulties = ['Rehberli Eğitim', ...levels] as const

export function difficulty(id: string) {
  const number = Number(id)
  if (number === 0) return difficulties[0]
  if (number <= 3) return difficulties[1]
  if (number <= 6) return difficulties[2]
  if (number <= 8) return difficulties[3]
  return difficulties[4]
}
