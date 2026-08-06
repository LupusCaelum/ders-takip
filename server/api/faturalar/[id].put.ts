import { eq } from 'drizzle-orm'
import { invoices } from '../../db/schema'
import { useDb } from '../../db/client'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const db = useDb()

  const mevcut = db.select().from(invoices).where(eq(invoices.id, id)).get()
  if (!mevcut) throw createError({ statusCode: 404, statusMessage: 'Fatura bulunamadı' })

  const durum = body.durum === 'odendi' ? 'odendi' : 'bekliyor'
  const odemeTarihi = durum === 'odendi'
    ? (mevcut.odeme_tarihi || new Date().toISOString().slice(0, 10))
    : null

  db.update(invoices).set({ durum, odeme_tarihi: odemeTarihi }).where(eq(invoices.id, id)).run()

  const guncel = db.select().from(invoices).where(eq(invoices.id, id)).get()
  return { ...guncel, kalemler: JSON.parse(guncel.kalemler) }
})
