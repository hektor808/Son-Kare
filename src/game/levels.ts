export const levels = ['Kolay', 'Orta', 'Zor', 'Ekstrem'] as const
export type Level = typeof levels[number]

// Bound the ambiguity of individual statements and of the whole cast.
export const profiles = {
  Kolay:   { size: 4, maxOptions: 3, minTotal: 6, maxTotal: 9, minSteps: 4 },
  Orta:    { size: 5, maxOptions: 5, minTotal: 10, maxTotal: 16, minSteps: 7 },
  Zor:     { size: 6, maxOptions: 7, minTotal: 15, maxTotal: 21, minSteps: 9 },
  Ekstrem: { size: 6, maxOptions: 12, minTotal: 22, maxTotal: 33, minSteps: 11 },
}
