import writeExcelFile from 'write-excel-file/browser'

export async function downloadFormulariosXlsx(rows, prodeId) {
  const blob = await writeExcelFile(rows, { sheet: 'Formularios' }, { worker: false, fontFamily: 'Calibri', fontSize: 11 }).toBlob()
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = `formularios_prode_${prodeId}.xlsx`
  link.click()
}
