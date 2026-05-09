from docx import Document
from docx.shared import Pt


IN_FILE = "FraudGuard_Report.docx"
OUT_FILE = "FraudGuard_Report_Arial12.docx"


def format_runs(paragraph):
    for run in paragraph.runs:
        run.font.name = "Arial"
        run.font.size = Pt(12)


doc = Document(IN_FILE)

for style_name in ["Normal", "Title", "Heading 1", "Heading 2", "Heading 3", "List Bullet"]:
    if style_name in doc.styles:
        doc.styles[style_name].font.name = "Arial"
        doc.styles[style_name].font.size = Pt(12)

for paragraph in doc.paragraphs:
    format_runs(paragraph)

for table in doc.tables:
    for row in table.rows:
        for cell in row.cells:
            for paragraph in cell.paragraphs:
                format_runs(paragraph)

for section in doc.sections:
    for paragraph in section.header.paragraphs:
        format_runs(paragraph)
    for paragraph in section.footer.paragraphs:
        format_runs(paragraph)

doc.save(OUT_FILE)
print(OUT_FILE)
