export function buildFormulariosRows(formularios, carreras, formatearFecha) {
  const headers = [
    "Nombre", "Alias", "Alias Admin", "Celular",
    "Forma de Pago", "Precio Pagado", "Fecha",
    ...carreras.map(c => c.nombre),
    "Resultado Total"
  ]
  const asCell = value => value == null ? null : { value }
  const rows = [headers.map(asCell)]

  // Same sort and substitute numbering as the original export and PDF.
  const ordenados = [...formularios].sort((a, b) => {
    const victoriasA = a.pronosticos.filter(p => p.resultado === 'ganador').length
    const victoriasB = b.pronosticos.filter(p => p.resultado === 'ganador').length
    if (victoriasA !== victoriasB) return victoriasB - victoriasA
    return a.nombre.localeCompare(b.nombre)
  })

  ordenados.forEach(f => {
    let victorias = 0
    const row = [
      f.nombre,
      f.alias,
      f.alias_admin || '-',
      f.celular,
      f.forma_pago,
      f.preciopagado ? ('$' + parseInt(f.preciopagado).toLocaleString('es-AR')) : '-',
      formatearFecha(f.created_at)
    ].map(asCell)
    const suplentesOrdenados = f.pronosticos
      .filter(p => p.es_suplente)
      .sort((a, b) => a.carrera_id - b.carrera_id)

    carreras.forEach(carrera => {
      const p = f.pronosticos.find(pr => pr.carrera_id === carrera.id)
      if (!p) {
        row.push(null)
        return
      }
      let text = `${p.caballo_nombre} ${p.posicion ? '(Pos ' + p.posicion + ')' : ''}`
      if (p.es_suplente) {
        const nro = suplentesOrdenados.findIndex(s => s.carrera_id === p.carrera_id) + 1
        text += ` (Suplente ${nro})`
      }
      const cell = { value: text }
      if (p.resultado === 'ganador') {
        cell.backgroundColor = '#00FF00'
        victorias++
      } else if (p.resultado === 'perdedor') {
        cell.backgroundColor = '#FF0000'
      }
      row.push(cell)
    })

    row.push({ value: victorias })
    rows.push(row)
  })
  return rows
}
