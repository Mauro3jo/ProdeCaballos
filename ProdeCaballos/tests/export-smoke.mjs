import assert from 'node:assert/strict'
import { jsPDF } from 'jspdf'
import ExcelJS from 'exceljs'

// Synthetic data only: exercise the PDF and Excel APIs used in the admin view.
const doc = new jsPDF()
doc.setFontSize(16)
doc.text('Comprobante de Prode Caballos', 105, 20, { align: 'center' })
const pdf = Buffer.from(doc.output('arraybuffer'))
assert.equal(pdf.subarray(0, 4).toString(), '%PDF')

const workbook = new ExcelJS.Workbook()
const sheet = workbook.addWorksheet('Formularios')
sheet.addRow(['Prueba QA', 3])
sheet.getCell('B1').fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF00FF00' },
}
const xlsx = await workbook.xlsx.writeBuffer()
const readback = new ExcelJS.Workbook()
await readback.xlsx.load(xlsx)
const row = readback.getWorksheet('Formularios').getRow(1)
assert.equal(row.getCell(1).value, 'Prueba QA')
assert.equal(row.getCell(2).value, 3)
assert.equal(row.getCell(2).fill.fgColor.argb, 'FF00FF00')

console.log('PDF and XLSX synthetic exports passed')
