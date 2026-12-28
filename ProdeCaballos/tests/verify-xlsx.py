"""Read synthetic OOXML independently with only Python's standard library."""
import json
import sys
import xml.etree.ElementTree as ET
from zipfile import ZipFile

rows = json.load(sys.stdin)
ns = {'x': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with ZipFile(sys.argv[1]) as xlsx:
    def read_xml(name):
        return ET.fromstring(xlsx.read(name))

    workbook = read_xml('xl/workbook.xml')
    assert [s.get('name') for s in workbook.findall('.//x:sheet', ns)] == ['Formularios']
    sheet = read_xml('xl/worksheets/sheet1.xml')
    strings = [''.join(t.text or '' for t in item.findall('.//x:t', ns))
               for item in read_xml('xl/sharedStrings.xml').findall('x:si', ns)]
    styles = read_xml('xl/styles.xml')
    xfs = styles.findall('x:cellXfs/x:xf', ns)
    fills = styles.findall('x:fills/x:fill/x:patternFill', ns)
    fonts = styles.findall('x:fonts/x:font', ns)
    cells = {c.get('r'): c for c in sheet.findall('.//x:row/x:c', ns)}
    assert len(cells) == sum(cell is not None for row in rows for cell in row)
    for row_idx, row in enumerate(rows, 1):
        for col_idx, expected in enumerate(row):
            ref = chr(65 + col_idx) + str(row_idx)
            cell = cells.get(ref)
            if expected is None:
                assert cell is None, ref
                continue
            assert cell is not None, ref
            value = cell.findtext('x:v', namespaces=ns)
            if cell.get('t') == 's':
                value = strings[int(value)]
            else:
                value = int(value)
            assert value == expected['value'], ref
            xf = xfs[int(cell.get('s', '0'))]
            font = fonts[int(xf.get('fontId', '0'))]
            assert font.find('x:name', ns).get('val') == 'Calibri', ref
            assert font.find('x:sz', ns).get('val') == '11', ref
            if expected.get('backgroundColor'):
                fill = fills[int(xf.get('fillId', '0'))]
                assert fill.get('patternType') == 'solid', ref
                assert fill.find('x:fgColor', ns).get('rgb') == 'FF' + expected['backgroundColor'][1:], ref
            else:
                assert xf.get('fillId', '0') == '0', ref
print('PASS independent XLSX zip/XML: values, types, blanks, font and colors')
