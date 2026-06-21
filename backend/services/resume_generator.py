from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
import io


FONT_NAME = "Calibri"
NAME_SIZE = 20
HEADING_SIZE = 12
BODY_SIZE = 10.5
ACCENT_COLOR = RGBColor(0x1F, 0x29, 0x37)  # near-black, ATS safe


def _set_doc_defaults(doc: Document):
    style = doc.styles["Normal"]
    style.font.name = FONT_NAME
    style.font.size = Pt(BODY_SIZE)
    # Tight margins for single-page fit
    for section in doc.sections:
        section.top_margin = Inches(0.5)
        section.bottom_margin = Inches(0.5)
        section.left_margin = Inches(0.7)
        section.right_margin = Inches(0.7)


def _add_heading(doc: Document, text: str):
    p = doc.add_paragraph()
    run = p.add_run(text.upper())
    run.bold = True
    run.font.size = Pt(HEADING_SIZE)
    run.font.color.rgb = ACCENT_COLOR
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(2)
    # Bottom border (simple horizontal line)
    pPr = p._p.get_or_add_pPr()
    from docx.oxml.ns import qn
    from docx.oxml import OxmlElement
    pBdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single')
    bottom.set(qn('w:sz'), '6')
    bottom.set(qn('w:space'), '1')
    bottom.set(qn('w:color'), '1F2937')
    pBdr.append(bottom)
    pPr.append(pBdr)
    return p


def _add_bullet(doc: Document, text: str):
    p = doc.add_paragraph(style="List Bullet")
    p.add_run(text)
    p.paragraph_format.space_after = Pt(1)
    p.paragraph_format.left_indent = Inches(0.2)
    return p


def generate_resume_docx(data: dict) -> bytes:
    """
    data shape:
    {
      "full_name": str, "email": str, "phone": str, "location": str,
      "linkedin": str, "github": str, "portfolio": str,
      "summary": str,
      "experience": [{"title","company","location","start","end","bullets":[...]}],
      "education": [{"degree","school","location","start","end","details"}],
      "skills": {"Category": ["skill1","skill2"], ...},
      "projects": [{"name","description","bullets":[...],"link"}],
      "certifications": ["cert1", ...]
    }
    """
    doc = Document()
    _set_doc_defaults(doc)

    # ---- Header: Name + Contact ----
    name_p = doc.add_paragraph()
    name_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    name_run = name_p.add_run(data.get("full_name", ""))
    name_run.bold = True
    name_run.font.size = Pt(NAME_SIZE)
    name_p.paragraph_format.space_after = Pt(2)

    contact_parts = [
        data.get("email", ""),
        data.get("phone", ""),
        data.get("location", ""),
        data.get("linkedin", ""),
        data.get("github", ""),
        data.get("portfolio", ""),
    ]
    contact_parts = [c for c in contact_parts if c]
    contact_p = doc.add_paragraph()
    contact_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    contact_run = contact_p.add_run(" | ".join(contact_parts))
    contact_run.font.size = Pt(9)
    contact_p.paragraph_format.space_after = Pt(4)

    # ---- Summary ----
    if data.get("summary"):
        _add_heading(doc, "Summary")
        p = doc.add_paragraph(data["summary"])
        p.paragraph_format.space_after = Pt(2)

    # ---- Experience ----
    if data.get("experience"):
        _add_heading(doc, "Experience")
        for exp in data["experience"]:
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(0)
            title_run = p.add_run(f"{exp.get('title','')} — {exp.get('company','')}")
            title_run.bold = True
            title_run.font.size = Pt(BODY_SIZE)

            # Date on right via tab stop
            date_str = f"{exp.get('start','')} – {exp.get('end','')}"
            tab_p = doc.add_paragraph()
            tab_p.paragraph_format.space_after = Pt(2)
            loc_run = tab_p.add_run(exp.get("location", ""))
            loc_run.italic = True
            loc_run.font.size = Pt(9)
            tab_p.add_run("\t" + date_str).font.size = Pt(9)

            for bullet in exp.get("bullets", []):
                if bullet.strip():
                    _add_bullet(doc, bullet)

    # ---- Projects ----
    if data.get("projects"):
        _add_heading(doc, "Projects")
        for proj in data["projects"]:
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(0)
            name_run = p.add_run(proj.get("name", ""))
            name_run.bold = True
            if proj.get("link"):
                p.add_run(f"  ({proj['link']})").font.size = Pt(9)

            if proj.get("description"):
                desc_p = doc.add_paragraph(proj["description"])
                desc_p.paragraph_format.space_after = Pt(1)

            for bullet in proj.get("bullets", []):
                if bullet.strip():
                    _add_bullet(doc, bullet)

    # ---- Education ----
    if data.get("education"):
        _add_heading(doc, "Education")
        for edu in data["education"]:
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(0)
            deg_run = p.add_run(f"{edu.get('degree','')} — {edu.get('school','')}")
            deg_run.bold = True
            deg_run.font.size = Pt(BODY_SIZE)

            date_str = f"{edu.get('start','')} – {edu.get('end','')}"
            tab_p = doc.add_paragraph()
            tab_p.paragraph_format.space_after = Pt(2)
            loc_run = tab_p.add_run(edu.get("location", ""))
            loc_run.italic = True
            loc_run.font.size = Pt(9)
            tab_p.add_run("\t" + date_str).font.size = Pt(9)

            if edu.get("details"):
                detail_p = doc.add_paragraph(edu["details"])
                detail_p.paragraph_format.space_after = Pt(1)

    # ---- Skills ----
    if data.get("skills"):
        _add_heading(doc, "Skills")
        for category, items in data["skills"].items():
            if not items:
                continue
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(1)
            cat_run = p.add_run(f"{category}: ")
            cat_run.bold = True
            cat_run.font.size = Pt(BODY_SIZE)
            p.add_run(", ".join(items)).font.size = Pt(BODY_SIZE)

    # ---- Certifications ----
    if data.get("certifications"):
        _add_heading(doc, "Certifications")
        for cert in data["certifications"]:
            if cert.strip():
                _add_bullet(doc, cert)

    # Save to bytes
    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return buf.read()
