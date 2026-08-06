import { eq } from 'drizzle-orm'
import { invoices } from '../../db/schema'
import { useDb } from '../../db/client'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const db = useDb()

  db.delete(invoices).where(eq(invoices.id, id)).run()
  return { silindi: true }
})
