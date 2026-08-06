import { eq } from 'drizzle-orm'
import { students } from '../../db/schema'
import { useDb } from '../../db/client'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const db = useDb()

  const mevcut = db.select().from(students).where(eq(students.id, id)).get()
  if (!mevcut) throw createError({ statusCode: 404, statusMessage: 'Öğrenci bulunamadı' })

  const ad = String(body.ad || '').trim()
  if (!ad) throw createError({ statusCode: 400, statusMessage: 'Ad zorunlu' })

  db.update(students).set({
    ad,
    telefon: body.telefon !== undefined ? String(body.telefon) : mevcut.telefon,
    email: body.email !== undefined ? String(body.email) : mevcut.email,
    seviye: body.seviye !== undefined ? String(body.seviye) : mevcut.seviye,
    notlar: body.notlar !== undefined ? String(body.notlar) : mevcut.notlar,
    aktif: body.aktif !== undefined ? Boolean(body.aktif) : mevcut.aktif
  }).where(eq(students.id, id)).run()

  return db.select().from(students).where(eq(students.id, id)).get()
})
