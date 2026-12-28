import assert from 'node:assert/strict'
import { jsPDF } from 'jspdf'
import { mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import writeExcelFile from 'write-excel-file/node'
import { rows } from './js/formulariosExport.test.mjs'

// Synthetic data only: exercise the PDF and XLSX APIs used in the admin view.
const doc = new jsPDF()
doc.setFontSize(16)
doc.text('Comprobante de Prode Caballos', 105, 20, { align: 'center' })
const pdf = Buffer.from(doc.output('arraybuffer'))
assert.equal(pdf.subarray(0, 4).toString(), '%PDF')

const directory = mkdtempSync(join(tmpdir(), 'prode-export-test-'))
const filename = join(directory, 'formularios.xlsx')
try {
  const xlsx = await writeExcelFile(rows, { sheet: 'Formularios' }, { fontFamily: 'Calibri', fontSize: 11 }).toBuffer()
  writeFileSync(filename, xlsx)
  const verify = spawnSync(process.platform === 'win32' ? 'python' : 'python3', [
    fileURLToPath(new URL('./verify-xlsx.py', import.meta.url)), filename
  ], { input: JSON.stringify(rows), encoding: 'utf8' })
  assert.equal(verify.status, 0, verify.error?.message || verify.stderr)
  console.log(verify.stdout.trim())
} finally {
  try { unlinkSync(filename) } finally { rmdirSync(directory) }
}
console.log('PDF and XLSX synthetic exports passed')
