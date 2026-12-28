import assert from 'node:assert/strict'
import { buildFormulariosRows } from '../../resources/js/Admin/lib/formulariosExport.js'

export const carreras = [{ id: 2, nombre: 'Carrera 2' }, { id: 1, nombre: 'Carrera 1' }, { id: 3, nombre: 'Carrera 3' }]
export const formularios = [
  { nombre: 'Beta', alias: 'B', alias_admin: '', celular: '0002', forma_pago: 'Test', preciopagado: 0, created_at: '2026-01-01', pronosticos: [] },
  { nombre: 'Zeta', alias: 'Z', alias_admin: 'A', celular: 123, forma_pago: 'Test', preciopagado: '1200', created_at: '2026-01-02', pronosticos: [
    { carrera_id: 2, caballo_nombre: 'Caballo B', posicion: 2, es_suplente: true, resultado: 'perdedor' },
    { carrera_id: 1, caballo_nombre: 'Caballo A', posicion: 1, es_suplente: true, resultado: 'ganador' }
  ] },
  { nombre: 'Alfa', alias: 'A', alias_admin: null, celular: null, forma_pago: 'Test', preciopagado: '500', created_at: '2026-01-03', pronosticos: [
    { carrera_id: 3, caballo_nombre: 'Caballo C', es_suplente: false, resultado: 'ganador' }
  ] }
]
export const formatDate = input => `Fecha ${input}`
export const rows = buildFormulariosRows(formularios, carreras, formatDate)
const values = rows.map(row => row.map(cell => cell?.value ?? null))
assert.deepEqual(values, [
  ['Nombre', 'Alias', 'Alias Admin', 'Celular', 'Forma de Pago', 'Precio Pagado', 'Fecha', 'Carrera 2', 'Carrera 1', 'Carrera 3', 'Resultado Total'],
  ['Alfa', 'A', '-', null, 'Test', '$500', 'Fecha 2026-01-03', null, null, 'Caballo C ', 1],
  ['Zeta', 'Z', 'A', 123, 'Test', '$1.200', 'Fecha 2026-01-02', 'Caballo B (Pos 2) (Suplente 2)', 'Caballo A (Pos 1) (Suplente 1)', null, 1],
  ['Beta', 'B', '-', '0002', 'Test', '-', 'Fecha 2026-01-01', null, null, null, 0]
])
assert.equal(rows[1][9].backgroundColor, '#00FF00')
assert.equal(rows[2][7].backgroundColor, '#FF0000')
assert.equal(rows[2][8].backgroundColor, '#00FF00')
assert.equal(buildFormulariosRows([], carreras, formatDate).length, 1)
assert.equal(formularios[0].nombre, 'Beta')
assert.equal(formularios[1].pronosticos[0].carrera_id, 2)
console.log('PASS XLSX row parity, blanks, types, sort, substitute numbering and colors')
