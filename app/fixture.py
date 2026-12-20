from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from zipfile import ZipFile, ZIP_DEFLATED
d=Document()
d.add_heading('Configure Project Settings.',1)
p=d.add_paragraph('Configure a multi-');p.add_run('cloud').italic=True;p.add_run(' service.')
p=d.add_paragraph('Select ');p.add_run('Save').bold=True;p.add_run('.')
d.add_paragraph('Open Settings.',style='List Number')
d.add_paragraph('Click Save.',style='List Number')
d.add_paragraph('Use the table to check migration status:')
t=d.add_table(rows=2,cols=2);t.style='Table Grid'
for cell,label in zip(t._cells,['Status…','Action','Ready','Use AWS EC2.']):cell.text=label
t.rows[0]._tr.get_or_add_trPr().append(OxmlElement('w:tblHeader'))
d.add_paragraph('AWS EC2 and SAAS',style=d.styles.add_style('Code sample',1))
p=d.add_paragraph('Read the ')
link=OxmlElement('w:hyperlink');link.set(qn('r:id'),p.part.relate_to('https://example.org/SAAS',RT.HYPERLINK,is_external=True))
r=OxmlElement('w:r');txt=OxmlElement('w:t');txt.text='web site';r.append(txt);link.append(r);p._p.append(link)
p=d.add_paragraph('New version ')
for tag,w in [('del','VMWare'),('ins','on-premise')]:
 rev=OxmlElement('w:'+tag);r=OxmlElement('w:r');txt=OxmlElement('w:delText' if tag=='del' else 'w:t');txt.text=w;r.append(txt);rev.append(r);p._p.append(rev)
d.sections[0].header.paragraphs[0].text='AWS S3'
d.sections[0].footer.paragraphs[0].text='SAAS'
d.save('fixture.docx')
