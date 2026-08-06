import { eq, count, like } from 'drizzle-orm'
import { invoices, students } from '../../db/schema'
import { useDb } from '../../db/client'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const studentId = Number(body.student_id)
  if (!studentId) throw createError({ statusCode: 400, statusMessage: 'Öğrenci seçilmedi' })

  const kalemler = Array.isArray(body.kalemler) ? body.kalemler : []
  if (!kalemler.length) throw createError({ statusCode: 400, statusMessage: 'Faturada en az bir kalem olmalı' })

  const temizKalemler = kalemler.map(k => ({
    aciklama: String(k.aciklama || '').trim(),
    adet: Math.max(Number(k.adet) || 1, 1),
    birim_fiyat: Math.max(Math.round(Number(k.birim_fiyat) || 0), 0),
    toplam: Math.max(Math.round(Number(k.toplam) || 0), 0)
  })).filter(k => k.aciklama)

  if (!temizKalemler.length) throw createError({ statusCode: 400, statusMessage: 'Geçerli bir kalem girin' })

  const db = useDb()
  const ogrenci = db.select().from(students).where(eq(students.id, studentId)).get()
  if (!ogrenci) throw createError({ statusCode: 404, statusMessage: 'Öğrenci bulunamadı' })

  const toplam = temizKalemler.reduce((t, k) => t + k.toplam, 0)

  const tarih = String(body.tarih || new Date().toISOString().slice(0, 10))
  const yil = tarih.slice(0, 4)
  const yilSayisi = db.select({ sayi: count() }).from(invoices).where(like(invoices.numara, `INV-${yil}-%`)).get()
  const numara = `INV-${yil}-${String((yilSayisi?.sayi ?? 0) + 1).padStart(4, '0')}`

  const result = db.insert(invoices).values({
    student_id: studentId,
    tarih,
    numara,
    kalemler: JSON.stringify(temizKalemler),
    toplam,
    durum: 'bekliyor'
  }).run()

  const fatura = db.select().from(invoices).where(eq(invoices.id, Number(result.lastInsertRowid))).get()
  return { ...fatura, kalemler: temizKalemler }
})
