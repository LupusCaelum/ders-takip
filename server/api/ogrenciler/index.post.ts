import { eq } from 'drizzle-orm'
import { students } from '../../db/schema'
import { useDb } from '../../db/client'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const ad = String(body.ad || '').trim()
  if (!ad) throw createError({ statusCode: 400, statusMessage: 'Ad zorunlu' })

  const db = useDb()
  const result = db.insert(students).values({
    ad,
    telefon: body.telefon ? String(body.telefon) : null,
    email: body.email ? String(body.email) : null,
    seviye: body.seviye ? String(body.seviye) : null,
    notlar: body.notlar ? String(body.notlar) : null,
    aktif: body.aktif !== false
  }).run()

  const ogrenci = db.select().from(students).where(eq(students.id, Number(result.lastInsertRowid))).get()
  return ogrenci
})
