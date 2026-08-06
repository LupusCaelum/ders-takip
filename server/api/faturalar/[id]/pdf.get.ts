import PDFDocument from 'pdfkit'
import { eq } from 'drizzle-orm'
import { invoices, students } from '../../../db/schema'
import { useDb } from '../../../db/client'
import { join } from 'node:path'

function kurusFormat(kurus: number) {
  return `${(kurus / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL`
}

function tarihFormat(tarih: string) {
  const [y, m, g] = tarih.split('-')
  return `${g}.${m}.${y}`
}

function pdfBuffer(doc: PDFKit.PDFDocument) {
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = []
    doc.on('data', (c: Buffer) => chunks.push(c))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)
  })
}

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const db = useDb()

  const fatura = db.select({
    id: invoices.id,
    student_id: invoices.student_id,
    ogrenciAdi: students.ad,
    ogrenciTelefon: students.telefon,
    ogrenciEmail: students.email,
    tarih: invoices.tarih,
    numara: invoices.numara,
    kalemler: invoices.kalemler,
    toplam: invoices.toplam,
    durum: invoices.durum,
    odeme_tarihi: invoices.odeme_tarihi
  }).from(invoices)
    .innerJoin(students, eq(invoices.student_id, students.id))
    .where(eq(invoices.id, id))
    .get()

  if (!fatura) throw createError({ statusCode: 404, statusMessage: 'Fatura bulunamadı' })

  const kalemler: { aciklama: string, adet: number, birim_fiyat: number, toplam: number }[] = JSON.parse(fatura.kalemler)

  const doc = new PDFDocument({ size: 'A4', margin: 50 })

  const normal = join(process.cwd(), 'assets', 'fonts', 'DejaVuSans.ttf')
  const bold = join(process.cwd(), 'assets', 'fonts', 'DejaVuSans-Bold.ttf')
  doc.registerFont('DejaVu', normal)
  doc.registerFont('DejaVu-Bold', bold)

  doc.fontSize(24).font('DejaVu-Bold').text('FATURA', { align: 'right' })
  doc.fontSize(10).font('DejaVu').text(fatura.numara, { align: 'right' })
  doc.text(`Tarih: ${tarihFormat(fatura.tarih)}`, { align: 'right' })
  doc.moveDown()

  doc.fontSize(10).text('Satıcı:')
  doc.font('DejaVu-Bold').text('Umut Yaşar Sarısoy')
  doc.font('DejaVu').text('Ders Takip — Kişisel Dil Dersleri')
  doc.moveDown()

  doc.fontSize(10).text('Alıcı:')
  doc.font('DejaVu-Bold').text(fatura.ogrenciAdi)
  doc.font('DejaVu')
  if (fatura.ogrenciTelefon) doc.text(`Telefon: ${fatura.ogrenciTelefon}`)
  if (fatura.ogrenciEmail) doc.text(`E-posta: ${fatura.ogrenciEmail}`)
  doc.moveDown()

  doc.moveTo(50, doc.y).lineTo(545, doc.y).lineWidth(0.5).strokeColor('#888888').stroke()
  doc.moveDown(0.5)

  const colA = 50
  const colB = 320
  const colC = 400
  const colD = 485
  doc.font('DejaVu-Bold').fontSize(10)
  doc.text('Açıklama', colA, doc.y, { width: colB - colA - 10 })
  doc.text('Adet', colB, doc.y, { width: 60, align: 'right' })
  doc.text('Birim Fiyat', colC, doc.y, { width: 70, align: 'right' })
  doc.text('Toplam', colD, doc.y, { width: 60, align: 'right' })
  doc.moveDown()

  doc.font('DejaVu').fontSize(10)
  for (const k of kalemler) {
    doc.text(k.aciklama, colA, doc.y, { width: colB - colA - 10 })
    doc.text(String(k.adet), colB, doc.y, { width: 60, align: 'right' })
    doc.text(kurusFormat(k.birim_fiyat), colC, doc.y, { width: 70, align: 'right' })
    doc.text(kurusFormat(k.toplam), colD, doc.y, { width: 60, align: 'right' })
    doc.moveDown()
  }

  doc.moveTo(50, doc.y).lineTo(545, doc.y).lineWidth(0.5).strokeColor('#888888').stroke()
  doc.moveDown(0.5)

  doc.x = 50
  doc.font('DejaVu-Bold').fontSize(12).text(`GENEL TOPLAM: ${kurusFormat(fatura.toplam)}`, { align: 'right', width: 495 })
  doc.moveDown()

  doc.font('DejaVu').fontSize(10)
  if (fatura.durum === 'odendi') {
    doc.text(`Bu fatura ödenmiştir. Ödeme tarihi: ${fatura.odeme_tarihi ? tarihFormat(fatura.odeme_tarihi) : '—'}`)
  } else {
    doc.text('Ödeme durumu: Bekliyor')
  }

  doc.end()
  const buffer = await pdfBuffer(doc)

  setResponseHeader(event, 'Content-Type', 'application/pdf')
  setResponseHeader(event, 'Content-Disposition', `attachment; filename="${fatura.numara}.pdf"`)
  setResponseHeader(event, 'Content-Length', String(buffer.length))
  return buffer
})
