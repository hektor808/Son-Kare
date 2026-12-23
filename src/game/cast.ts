// Group the recurring cast by portrait so the same person is recognizable
// across cases. Unlisted names in hand-written files keep their original look.
const groups = [
  ['Ceyda', 'Deniz', 'Dilek', 'Leyla', 'Pelin', 'Rana', 'Tülin', 'Vildan', 'Yelda'],
  ['Adil', 'Erdal', 'Hasan', 'Mithat', 'Ömer', 'Reşat', 'Şahin', 'Tahir', 'Yavuz'],
  ['Bekir', 'Cevat', 'İrfan', 'Jale', 'Nazım', 'Oktay', 'Oya', 'Uğur', 'Ziya'],
  ['Ayla', 'Esin', 'Filiz', 'Hale', 'İpek', 'Meral', 'Sema', 'Şule', 'Zuhal'],
  ['Banu', 'Fikri', 'Giray', 'Gülay', 'Kaya', 'Kemal', 'Levent', 'Neşe', 'Selim', 'Ümit', 'Veli'],
]

export const names = groups.flat()
const cuts: Record<string, number> = { Lale: 3, Nihat: 2, Ekin: 4, Selma: 3 }
groups.forEach((group, i) => group.forEach(name => { cuts[name] = i }))

export function portraitFor(name: string) {
  const hash = [...name].reduce((total, letter) => total * 7 + letter.charCodeAt(0), 0)
  const cut = cuts[name] ?? Math.floor(hash / 7) % 5
  return { cut, palette: hash % 6 }
}
