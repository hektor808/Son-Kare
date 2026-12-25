// Names available to the endless case generator. The campaign also has
// its own characters, some of whom recur here.
export const names = [
  'Adil', 'Ali', 'Arif', 'Ayla', 'Banu', 'Bekir', 'Belkıs', 'Burhan',
  'Cemil', 'Cevat', 'Ceyda', 'Deniz', 'Dilek', 'Erdal', 'Esin', 'Faruk',
  'Fikri', 'Filiz', 'Giray', 'Gönül', 'Gülay', 'Hale', 'Handan', 'Hasan',
  'Hülya', 'Işıl', 'İpek', 'İrfan', 'Jale', 'Kadir', 'Kaya', 'Kemal',
  'Levent', 'Leyla', 'Makbule', 'Meral', 'Mithat', 'Nazım', 'Neşe', 'Nilgün',
  'Oktay', 'Osman', 'Oya', 'Ömer', 'Pelin', 'Rana', 'Rauf', 'Reşat',
  'Rıfat', 'Saadet', 'Selim', 'Sema', 'Sevda', 'Şahin', 'Şükran', 'Şule',
  'Tahir', 'Tülin', 'Uğur', 'Ümit', 'Veli', 'Vildan', 'Volkan', 'Yasemin',
  'Yavuz', 'Yelda', 'Zerrin', 'Ziya', 'Zuhal',
]

// Keep filenames portable across platforms, including dotted and dotless I.
export function portraitFor(name: string) {
  return name.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i')
}
