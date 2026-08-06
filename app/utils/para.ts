export function kurusFormat(kurus: number) {
  return `${(kurus / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL`
}

export function tarihFormat(tarih: string) {
  const [y, m, g] = tarih.split('-')
  return `${g}.${m}.${y}`
}

export function bugunTarihi() {
  return new Date().toISOString().slice(0, 10)
}
