#!/usr/bin/env python3
"""
PDF report builder for the CONNECT course-completion evaluation.

This module is imported by run_evaluation.py after training and exports. It
uses ReportLab only; the rest of the pipeline uses the Python standard library.
"""
from __future__ import annotations

import math
import statistics
from xml.sax.saxutils import escape as xml_escape

from reportlab.graphics.shapes import Drawing, Line, Rect, String
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas as pdfcanvas
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    KeepTogether,
    NextPageTemplate,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)

REPORT_DATE = "17 December 2026"

BRAND_HEX = "#1E5A55"
BRAND_DARK_HEX = "#143F3B"
SAGE_HEX = "#55765C"
SLATE_HEX = "#7D93AC"
AMBER_HEX = "#B7791F"
INK_HEX = "#1F2D2B"
MUTED_HEX = "#5E6B69"
CREAM_HEX = "#F4EEE4"
CREAM_DARK_HEX = "#E8DCC8"
LIGHT_HEX = "#F8F7F2"
GRID_HEX = "#DAD6CB"

BRAND = colors.HexColor(BRAND_HEX)
BRAND_DARK = colors.HexColor(BRAND_DARK_HEX)
SAGE = colors.HexColor(SAGE_HEX)
SLATE = colors.HexColor(SLATE_HEX)
AMBER = colors.HexColor(AMBER_HEX)
INK = colors.HexColor(INK_HEX)
MUTED = colors.HexColor(MUTED_HEX)
CREAM = colors.HexColor(CREAM_HEX)
CREAM_DARK = colors.HexColor(CREAM_DARK_HEX)
LIGHT = colors.HexColor(LIGHT_HEX)
GRID = colors.HexColor(GRID_HEX)
POS_BG = colors.HexColor("#E7F2EC")
NEG_BG = colors.HexColor("#F9E8E3")
WARN_BG = colors.HexColor("#FCF4E4")

PAGE_W, PAGE_H = A4
LAND_W, LAND_H = landscape(A4)
PW = PAGE_W - 40 * mm
LW = LAND_W - 20 * mm


def esc(value) -> str:
    return xml_escape(str(value))


def pct(value, digits=1) -> str:
    if value is None:
        return "-"
    return f"{value * 100:.{digits}f}%"


def num(value, digits=3) -> str:
    if value is None:
        return "-"
    return f"{value:.{digits}f}"


def signed_pp(value, digits=1) -> str:
    if value is None:
        return "-"
    return f"{value * 100:+.{digits}f} pp"


# ---------------------------------------------------------------------------
# Styles and reportlab helpers
# ---------------------------------------------------------------------------

def make_styles():
    return {
        "h1": ParagraphStyle(
            "H1", fontName="Helvetica-Bold", fontSize=18, leading=22,
            textColor=BRAND_DARK, spaceBefore=4, spaceAfter=8,
        ),
        "h2": ParagraphStyle(
            "H2", fontName="Helvetica-Bold", fontSize=12, leading=15.5,
            textColor=BRAND, spaceBefore=10, spaceAfter=4,
        ),
        "h3": ParagraphStyle(
            "H3", fontName="Helvetica-Bold", fontSize=10, leading=13.5,
            textColor=BRAND_DARK, spaceBefore=6, spaceAfter=2,
        ),
        "body": ParagraphStyle(
            "Body", fontName="Helvetica", fontSize=9.3, leading=13.8,
            textColor=INK, alignment=TA_JUSTIFY, spaceAfter=5,
        ),
        "lead": ParagraphStyle(
            "Lead", fontName="Helvetica", fontSize=10.6, leading=16.2,
            textColor=INK, alignment=TA_JUSTIFY, spaceAfter=8,
        ),
        "small": ParagraphStyle(
            "Small", fontName="Helvetica", fontSize=8.2, leading=11.5,
            textColor=INK, alignment=TA_LEFT, spaceAfter=3,
        ),
        "muted": ParagraphStyle(
            "Muted", fontName="Helvetica", fontSize=7.8, leading=10.6,
            textColor=MUTED, alignment=TA_LEFT, spaceAfter=3,
        ),
        "caption": ParagraphStyle(
            "Caption", fontName="Helvetica-Oblique", fontSize=7.9, leading=10.6,
            textColor=MUTED, alignment=TA_LEFT, spaceBefore=2, spaceAfter=8,
        ),
        "bullet": ParagraphStyle(
            "Bullet", fontName="Helvetica", fontSize=9.1, leading=13.2,
            textColor=INK, leftIndent=12, bulletIndent=2, spaceAfter=3.2,
        ),
        "table": ParagraphStyle(
            "TableCell", fontName="Helvetica", fontSize=7.7, leading=9.8,
            textColor=INK, alignment=TA_LEFT,
        ),
        "table_small": ParagraphStyle(
            "TableSmall", fontName="Helvetica", fontSize=7.0, leading=8.7,
            textColor=INK, alignment=TA_LEFT,
        ),
        "table_head": ParagraphStyle(
            "TableHead", fontName="Helvetica-Bold", fontSize=7.5, leading=9.2,
            textColor=colors.white, alignment=TA_LEFT,
        ),
        "mono": ParagraphStyle(
            "Mono", fontName="Courier", fontSize=7.5, leading=10.5,
            textColor=BRAND_DARK, leftIndent=8, spaceAfter=1,
        ),
        "metric": ParagraphStyle(
            "Metric", fontName="Helvetica", fontSize=8, leading=23,
            textColor=INK, alignment=TA_LEFT,
        ),
    }


def p(text, style):
    return Paragraph(text, style)


def bullets(items, styles):
    return [Paragraph(item, styles["bullet"], bulletText="•") for item in items]


def callout(html, styles, bg=CREAM, border=CREAM_DARK, width=PW):
    table = Table([[Paragraph(html, styles["small"])]], colWidths=[width])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bg),
        ("BOX", (0, 0), (-1, -1), 0.55, border),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return table


def grid_table(header, rows, widths, styles, font_key="table", highlights=None, align_center_cols=()):
    """Build a table of Paragraph cells. Body cells may contain safe markup."""
    body_style = styles[font_key]
    data = [[Paragraph(f"<b>{esc(cell)}</b>", styles["table_head"]) for cell in header]]
    for row in rows:
        data.append([Paragraph(str(cell), body_style) for cell in row])
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), BRAND),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.3, GRID),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 3.2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3.6),
    ]
    for i in range(1, len(data)):
        if i % 2 == 0:
            style.append(("BACKGROUND", (0, i), (-1, i), LIGHT))
    for col in align_center_cols:
        style.append(("ALIGN", (col, 0), (col, -1), "CENTER"))
    if highlights:
        for row_index, color in highlights.items():
            # row_index is 0-based among body rows
            style.append(("BACKGROUND", (0, row_index + 1), (-1, row_index + 1), color))
    return Table(data, colWidths=widths, repeatRows=1, style=TableStyle(style))


def data_table(header, rows, widths, font_size=5.6, leading=6.7, align_right_cols=(), error_col=None):
    """Compact raw-string table for appendices with hundreds of rows."""
    data = [list(header)] + [list(row) for row in rows]
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), BRAND),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), font_size),
        ("LEADING", (0, 0), (-1, 0), leading),
        ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 1), (-1, -1), font_size),
        ("LEADING", (0, 1), (-1, -1), leading),
        ("TEXTCOLOR", (0, 1), (-1, -1), INK),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("GRID", (0, 0), (-1, -1), 0.22, GRID),
        ("LEFTPADDING", (0, 0), (-1, -1), 1.6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 1.6),
        ("TOPPADDING", (0, 0), (-1, -1), 1.2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 1.4),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT]),
    ]
    for col in align_right_cols:
        style.append(("ALIGN", (col, 0), (col, -1), "RIGHT"))
    if error_col is not None:
        for row_index, row in enumerate(rows, start=1):
            if row[error_col] == "No":
                style.append(("BACKGROUND", (error_col, row_index), (error_col, row_index), NEG_BG))
                style.append(("TEXTCOLOR", (error_col, row_index), (error_col, row_index), colors.HexColor("#9C3B2C")))
    return Table(data, colWidths=widths, repeatRows=1, style=TableStyle(style))


def paragraph_table(header, rows, widths, styles, font_size=6.2, leading=7.5, align_center_cols=()):
    """Wrapping table for long appendix datasets. Every cell is escaped."""
    body_style = ParagraphStyle(
        "AppendixCell", fontName="Helvetica", fontSize=font_size, leading=leading,
        textColor=INK, alignment=TA_LEFT,
    )
    head_style = ParagraphStyle(
        "AppendixHead", fontName="Helvetica-Bold", fontSize=font_size - 0.1, leading=leading + 0.2,
        textColor=colors.white, alignment=TA_LEFT,
    )
    data = [[Paragraph(f"<b>{esc(cell)}</b>", head_style) for cell in header]]
    for row in rows:
        data.append([Paragraph(esc(cell), body_style) for cell in row])
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), BRAND),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("GRID", (0, 0), (-1, -1), 0.22, GRID),
        ("LEFTPADDING", (0, 0), (-1, -1), 2.0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 2.0),
        ("TOPPADDING", (0, 0), (-1, -1), 1.8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2.0),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT]),
    ]
    for col in align_center_cols:
        style.append(("ALIGN", (col, 0), (col, -1), "CENTER"))
    return Table(data, colWidths=widths, repeatRows=1, style=TableStyle(style))


def bar_drawing(items, width, max_value, title=None, label_width=118, bar_height=12, gap=7, value_format=None):
    """Simple horizontal bars drawn with ReportLab shapes.

    items: list of (label, value, colour)
    """
    title_height = 19 if title else 4
    chart_height = title_height + len(items) * (bar_height + gap) + 3
    drawing = Drawing(width, chart_height)
    if title:
        drawing.add(String(0, chart_height - 11, title, fontName="Helvetica-Bold", fontSize=9.2, fillColor=BRAND_DARK))
    chart_x = label_width
    usable = width - label_width - 50
    y = chart_height - title_height
    for label, value, fill in items:
        y -= bar_height
        drawing.add(String(0, y + 2.6, label, fontName="Helvetica", fontSize=8, fillColor=INK))
        drawing.add(Rect(chart_x, y, usable, bar_height, fillColor=colors.HexColor("#ECE9DF"), strokeColor=None))
        bar_w = max(1.5, usable * (float(value) / max_value)) if max_value else 0
        drawing.add(Rect(chart_x, y, bar_w, bar_height, fillColor=fill, strokeColor=None))
        display = value_format(value) if value_format else f"{value:g}"
        drawing.add(String(width - 2, y + 2.6, display, fontName="Helvetica-Bold", fontSize=8, fillColor=INK, textAnchor="end"))
        y -= gap
    return drawing


# ---------------------------------------------------------------------------
# Page templates and page furniture
# ---------------------------------------------------------------------------

def _header_footer(canv, doc, is_landscape=False):
    w, h = landscape(A4) if is_landscape else A4
    margin = 10 * mm if is_landscape else 20 * mm
    canv.saveState()
    # top brand bar
    canv.setFillColor(BRAND)
    canv.rect(0, h - (3 * mm if is_landscape else 4 * mm), w, (3 * mm if is_landscape else 4 * mm), stroke=0, fill=1)
    if is_landscape:
        text_y = h - 8.0 * mm
        line_y = h - 10.0 * mm
        footer_y = 7.4 * mm
    else:
        text_y = h - 11.1 * mm
        line_y = h - 13.1 * mm
        footer_y = 9.0 * mm
    canv.setFont("Helvetica-Bold", 7.2)
    canv.setFillColor(BRAND)
    canv.drawString(margin, text_y, "CONNECT")
    canv.setFont("Helvetica", 7.2)
    canv.setFillColor(MUTED)
    canv.drawString(margin + 18 * mm, text_y, "Course Completion Prediction  /  Evaluation Report")
    canv.drawRightString(w - margin, text_y, f"Synthetic benchmark  ·  {REPORT_DATE}")
    canv.setStrokeColor(GRID)
    canv.setLineWidth(0.5)
    canv.line(margin, line_y, w - margin, line_y)
    canv.setFont("Helvetica", 7.2)
    canv.setFillColor(MUTED)
    canv.drawString(margin, footer_y, "CONNECT  ·  Skill Development Portal  ·  Offline evaluation, not live learner data")
    canv.restoreState()


def draw_cover(canv, doc, summary):
    w, h = A4
    tm = summary["test_metrics"]
    canv.saveState()
    canv.setFillColor(CREAM)
    canv.rect(0, 0, w, h, stroke=0, fill=1)
    # left band
    canv.setFillColor(BRAND)
    canv.rect(0, 0, 24 * mm, h, stroke=0, fill=1)
    canv.setFillColor(colors.HexColor("#2C6D67"))
    canv.circle(12 * mm, h - 58 * mm, 15 * mm, stroke=0, fill=1)
    canv.setFillColor(SAGE)
    canv.circle(12 * mm, 50 * mm, 9 * mm, stroke=0, fill=1)
    canv.setFillColor(CREAM_DARK)
    canv.circle(12 * mm, 24 * mm, 4.5 * mm, stroke=0, fill=1)
    # small rotated band text
    canv.saveState()
    canv.translate(12 * mm, h - 95 * mm)
    canv.rotate(90)
    canv.setFillColor(colors.white)
    canv.setFont("Helvetica-Bold", 7.5)
    canv.drawString(0, -2.6, "CONNECT  /  SKILL DEVELOPMENT PORTAL")
    canv.restoreState()

    x0 = 36 * mm
    canv.setFillColor(SAGE)
    canv.setFont("Helvetica-Bold", 8.6)
    canv.drawString(x0, h - 32 * mm, "EVALUATION REPORT")
    canv.setFillColor(MUTED)
    canv.setFont("Helvetica", 8.4)
    canv.drawString(x0 + 33 * mm, h - 32 * mm, f"·  {REPORT_DATE}")
    canv.setStrokeColor(BRAND)
    canv.setLineWidth(2.2)
    canv.line(x0, h - 45 * mm, x0 + 30 * mm, h - 45 * mm)

    canv.setFillColor(BRAND_DARK)
    canv.setFont("Helvetica-Bold", 33)
    canv.drawString(x0, h - 72 * mm, "Course Completion")
    canv.drawString(x0, h - 88 * mm, "Prediction")
    canv.setFillColor(INK)
    canv.setFont("Helvetica", 13.2)
    canv.drawString(x0, h - 108 * mm, "Training and evaluation report for the")
    canv.drawString(x0, h - 116.5 * mm, "CONNECT Skill Development Portal")
    canv.setFillColor(MUTED)
    canv.setFont("Helvetica", 9.1)
    intro = [
        "A reproducible, real-world-inspired synthetic benchmark:",
        "1,000 records, 500 for training and 500 held out for testing,",
        "with all 500 test predictions and both datasets in this report.",
    ]
    for i, line in enumerate(intro):
        canv.drawString(x0, h - 131 * mm - i * 5.0 * mm, line)

    # metric cards
    card_w, card_h, gap = 72 * mm, 24 * mm, 5 * mm
    cards = [
        ("TRAINING RECORDS", "500", "Stratified, seed 20261217"),
        ("HELD-OUT TEST RECORDS", "500", "Never used for fitting or tuning"),
        ("TEST ACCURACY", pct(tm["accuracy"]), f"ROC-AUC {num(tm['roc_auc'])}  ·  F1 {num(tm['f1'])}"),
        ("MODEL", "Logistic regression", "L2 regularised, 31 features"),
    ]
    top = h - 148 * mm
    for i, (label, value, sub) in enumerate(cards):
        col, row = i % 2, i // 2
        cx = x0 + col * (card_w + gap)
        cy = top - row * (card_h + 4.5 * mm) - card_h
        canv.setFillColor(colors.white)
        canv.setStrokeColor(CREAM_DARK)
        canv.setLineWidth(0.7)
        canv.roundRect(cx, cy, card_w, card_h, 2.2 * mm, stroke=1, fill=1)
        canv.setFillColor(SAGE)
        canv.setFont("Helvetica-Bold", 7.0)
        canv.drawString(cx + 5 * mm, cy + card_h - 6.3 * mm, label)
        canv.setFillColor(BRAND_DARK)
        canv.setFont("Helvetica-Bold", 16 if i != 3 else 12.6)
        canv.drawString(cx + 5 * mm, cy + card_h - 14.6 * mm, value)
        canv.setFillColor(MUTED)
        canv.setFont("Helvetica", 7.3)
        canv.drawString(cx + 5 * mm, cy + 3.6 * mm, sub)

    # notice box
    note_y = 31 * mm
    note_h = 30 * mm
    note_w = w - x0 - 18 * mm
    canv.setFillColor(colors.white)
    canv.setStrokeColor(BRAND)
    canv.setLineWidth(0.8)
    canv.roundRect(x0, note_y, note_w, note_h, 2 * mm, stroke=1, fill=1)
    canv.setFillColor(BRAND)
    canv.setFont("Helvetica-Bold", 7.4)
    canv.drawString(x0 + 5 * mm, note_y + note_h - 6.4 * mm, "DATA NOTICE")
    canv.setFillColor(INK)
    canv.setFont("Helvetica", 8.1)
    notice = [
        "All learner records and outcomes are synthetic and real-world-inspired. Course and location labels come from the",
        "CONNECT demo catalogue and the India location list. Results test this evaluation pipeline; they are not evidence of",
        "real learner outcomes, real-world accuracy or live portal impact.",
    ]
    for i, line in enumerate(notice):
        canv.drawString(x0 + 5 * mm, note_y + note_h - 12.6 * mm - i * 4.5 * mm, line)

    canv.setFillColor(MUTED)
    canv.setFont("Helvetica", 7.5)
    canv.drawString(x0, 17 * mm, "CONNECT  ·  Connect to Skills. Connect to Opportunities.")
    canv.drawRightString(w - 18 * mm, 17 * mm, "docs/evaluation/CONNECT_Evaluation_Report.pdf")
    canv.restoreState()


class NumberedCanvas(pdfcanvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        total = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self._draw_page_number(total)
            super().showPage()
        super().save()

    def _draw_page_number(self, total):
        if self._pageNumber == 1:
            return
        w, h = self._pagesize
        is_landscape = w > h
        margin = 10 * mm if is_landscape else 20 * mm
        y = 7.4 * mm if is_landscape else 9.0 * mm
        self.saveState()
        self.setFont("Helvetica", 7.2)
        self.setFillColor(MUTED)
        self.drawRightString(w - margin, y, f"Page {self._pageNumber} of {total}")
        self.restoreState()


class ReportDocTemplate(BaseDocTemplate):
    def __init__(self, filename, summary, **kwargs):
        super().__init__(filename, pagesize=A4, **kwargs)
        cover_frame = Frame(0, 0, PAGE_W, PAGE_H, id="cover", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
        portrait_frame = Frame(20 * mm, 19 * mm, PAGE_W - 40 * mm, PAGE_H - 37 * mm, id="portrait",
                               leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
        landscape_frame = Frame(10 * mm, 14 * mm, LAND_W - 20 * mm, LAND_H - 27 * mm, id="landscape",
                                leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
        self.addPageTemplates([
            PageTemplate(id="cover", frames=[cover_frame], onPage=lambda c, d: draw_cover(c, d, summary), pagesize=A4),
            PageTemplate(id="portrait", frames=[portrait_frame], onPage=lambda c, d: _header_footer(c, d, False), pagesize=A4),
            PageTemplate(id="landscape", frames=[landscape_frame], onPage=lambda c, d: _header_footer(c, d, True), pagesize=landscape(A4)),
        ])


# ---------------------------------------------------------------------------
# Report content
# ---------------------------------------------------------------------------

DATA_DICTIONARY = [
    ("record_id", "Text", "Unique record key: TR-0001 to TR-0500 for training, TE-0001 to TE-0500 for testing.", "No"),
    ("learner_id", "Text", "Unique synthetic learner key (LRN-100001 and up). No learner appears in both splits.", "No"),
    ("age", "Integer", "Learner age in years, 18-58.", "Yes"),
    ("gender", "Category", "Female, Male or Other. Collected for subgroup reporting only; excluded from the model.", "No"),
    ("learner_state", "Category", "Learner's state or union territory from the India location list.", "No"),
    ("learner_district", "Category", "Learner's district from the India location list.", "No"),
    ("learner_city", "Category", "Learner's city or town sampled from the district's city list.", "No"),
    ("preferred_language", "Category", "One of the portal's eight interface languages.", "No"),
    ("education_level", "Category", "No formal qualification, 10th pass, 12th pass, ITI / Diploma or Graduate.", "Yes"),
    ("employment_status", "Category", "Student, Unemployed, Employed, Self-employed or Homemaker.", "Yes"),
    ("prior_assessment_level", "Category", "Result band of the learner's prior CONNECT-style skill assessment: Beginner, Intermediate or Advanced.", "Yes"),
    ("prior_courses_completed", "Integer", "Number of courses the learner completed before this enrolment, 0-6.", "Yes"),
    ("digital_access", "Category", "Smartphone only, Shared computer or Own computer.", "Yes"),
    ("course_id", "Text", "Identifier from the CONNECT demo course catalogue.", "No"),
    ("course_title", "Text", "Course title from the demo catalogue.", "No"),
    ("course_category", "Category", "Fine-grained course category (45 categories in the catalogue).", "No"),
    ("course_group", "Category", "One of four catalogue groups: Digital Skills; Vocational & Local Skills; Livelihood, Energy and Services; Other Skills.", "Yes"),
    ("course_provider", "Text", "Demo training-provider label from the catalogue.", "No"),
    ("course_state", "Category", "Course state/UT from the catalogue (blank for most online courses).", "No"),
    ("course_district", "Category", "Course district from the catalogue (blank for online courses).", "No"),
    ("course_mode", "Category", "Offline, Online or Hybrid.", "Yes"),
    ("course_level", "Category", "Beginner, Intermediate or Advanced.", "Yes"),
    ("course_fee_inr", "Integer", "Course fee in Indian rupees; 0 means free.", "Yes"),
    ("course_weeks", "Integer", "Course duration in weeks, 3-16.", "Yes"),
    ("course_hours_per_week", "Integer", "Contact or guided hours per week in the catalogue.", "Yes"),
    ("course_eligibility", "Category", "Catalogue eligibility label.", "No"),
    ("course_certificate", "Category", "Yes or No; whether the catalogue entry offers a certificate.", "No"),
    ("local_availability", "Category", "Same district, Same state, Other state or Online. Online courses are always Online.", "Yes"),
    ("commute_minutes", "Integer", "One-way commute in minutes for in-person or hybrid courses; 0 for online courses.", "Yes"),
    ("weekly_study_hours_planned", "Integer", "Learner's planned self-study hours per week, 2-18.", "Yes"),
    ("attendance_first_2_weeks_pct", "Integer", "Share of scheduled sessions attended in the first two weeks, 10-100%.", "Yes"),
    ("lessons_started_first_2_weeks", "Integer", "Number of lessons or modules started in the first two weeks, 0-8.", "Yes"),
    ("actual_outcome", "Binary", "1 = learner completed the course; 0 = learner did not complete the course.", "Target"),
]


def build_pdf_report(summary, train_rows, test_rows, test_rows_for_report, results_rows, report_path):
    styles = make_styles()
    tm = summary["test_metrics"]
    trm = summary["train_metrics"]
    cm = tm["confusion_matrix"]
    tp, tn, fp, fn = cm["tp"], cm["tn"], cm["fp"], cm["fn"]
    errors = fp + fn
    test_pos = tp + fn
    test_neg = tn + fp
    mean_pred = statistics.fmean(float(r["predicted_probability"]) for r in results_rows)
    test_actual = statistics.fmean(int(r["actual_outcome"]) for r in results_rows)
    completion_base_brier = test_actual * (1 - test_actual)
    brier_skill = 1 - tm["brier_score"] / completion_base_brier if completion_base_brier else None
    train_profile = summary["splits"]["training_profile"]
    test_profile = summary["splits"]["testing_profile"]
    cv = summary["cross_validation"]
    selected_cv = next(r for r in cv["results"] if r["lambda"] == cv["selected_lambda"])
    coeffs = summary["model"]["coefficients"]
    top_drivers = summary["model"]["top_drivers"]
    top_pos = sorted([c for c in coeffs if c["coefficient"] > 0], key=lambda c: c["coefficient"], reverse=True)[:3]
    top_neg = sorted([c for c in coeffs if c["coefficient"] < 0], key=lambda c: c["coefficient"])[:3]
    sg = summary["subgroups"]

    def sg_row(field, group_name):
        return next((r for r in sg[field] if r["group"] == group_name), None)

    off = sg_row("course_mode", "Offline")
    onl = sg_row("course_mode", "Online")
    hyb = sg_row("course_mode", "Hybrid")
    same_dist = sg_row("local_availability", "Same district")
    other_state = sg_row("local_availability", "Other state")
    gender_f = sg_row("gender", "Female")
    gender_m = sg_row("gender", "Male")
    gender_o = sg_row("gender", "Other")
    lowest_acc_group = min((r for rows in sg.values() for r in rows), key=lambda r: r["accuracy"])
    highest_acc_group = max((r for rows in sg.values() for r in rows), key=lambda r: r["accuracy"])

    def plain_signal(readable):
        text = readable.split(" (")[0]
        for suffix in (", %", ", INR", ", minutes", ", weeks"):
            text = text.replace(suffix, "")
        return text[0].lower() + text[1:]

    story = [Spacer(1, 1), NextPageTemplate("portrait"), PageBreak()]

    # ------------------------------------------------------------------ 1. Executive summary
    story.append(p("1. Executive summary", styles["h1"]))
    story.append(p(
        "This report evaluates a simple, explainable model that estimates whether a CONNECT learner will complete "
        "a course. The model uses profile, course and first-two-week engagement information. It was trained on "
        "500 synthetic records and tested once on 500 separate synthetic records that it had never seen. "
        "The same 500 test predictions, both datasets and the full methodology are included in this document.",
        styles["lead"],
    ))
    metric_items = [
        (pct(tm["accuracy"]), "ACCURACY"),
        (num(tm["roc_auc"]), "ROC-AUC"),
        (num(tm["f1"]), "F1 SCORE"),
        (num(tm["precision"]), "PRECISION"),
        (num(tm["recall"]), "RECALL / SENSITIVITY"),
        (num(tm["specificity"]), "SPECIFICITY"),
        (num(tm["log_loss"]), "LOG LOSS"),
        (num(tm["brier_score"]), "BRIER SCORE"),
    ]
    metric_cells = []
    for value, label in metric_items:
        metric_cells.append(p(
            f"<font name='Helvetica-Bold' size='20' color='{BRAND_HEX}'>{esc(value)}</font><br/>"
            f"<font name='Helvetica-Bold' size='6.9' color='{MUTED_HEX}'>{esc(label)}</font>",
            styles["metric"],
        ))
    metric_table = Table(
        [metric_cells[:4], metric_cells[4:]],
        colWidths=[PW / 4.0] * 4,
    )
    metric_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.white),
        ("BOX", (0, 0), (-1, -1), 0.6, CREAM_DARK),
        ("INNERGRID", (0, 0), (-1, -1), 0.4, CREAM_DARK),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ]))
    story.append(metric_table)
    story.append(Spacer(1, 8))
    story.append(callout(
        "<b>Read this first.</b> All learner records and outcomes in this evaluation are synthetic and created for "
        "testing the pipeline. Course and location labels come from CONNECT's demo catalogue and the India location "
        "list. The results show how well this model learns the synthetic pattern. They are not evidence of accuracy "
        "on real learners or of impact in the live portal.",
        styles, bg=WARN_BG, border=colors.HexColor("#E3C99A"),
    ))
    story.append(Spacer(1, 8))

    story.append(p("Key findings", styles["h2"]))
    dominant_error = (
        f"False positives ({fp}) are more common than false negatives ({fn}). At the 0.50 threshold the model "
        "raises more completion alerts for learners who then do not finish than it misses learners who do finish."
        if fp > fn else
        f"False negatives ({fn}) are more common than false positives ({fp}). At the 0.50 threshold the model misses "
        "more learners who finish than it raises false completion alerts."
    )
    findings = [
        f"<b>Overall accuracy is {pct(tm['accuracy'])} (95% Wilson CI {pct(tm['accuracy_ci95'][0])} to {pct(tm['accuracy_ci95'][1])}).</b> "
        f"The model classified {tp + tn} of 500 unseen test records correctly, with ROC-AUC {num(tm['roc_auc'])} and F1 {num(tm['f1'])}. "
        f"The no-skill baseline that always predicts completion would score {pct(test_actual)} accuracy.",
        f"<b>It finds most completers but is weak at identifying non-completers.</b> Recall is {pct(tm['recall'])} "
        f"({tp} of {test_pos} completers found) and specificity is {pct(tm['specificity'])} ({tn} of {test_neg} non-completers found). "
        + dominant_error,
        f"<b>The strongest positive signals are {esc(plain_signal(top_pos[0]['readable']))}, "
        f"{esc(plain_signal(top_pos[1]['readable']))} and {esc(plain_signal(top_pos[2]['readable']))}.</b> "
        f"The strongest negative signals are {esc(plain_signal(top_neg[0]['readable']))}, "
        f"{esc(plain_signal(top_neg[1]['readable']))} and {esc(plain_signal(top_neg[2]['readable']))}. "
        "These are associations learned from the synthetic data, not causal effects.",
        f"<b>Probabilities are reasonably calibrated overall.</b> The mean predicted completion probability is {pct(mean_pred)} "
        f"against an observed completion rate of {pct(test_actual)}. Brier score is {num(tm['brier_score'])} versus "
        f"{num(completion_base_brier)} for always predicting the base rate, a {pct(brier_skill)} reduction.",
        f"<b>Accuracy is stable across several subgroups, with important exceptions.</b> Course-mode accuracy is "
        f"{pct(off['accuracy'])} for offline, {pct(onl['accuracy'])} for online and {pct(hyb['accuracy'])} for hybrid courses. "
        f"The lowest subgroup accuracy is {pct(lowest_acc_group['accuracy'])} for {esc(lowest_acc_group['group'])} "
        f"(n={lowest_acc_group['n']}); the highest is {pct(highest_acc_group['accuracy'])} for {esc(highest_acc_group['group'])} "
        f"(n={highest_acc_group['n']}). Small subgroups have wide uncertainty.",
        f"<b>Regularisation was selected by cross-validation only.</b> Stratified 5-fold cross-validation on the training split chose "
        f"lambda = {summary['model']['hyperparameter_lambda']} (out-of-fold log loss {num(selected_cv['log_loss'], 4)}). "
        f"The held-out log loss is {num(tm['log_loss'])}. The test split was not used to fit or tune the model.",
    ]
    story.extend(bullets(findings, styles))
    story.append(Spacer(1, 4))

    map_rows = [
        ("1", "Executive summary", "Headline metrics, key findings and data notice."),
        ("2", "Scope, data and methodology", "Data sources, synthetic outcome process, split, model and metrics."),
        ("3", "Dataset profile", "Coverage and class balance of the training and testing datasets."),
        ("4", "Model development", "Cross-validation, selected regularisation and learned coefficients."),
        ("5", "Evaluation results and performance analysis", "Confusion matrix, thresholds, calibration, subgroups and error analysis."),
        ("6", "Limitations and responsible use", "What the results can and cannot support."),
        ("7", "Reproducibility and file map", "Commands, seed and output files."),
        ("A", "Appendix A: Data dictionary", "All 33 fields, their meaning and model use."),
        ("B", "Appendix B: All 500 test results", "Actual outcome, prediction, probability, correctness and error type."),
        ("C", "Appendix C: Training dataset", "All 500 training records: learner fields (C.1) and course/engagement fields (C.2)."),
        ("D", "Appendix D: Testing dataset", "All 500 testing records: learner fields (D.1) and course/engagement fields (D.2)."),
    ]
    story.append(KeepTogether([
        p("Report map", styles["h2"]),
        grid_table(
            ["Part", "Section", "What it covers"],
            [(esc(a), f"<b>{esc(b)}</b>", esc(c)) for a, b, c in map_rows],
            [28, 150, PW - 178],
            styles, font_key="table_small", align_center_cols=(0,),
        ),
    ]))

    # ------------------------------------------------------------------ 2. Scope and methodology
    story.append(Spacer(1, 12))
    story.append(p("2. Scope, data and methodology", styles["h1"]))
    story.append(p(
        "CONNECT is a location-aware skill development and employment portal for India. Its Skill Development "
        "Portal lists courses with state, district, mode, fee, duration, level and eligibility filters. A useful "
        "question for the portal is: <b>which enrolled learners are likely to need support to finish a course?</b> "
        "This evaluation tests a transparent baseline for that question.",
        styles["body"],
    ))

    story.append(p("2.1 Objective and evaluation question", styles["h2"]))
    story.append(p(
        "Can a logistic-regression model estimate course completion from information available at enrolment and at "
        "the end of the first two weeks? The model outputs a probability between 0 and 1. With the pre-set threshold "
        "of 0.50, a probability of 0.50 or more is predicted as <b>completed</b>; a lower probability is predicted as "
        "<b>not completed</b>. The evaluation has one primary metric (accuracy) and several secondary metrics that "
        "describe ranking quality, probability quality and errors.",
        styles["body"],
    ))

    story.append(p("2.2 Data sources and realistic grounding", styles["h2"]))
    source_rows = [
        ("<b>Course catalogue</b>", "src/data/courses*.ts, exported by scripts/evaluation/export_catalog.ts", "104 demo courses, 45 categories, 4 category groups, fees, weeks, hours per week, level, mode, eligibility and certificate flag."),
        ("<b>India locations</b>", "src/data/locations.ts", "36 states and union territories, 783 districts and city lists. Learner and course locations use only these names."),
        ("<b>Languages</b>", "src/i18n/translations.ts", "Eight interface languages: English, Hindi, Kannada, Telugu, Tamil, Malayalam, Marathi and Bengali."),
        ("<b>Learner records and outcomes</b>", "Generated by scripts/evaluation/run_evaluation.py", "Synthetic profiles, engagement measures and completion outcomes. Seed 20261217. No real person's data is used."),
    ]
    story.append(grid_table(
        ["Source", "Where it comes from", "How it is used"],
        [(a, esc(b), esc(c)) for a, b, c in source_rows],
        [82, 145, PW - 227],
        styles, font_key="table_small",
    ))
    story.append(Spacer(1, 4))
    story.append(p(
        "The course names, providers and figures are the portal's labelled demonstration data. They are not verified "
        "claims about real training centres. Learner names are not generated; only anonymous learner keys are used. "
        "State and district names are real, while every learner profile and outcome is synthetic.",
        styles["muted"],
    ))

    story.append(p("2.3 Record unit, target and timing", styles["h2"]))
    story.append(p(
        "One record is one synthetic learner enrolled in one course. Each record has a unique learner key, so no learner "
        "appears twice and no learner is shared between the training and testing datasets. The target is "
        "<b>actual_outcome</b>: 1 means the learner completed the course and 0 means the learner did not complete it. "
        f"Completion is {pct(train_profile['completion_rate'])} in the training data and {pct(test_profile['completion_rate'])} "
        "in the testing data. Predictors are limited to information available at the end of week two: learner background, "
        "course attributes, local availability, planned study hours, early attendance and lessons started. The model does "
        "not see the final outcome, final grades or later progress.",
        styles["body"],
    ))

    story.append(p("2.4 Synthetic data-generating process", styles["h2"]))
    story.append(p(
        "A realistic record is built in four steps. First, a course is sampled from the 104-course catalogue, with the "
        "four groups mixed at 30% Digital Skills, 36% Vocational &amp; Local Skills, 22% Livelihood, Energy and Services, "
        "and 12% Other Skills. Second, a learner location is chosen. Online courses can have a learner anywhere in India. "
        "For offline and hybrid courses, 62% of learners are in the course district, 28% are in another district of the "
        "same state and 10% are in another state. Third, a learner profile is sampled with realistic age, gender, education, "
        "employment, language, prior assessment level, digital access, prior courses and planned study hours. Prior "
        "assessment level and digital access are linked to education level. Attendance and lessons started are linked "
        "to mode, local availability and prior courses. Fourth, completion is drawn from a Bernoulli distribution whose "
        "probability comes from the latent tendency below plus random noise.",
        styles["body"],
    ))
    story.append(p(
        "The data generator, not the fitted model, uses the following assumptions. Coefficients are on the log-odds "
        "scale. Continuous terms are centred at typical values shown in brackets.",
        styles["small"],
    ))
    gen_rows = [
        ("Attendance in first two weeks", "+0.032 per percentage point above 68"),
        ("Lessons started in first two weeks", "+0.38 per lesson above 3.2"),
        ("Prior courses completed", "+0.36 per course above 0.95"),
        ("Learner assessment level", "+0.65 per 0.5 step above the average learner mix"),
        ("Digital access (smartphone only = 0, shared = 0.5, own = 1)", "+0.45 per unit above 0.45"),
        ("Planned weekly study hours", "+0.075 per hour above 7.5"),
        ("Age", "+0.008 per year above 30"),
        ("Course length", "-0.085 per week above 8"),
        ("Course fee", "-0.00018 per INR above 1,200"),
        ("Course level above learner's assessed level", "-1.00 per 0.5 level gap; +0.10 per 0.5 step when over-qualified"),
        ("Course mode", "Online -0.45 and Hybrid +0.12, against Offline = 0"),
        ("Local availability", "Same district +0.35, same state +0.14, other state -0.30; Online = 0"),
        ("Course group", "Vocational +0.18, Livelihood +0.10, Digital -0.08; Other Skills = 0"),
        ("Employment status", "Student +0.08, Homemaker +0.18, Employed -0.10; Unemployed = 0"),
        ("Online mode and digital access", "Smartphone only -0.40, own computer +0.25"),
        ("Digital Skills courses and digital access", "+0.30 per unit of digital access above 0.45"),
        ("Commute", "-0.0032 per minute above 30 minutes"),
        ("Random noise", "Normal(0, 0.45) added to the log-odds before the Bernoulli draw"),
    ]
    story.append(grid_table(
        ["Factor in the synthetic outcome process", "Direction and size (log-odds)"],
        [(esc(a), esc(b)) for a, b in gen_rows],
        [235, PW - 235],
        styles, font_key="table_small",
    ))
    story.append(Spacer(1, 4))
    story.append(callout(
        "<b>Why this matters.</b> The data were generated from a logistic tendency plus noise. The fitted model is also "
        "a logistic regression, so it is well matched to this synthetic task. That makes the benchmark useful for checking "
        "the pipeline, but it can make performance look better than it would on messy real-world data.",
        styles, bg=LIGHT, border=GRID,
    ))

    story.append(p("2.5 Split and leakage control", styles["h2"]))
    story.append(p(
        "The generator first created 1,000 records. Records were separated by actual outcome, shuffled inside each class "
        "with the fixed seed, and split so that each dataset has 500 records and the same completion rate (to the nearest "
        "record). Training records are numbered TR-0001 to TR-0500; testing records are numbered TE-0001 to TE-0500. "
        "Learner keys are unique, so the two datasets share no learner. The test set was held out during standardisation, "
        "cross-validation, regularisation selection and model fitting. It was opened once for the final evaluation.",
        styles["body"],
    ))

    story.append(p("2.6 Preprocessing and model", styles["h2"]))
    story.append(p(
        "The nine numeric features are standardised with the training-set mean and standard deviation; those training "
        "values are also applied to the test set. Categorical features are one-hot encoded with one reference level each. "
        "The design matrix has 31 predictors plus an intercept. The model is <b>L2-regularised logistic regression</b>, "
        "fitted with damped Newton (IRLS) steps. It is a linear, probabilistic baseline chosen for transparency: each "
        "coefficient can be read as a change in log-odds, and the probability is easy to explain.",
        styles["body"],
    ))
    ref_rows = [
        ("education_level", "No formal qualification"),
        ("employment_status", "Unemployed"),
        ("digital_access", "Smartphone only"),
        ("prior_assessment_level", "Beginner"),
        ("course_mode", "Offline"),
        ("course_level", "Beginner"),
        ("course_group", "Other Skills"),
        ("local_availability", "Same district"),
    ]
    story.append(grid_table(
        ["Categorical feature", "Reference level left out of the design matrix"],
        [(f"<font name='Courier'>{esc(a)}</font>", esc(b)) for a, b in ref_rows],
        [178, PW - 178],
        styles, font_key="table_small",
    ))
    story.append(Spacer(1, 4))
    story.append(p(
        "Gender, learner state, district and city, preferred language, course ID, title, provider and detailed course level "
        "categories are not model inputs. This avoids direct use of a protected attribute and stops the model from memorising "
        "place names, course names or providers. Local proximity enters only through the four-level "
        "<font name='Courier'>local_availability</font> field. Course fee and duration enter as numeric features.",
        styles["small"],
    ))
    story.append(p(
        "The regularisation strength lambda was chosen from {0.1, 0.5, 1, 2, 5, 10, 20} by stratified 5-fold "
        "cross-validation inside the 500-record training split. The selection metric was out-of-fold log loss; "
        f"the selected value is <b>lambda = {summary['model']['hyperparameter_lambda']}</b>. The model was then refitted "
        "on all 500 training records. The decision threshold was fixed at 0.50 before the test set was evaluated.",
        styles["body"],
    ))

    story.append(p("2.7 Evaluation metrics and analysis", styles["h2"]))
    metric_defs = [
        ("Accuracy", "(TP + TN) / N. Overall share of test records classified correctly."),
        ("Precision", "TP / (TP + FP). Of learners predicted to complete, the share who did complete."),
        ("Recall (sensitivity)", "TP / (TP + FN). Of learners who completed, the share the model found."),
        ("Specificity", "TN / (TN + FP). Of learners who did not complete, the share the model found."),
        ("F1 score", "Harmonic mean of precision and recall."),
        ("Balanced accuracy", "Average of recall and specificity."),
        ("ROC-AUC", "Probability that a randomly chosen completer gets a higher predicted probability than a randomly chosen non-completer."),
        ("Average precision", "Area under the precision-recall curve, summarised as a weighted mean of precision at each recall level."),
        ("Log loss", "Negative mean log-likelihood of the actual outcomes. Lower is better; it rewards confident correct probabilities."),
        ("Brier score", "Mean squared difference between predicted probability and actual outcome (0 or 1). Lower is better."),
    ]
    story.append(grid_table(
        ["Metric", "Definition used in this report"],
        [(f"<b>{esc(a)}</b>", esc(b)) for a, b in metric_defs],
        [95, PW - 95],
        styles, font_key="table_small",
    ))
    story.append(Spacer(1, 4))
    story.append(p(
        "In addition to the headline metrics, the report shows a five-bin calibration table (mean predicted probability "
        "against observed completion rate), a threshold sensitivity table, subgroup results by course mode, course group, "
        "prior assessment level, gender and local availability, and the ten most influential coefficients. The threshold "
        "table is diagnostic only: 0.50 remains the pre-set operating point. No test labels were used to choose features, "
        "lambda or threshold.",
        styles["body"],
    ))

    # ------------------------------------------------------------------ 3. Dataset profile
    story.append(PageBreak())
    story.append(p("3. Dataset profile", styles["h1"]))
    story.append(p(
        "The two datasets have the same size and nearly the same outcome balance. Both cover almost the entire course "
        "catalogue and a wide spread of Indian states and districts. This section describes what is in each file and "
        "provides the figures used in the appendix tables.",
        styles["body"],
    ))
    profile_rows = [
        ("Records", str(train_profile["records"]), str(test_profile["records"])),
        ("Learners (all unique)", str(train_profile["unique_learners"]), str(test_profile["unique_learners"])),
        ("Completed course / did not complete", f"{train_profile['completion_count']} / {train_profile['records'] - train_profile['completion_count']}", f"{test_profile['completion_count']} / {test_profile['records'] - test_profile['completion_count']}"),
        ("Completion rate", pct(train_profile["completion_rate"]), pct(test_profile["completion_rate"])),
        ("Distinct courses (of 104)", str(train_profile["unique_courses"]), str(test_profile["unique_courses"])),
        ("Distinct learner states/UTs (of 36)", str(train_profile["unique_states"]), str(test_profile["unique_states"])),
        ("Distinct learner districts", str(train_profile["unique_districts"]), str(test_profile["unique_districts"])),
        ("Offline / Online / Hybrid",
         " / ".join(str(train_profile["course_mode"].get(m, 0)) for m in ["Offline", "Online", "Hybrid"]),
         " / ".join(str(test_profile["course_mode"].get(m, 0)) for m in ["Offline", "Online", "Hybrid"])),
        ("Vocational / Digital / Livelihood / Other",
         " / ".join(str(train_profile["course_group"].get(g, 0)) for g in ["Vocational & Local Skills", "Digital Skills", "Livelihood, Energy and Services", "Other Skills"]),
         " / ".join(str(test_profile["course_group"].get(g, 0)) for g in ["Vocational & Local Skills", "Digital Skills", "Livelihood, Energy and Services", "Other Skills"])),
        ("Beginner / Intermediate / Advanced assessment",
         " / ".join(str(train_profile["prior_assessment_level"].get(a, 0)) for a in ["Beginner", "Intermediate", "Advanced"]),
         " / ".join(str(test_profile["prior_assessment_level"].get(a, 0)) for a in ["Beginner", "Intermediate", "Advanced"])),
        ("Female / Male / Other",
         " / ".join(str(train_profile["gender"].get(g, 0)) for g in ["Female", "Male", "Other"]),
         " / ".join(str(test_profile["gender"].get(g, 0)) for g in ["Female", "Male", "Other"])),
    ]
    story.append(grid_table(
        ["Profile item", "Training dataset", "Testing dataset"],
        [(esc(a), esc(b), esc(c)) for a, b, c in profile_rows],
        [170, (PW - 170) / 2, (PW - 170) / 2],
        styles, font_key="table",
    ))
    story.append(Spacer(1, 8))

    full_rows = train_rows + test_rows
    mode_counts = {m: sum(1 for r in full_rows if r["course_mode"] == m) for m in ["Offline", "Online", "Hybrid"]}
    full_n = len(full_rows)
    completion_by_mode = {
        m: statistics.fmean([int(r["actual_outcome"]) for r in full_rows if r["course_mode"] == m]) if mode_counts[m] else 0
        for m in mode_counts
    }
    chart1 = bar_drawing(
        [
            (f"Training (n={train_profile['records']})", train_profile["completion_rate"], BRAND),
            (f"Testing (n={test_profile['records']})", test_profile["completion_rate"], SAGE),
        ],
        PW, 1.0, title="Figure 1. Completion rate by split", value_format=lambda v: pct(v),
    )
    story.append(KeepTogether([chart1, p("Figure 1. Observed completion rate in the two datasets. The rates are matched by stratified splitting.", styles["caption"])]))
    group_colors = {
        "Vocational & Local Skills": SAGE,
        "Digital Skills": BRAND,
        "Livelihood, Energy and Services": SLATE,
        "Other Skills": AMBER,
    }
    chart2 = bar_drawing(
        [(g, test_profile["course_group"].get(g, 0), group_colors[g]) for g in ["Vocational & Local Skills", "Digital Skills", "Livelihood, Energy and Services", "Other Skills"]],
        PW, max(test_profile["course_group"].values()), title="Figure 2. Test records by course group", label_width=170, value_format=lambda v: f"{v}",
    )
    story.append(KeepTogether([chart2, p("Figure 2. Course-group mix of the 500 testing records. The training mix is similar (see profile table).", styles["caption"])]))
    chart3 = bar_drawing(
        [
            (f"Offline (n={mode_counts['Offline']})", completion_by_mode["Offline"], BRAND),
            (f"Online (n={mode_counts['Online']})", completion_by_mode["Online"], SLATE),
            (f"Hybrid (n={mode_counts['Hybrid']})", completion_by_mode["Hybrid"], SAGE),
        ],
        PW, 1.0, title="Figure 3. Observed completion rate by course mode (all 1,000 records)", label_width=130, value_format=lambda v: pct(v),
    )
    story.append(KeepTogether([chart3, p("Figure 3. Online enrolments complete at a lower rate than offline or hybrid enrolments in the synthetic data.", styles["caption"])]))

    missing_courses = sorted({r["course_id"] for r in test_rows} - {r["course_id"] for r in train_rows})
    missing_courses_train = sorted({r["course_id"] for r in train_rows} - {r["course_id"] for r in test_rows})
    if missing_courses or missing_courses_train:
        coverage_sentence = (
            f"{len(missing_courses)} catalogue course(s) are unique to test and {len(missing_courses_train)} are unique "
            "to training. This is expected with random sampling of course enrolments and reflects a realistic "
            "unseen-enrolment setting."
        )
    else:
        coverage_sentence = "Every catalogue course appears in both splits, reflecting broad course coverage in each dataset."
    story.append(p(
        f"The training split contains {train_profile['unique_courses']} distinct courses and the test split contains "
        f"{test_profile['unique_courses']}. " + coverage_sentence,
        styles["body"],
    ))
    story.append(p(
        "All 33 fields are defined in Appendix A. The exact files are "
        "<font name='Courier'>connect_training_dataset.csv</font>, <font name='Courier'>connect_testing_dataset.csv</font> "
        "and <font name='Courier'>connect_test_results.csv</font>. Appendices B, C and D reproduce the 500 test results "
        "and all 500 records from each dataset. The appendix datasets show 23 core fields for readability; the CSV files "
        "hold every field.",
        styles["small"],
    ))

    # ------------------------------------------------------------------ 4. Model development
    story.append(PageBreak())
    story.append(p("4. Model development", styles["h1"]))
    story.append(p(
        "Model selection used only the training split. The table below reports stratified 5-fold cross-validation on those "
        "500 records for each candidate regularisation strength. Lower log loss is better; accuracy, F1 and ROC-AUC are "
        "shown for context. Out-of-fold predictions are assembled from all five folds, so each training record is scored "
        "once by a model that did not train on it.",
        styles["body"],
    ))
    cv_rows = []
    cv_highlights = {}
    for i, row in enumerate(cv["results"]):
        label = f"<b>{row['lambda']}</b>" if row["lambda"] == cv["selected_lambda"] else f"{row['lambda']}"
        if row["lambda"] == cv["selected_lambda"]:
            cv_highlights[i] = POS_BG
        cv_rows.append((
            label, num(row["log_loss"], 4), pct(row["accuracy"]), num(row["f1"]), num(row["roc_auc"]), num(row["brier_score"], 4)
        ))
    story.append(grid_table(
        ["Lambda", "CV log loss", "CV accuracy", "CV F1", "CV ROC-AUC", "CV Brier"],
        cv_rows,
        [PW * 0.14, PW * 0.18, PW * 0.17, PW * 0.16, PW * 0.18, PW * 0.17],
        styles, highlights=cv_highlights, align_center_cols=(0, 1, 2, 3, 4, 5),
    ))
    story.append(Spacer(1, 5))
    story.append(p(
        f"The selected value is lambda = {cv['selected_lambda']} with out-of-fold log loss {num(selected_cv['log_loss'], 4)}. "
        "Stronger regularisation slightly improved log loss and ROC-AUC on the training folds by shrinking unstable "
        "coefficients. The same penalties were applied to all non-intercept coefficients. The final model was refitted on "
        "the complete training split with this lambda, then applied once to the testing split.",
        styles["body"],
    ))

    story.append(p("4.1 Learned coefficients", styles["h2"]))
    story.append(p(
        "The table lists the twelve predictors with the largest absolute standardised coefficients in the final fit. "
        "Numeric predictors are standardised, so their odds ratios refer to a one-standard-deviation increase. Categorical "
        "odds ratios compare the named level with its reference level. An odds ratio above 1 is associated with higher "
        "estimated odds of completion; below 1, with lower estimated odds. These are associations in synthetic data.",
        styles["body"],
    ))
    driver_rows = []
    for rank, c in enumerate(top_drivers, start=1):
        direction = "Raises" if c["coefficient"] > 0 else "Lowers"
        driver_rows.append((
            str(rank), esc(c["readable"]), f"{c['coefficient']:+.3f}", num(c["odds_ratio_per_unit"], 3), direction,
        ))
    story.append(grid_table(
        ["#", "Predictor (reference where categorical)", "Coefficient", "Odds ratio", "Direction"],
        driver_rows,
        [20, 252, 62, 58, PW - 392],
        styles, font_key="table_small", align_center_cols=(0, 2, 3, 4),
    ))
    story.append(Spacer(1, 5))
    story.append(p(
        f"The largest positive coefficient is <b>{esc(top_pos[0]['readable'])}</b> ({top_pos[0]['coefficient']:+.3f}); "
        f"the largest negative coefficient is <b>{esc(top_neg[0]['readable'])}</b> ({top_neg[0]['coefficient']:+.3f}). "
        "The pattern is sensible for the data generator: early attendance, lessons started, prior course experience and "
        "digital access raise estimated completion, while longer commutes, longer courses, higher fees and online mode "
        "lower it. The full coefficient list is in <font name='Courier'>evaluation_summary.json</font>. The intercept is "
        f"{summary['model']['intercept']:+.4f}.",
        styles["body"],
    ))
    story.append(callout(
        "<b>How to use coefficients.</b> An odds ratio of 1.50 for a numeric feature means that a one-standard-deviation "
        "increase in that feature multiplies the estimated odds of completion by 1.50, holding the other model inputs "
        "constant. It does not mean the feature causes a 50% rise in completion.",
        styles, bg=LIGHT, border=GRID,
    ))

    # ------------------------------------------------------------------ 5. Evaluation results
    story.append(PageBreak())
    story.append(p("5. Evaluation results and performance analysis", styles["h1"]))
    story.append(p(
        "This section reports the single held-out evaluation on the 500 testing records. All numbers use the final "
        "model trained on the 500 training records with lambda = "
        f"{summary['model']['hyperparameter_lambda']} and a fixed threshold of 0.50.",
        styles["body"],
    ))

    story.append(p("5.1 Headline metrics and confusion matrix", styles["h2"]))
    headline_rows = [
        ("Accuracy", pct(tm["accuracy"]), f"95% CI {pct(tm['accuracy_ci95'][0])} to {pct(tm['accuracy_ci95'][1])}; {tp + tn} of 500 correct"),
        ("Precision", pct(tm["precision"]), f"TP {tp} / predicted positive {tp + fp}"),
        ("Recall (sensitivity)", pct(tm["recall"]), f"TP {tp} / actual completers {test_pos}"),
        ("Specificity", pct(tm["specificity"]), f"TN {tn} / actual non-completers {test_neg}"),
        ("F1 score", num(tm["f1"]), "Harmonic mean of precision and recall"),
        ("Balanced accuracy", pct(tm["balanced_accuracy"]), "Mean of recall and specificity"),
        ("ROC-AUC", num(tm["roc_auc"]), "Ranking quality; 0.5 = random, 1.0 = perfect"),
        ("Average precision", num(tm["average_precision"]), f"Base rate {pct(test_actual)}"),
        ("Log loss", num(tm["log_loss"]), "Lower is better"),
        ("Brier score", num(tm["brier_score"]), f"Base-rate Brier {num(completion_base_brier)}"),
    ]
    story.append(grid_table(
        ["Test metric", "Value", "What it means here"],
        [(f"<b>{esc(a)}</b>", f"<b>{esc(b)}</b>", esc(c)) for a, b, c in headline_rows],
        [118, 68, PW - 186],
        styles, font_key="table_small",
    ))
    story.append(Spacer(1, 7))

    confusion_data = [
        [Paragraph("<b>Confusion matrix (n = 500)</b>", styles["small"]),
         Paragraph("<b>Predicted: not completed (0)</b>", styles["table"]),
         Paragraph("<b>Predicted: completed (1)</b>", styles["table"]),
         Paragraph("<b>Row total</b>", styles["table"])],
        [Paragraph("<b>Actual: not completed (0)</b>", styles["table"]),
         Paragraph(f"<b>TN = {tn}</b><br/>correct rejections", styles["table"]),
         Paragraph(f"<b>FP = {fp}</b><br/>false alarms", styles["table"]),
         Paragraph(str(test_neg), styles["table"])],
        [Paragraph("<b>Actual: completed (1)</b>", styles["table"]),
         Paragraph(f"<b>FN = {fn}</b><br/>missed completers", styles["table"]),
         Paragraph(f"<b>TP = {tp}</b><br/>correct completions", styles["table"]),
         Paragraph(str(test_pos), styles["table"])],
        [Paragraph("<b>Column total</b>", styles["table"]),
         Paragraph(str(tn + fn), styles["table"]),
         Paragraph(str(fp + tp), styles["table"]),
         Paragraph("500", styles["table"])],
    ]
    confusion_widths = [PW * 0.31, PW * 0.23, PW * 0.23, PW * 0.23]
    confusion = Table(confusion_data, colWidths=confusion_widths)
    confusion.setStyle(TableStyle([
        ("SPAN", (0, 0), (3, 0)),
        ("BACKGROUND", (0, 0), (-1, 0), CREAM),
        ("BACKGROUND", (1, 1), (2, 1), POS_BG),
        ("BACKGROUND", (1, 2), (1, 2), NEG_BG),
        ("BACKGROUND", (2, 2), (2, 2), POS_BG),
        ("BACKGROUND", (0, 1), (0, -1), LIGHT),
        ("GRID", (0, 0), (-1, -1), 0.35, GRID),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    story.append(KeepTogether([confusion, Spacer(1, 2), p(
        "Cells with a green background are correct classifications; the red cell is the false-negative count. "
        "The two diagonal cells are not equally good: the model finds most completers but misses many non-completers.",
        styles["caption"],
    )]))

    story.append(p("Train versus test", styles["h3"]))
    compare_rows = [
        ("Accuracy", pct(trm["accuracy"]), pct(tm["accuracy"]), f"{(tm['accuracy'] - trm['accuracy']) * 100:+.1f} pp"),
        ("Precision", num(trm["precision"]), num(tm["precision"]), f"{tm['precision'] - trm['precision']:+.3f}"),
        ("Recall", num(trm["recall"]), num(tm["recall"]), f"{tm['recall'] - trm['recall']:+.3f}"),
        ("Specificity", num(trm["specificity"]), num(tm["specificity"]), f"{tm['specificity'] - trm['specificity']:+.3f}"),
        ("F1", num(trm["f1"]), num(tm["f1"]), f"{tm['f1'] - trm['f1']:+.3f}"),
        ("ROC-AUC", num(trm["roc_auc"]), num(tm["roc_auc"]), f"{tm['roc_auc'] - trm['roc_auc']:+.3f}"),
        ("Log loss", num(trm["log_loss"]), num(tm["log_loss"]), f"{tm['log_loss'] - trm['log_loss']:+.3f}"),
        ("Brier score", num(trm["brier_score"]), num(tm["brier_score"]), f"{tm['brier_score'] - trm['brier_score']:+.3f}"),
    ]
    story.append(grid_table(
        ["Metric", "Training (n=500)", "Testing (n=500)", "Test minus train"],
        [(esc(a), esc(b), esc(c), esc(d)) for a, b, c, d in compare_rows],
        [PW * 0.29, PW * 0.24, PW * 0.24, PW * 0.23],
        styles, font_key="table_small", align_center_cols=(1, 2, 3),
    ))

    story.append(p("5.2 Threshold analysis", styles["h2"]))
    story.append(p(
        "The pre-set threshold is 0.50. The table changes only the cut-off used to turn probabilities into 0/1 predictions; "
        "the model and probabilities stay the same. It shows the trade-off between catching completers and correctly "
        "identifying non-completers. No threshold in this table was used to replace the 0.50 result.",
        styles["body"],
    ))
    threshold_rows = []
    threshold_highlights = {}
    for i, row in enumerate(summary["threshold_analysis"]):
        mark = " (selected)" if row["threshold"] == 0.5 else ""
        if row["threshold"] == 0.5:
            threshold_highlights[i] = POS_BG
        threshold_rows.append((
            f"<b>{row['threshold']:.2f}{mark}</b>", pct(row["accuracy"]), num(row["precision"]),
            num(row["recall"]), num(row["specificity"]), num(row["f1"]), pct(row["predicted_positive_rate"]),
        ))
    story.append(grid_table(
        ["Threshold", "Accuracy", "Precision", "Recall", "Specificity", "F1", "Predicted positive"],
        threshold_rows,
        [PW * 0.19, PW * 0.13, PW * 0.13, PW * 0.12, PW * 0.14, PW * 0.12, PW * 0.17],
        styles, font_key="table_small", highlights=threshold_highlights, align_center_cols=(0, 1, 2, 3, 4, 5, 6),
    ))
    story.append(Spacer(1, 3))
    best_thr = max(summary["threshold_analysis"], key=lambda r: r["accuracy"])
    story.append(p(
        f"In this test set, the pre-set 0.50 threshold also gives the highest accuracy ({pct(best_thr['accuracy'])}) among "
        "the reported cut-offs, and the highest F1. Raising the threshold above 0.50 would improve precision and specificity "
        "but lower recall; lowering it would do the reverse. This pattern is specific to this synthetic test sample and "
        "must not be read as a reason to tune the threshold on test data in a live system.",
        styles["small"],
    ))

    story.append(p("5.3 Calibration", styles["h2"]))
    story.append(p(
        "Calibration asks whether predicted probabilities match observed frequencies. For each probability band, the "
        "table compares the average predicted probability with the share of learners who actually completed. A gap of "
        "zero is perfect calibration; a positive gap means the model is over-confident in that band.",
        styles["body"],
    ))
    cal_rows = []
    for row in summary["calibration"]:
        cal_rows.append((
            f"{row['lower']:.1f} to {row['upper']:.1f}", str(row["count"]),
            pct(row["mean_predicted"]) if row["count"] else "-",
            pct(row["observed_completion_rate"]) if row["count"] else "-",
            signed_pp(row["gap"]) if row["count"] else "-",
        ))
    story.append(grid_table(
        ["Predicted probability band", "Test records", "Mean predicted", "Observed completion", "Gap (predicted - observed)"],
        [(esc(a), esc(b), esc(c), esc(d), esc(e)) for a, b, c, d, e in cal_rows],
        [PW * 0.25, PW * 0.13, PW * 0.19, PW * 0.19, PW * 0.24],
        styles, font_key="table_small", align_center_cols=(1, 2, 3, 4),
    ))
    story.append(Spacer(1, 3))
    lowest_bin = summary["calibration"][0]
    other_gaps = [abs(row["gap"]) for row in summary["calibration"][1:] if row["count"]]
    story.append(p(
        f"Across all 500 records the mean predicted completion probability is {pct(mean_pred)} and the observed completion "
        f"rate is {pct(test_actual)}. The four bands from 0.2 upward track observed completion closely: the largest gap "
        f"among them is {max(other_gaps) * 100:.1f} percentage points. The lowest band (0.0 to 0.2) has only "
        f"{lowest_bin['count']} records and over-predicts completion (mean {pct(lowest_bin['mean_predicted'])} against "
        f"observed {pct(lowest_bin['observed_completion_rate'])}); this is a small-sample warning, not a stable calibration "
        "curve for very low probabilities.",
        styles["small"],
    ))

    story.append(p("5.4 Subgroup performance", styles["h2"]))
    story.append(p(
        "The table breaks the 500 test records down by course mode, course group, prior assessment level, gender and "
        "local availability. It is a diagnostic view: it shows where the model's average behaviour hides important "
        "differences. Counts below about 40 records produce wide uncertainty and should not be over-interpreted.",
        styles["body"],
    ))
    sg_order = [
        ("course_mode", "Course mode"),
        ("course_group", "Course group"),
        ("prior_assessment_level", "Prior assessment"),
        ("gender", "Gender"),
        ("local_availability", "Availability"),
    ]
    subgroup_rows = []
    for field, label in sg_order:
        for i, r in enumerate(sg[field]):
            subgroup_rows.append((
                f"<b>{esc(label)}</b>" if i == 0 else "",
                esc(r["group"]), str(r["n"]), pct(r["actual_completion_rate"]),
                pct(r["accuracy"]), num(r["recall"]), num(r["specificity"]), num(r["roc_auc"]),
            ))
    story.append(grid_table(
        ["Dimension", "Group", "N", "Actual completion", "Accuracy", "Recall", "Specificity", "ROC-AUC"],
        subgroup_rows,
        [67, 112, 27, 59, 49, 45, 53, PW - 412],
        styles, font_key="table_small", align_center_cols=(2, 3, 4, 5, 6, 7),
    ))
    story.append(Spacer(1, 3))
    story.append(p(
        f"Accuracy ranges from {pct(lowest_acc_group['accuracy'])} ({esc(lowest_acc_group['group'])}, n={lowest_acc_group['n']}) "
        f"to {pct(highest_acc_group['accuracy'])} ({esc(highest_acc_group['group'])}, n={highest_acc_group['n']}). Among course "
        f"modes, offline ({pct(off['accuracy'])}) and hybrid ({pct(hyb['accuracy'])}) are higher than online ({pct(onl['accuracy'])}), "
        f"but the online subgroup also has much higher specificity ({pct(onl['specificity'])}) because its observed completion "
        f"rate is lower ({pct(onl['actual_completion_rate'])}). The same effect appears for same-district records: their "
        f"observed completion rate is high ({pct(same_dist['actual_completion_rate'])}), so a model that leans towards "
        f"predicting completion gets {pct(same_dist['accuracy'])} accuracy but only {pct(same_dist['specificity'])} specificity. "
        f"Other-state records are the hardest group ({pct(other_state['accuracy'])} accuracy, n={other_state['n']}).",
        styles["small"],
    ))

    story.append(p("5.5 Performance analysis", styles["h2"]))
    analysis_points = [
        f"<b>Discrimination is moderate, not strong.</b> ROC-AUC is {num(tm['roc_auc'])} and average precision is "
        f"{num(tm['average_precision'])} against a completion base rate of {pct(test_actual)}. The model ranks completers "
        "above non-completers more often than chance, but there is substantial overlap between the two groups. This is "
        "expected: the synthetic outcome contains random noise and many learners with similar profiles have different results.",
        f"<b>The 0.50 operating point favours finding completers.</b> Recall is {pct(tm['recall'])} while specificity is "
        f"{pct(tm['specificity'])}. The model predicts completion for {tp + fp} of 500 learners ({(tp + fp) / 5:.1f}%) "
        f"while the observed completion count is {test_pos} ({pct(test_actual)}). As a result, {fp} learners who did not "
        f"complete were flagged as likely completers, compared with {fn} completers missed. If the portal uses this model "
        "to prioritise support, a high predicted probability should mean 'check in with this learner', not 'this learner "
        "needs no help' and never 'deny this learner a place'.",
        f"<b>Error profile.</b> The model makes {errors} errors in 500 test records ({pct(errors / 500)} error rate): "
        f"{fp} false positives and {fn} false negatives. False positives account for {pct(fp / errors if errors else 0)} of "
        f"errors. False positives are learners with attendance, lessons or profile signals that look like completers but who "
        "did not finish; false negatives are completers whose early signals were weak. Looking at the appendices, errors "
        "occur across modes and course groups rather than being confined to one course title.",
        f"<b>Probabilities are useful overall.</b> Log loss is {num(tm['log_loss'])} and Brier score is "
        f"{num(tm['brier_score'])}. Always predicting the base completion rate would give a Brier score of "
        f"{num(completion_base_brier)}; the model reduces it by {pct(brier_skill)}. The calibration table confirms that "
        "mid-range and high probabilities are close to observed completion; the lowest band is based on only "
        f"{lowest_bin['count']} records.",
        f"<b>Generalisation is acceptable for a baseline.</b> Training accuracy is {pct(trm['accuracy'])} and test accuracy "
        f"is {pct(tm['accuracy'])}; the test score is not lower. ROC-AUC falls from {num(trm['roc_auc'])} on training to "
        f"{num(tm['roc_auc'])} on test, and log loss rises from {num(trm['log_loss'])} to {num(tm['log_loss'])}. The gap "
        "is modest and consistent with a well-regularised linear model on 500 records; stronger regularisation (lambda = "
        f"{summary['model']['hyperparameter_lambda']}) helped keep coefficients stable.",
        f"<b>Equity signals need follow-up, not conclusions.</b> Female ({pct(gender_f['accuracy'])}, n={gender_f['n']}) and "
        f"male ({pct(gender_m['accuracy'])}, n={gender_m['n']}) test records have similar accuracy, while the Other gender "
        f"group is much smaller and lower ({pct(gender_o['accuracy'])}, n={gender_o['n']}). Because gender is not a model "
        "feature, any gap comes from differences in the included features within this synthetic sample. A single 500-record "
        "test split cannot establish fairness or unfairness; a larger, real dataset and a formal fairness audit are needed.",
        "<b>Practical reading.</b> The model is best treated as a transparent early-warning baseline. It is useful for "
        "checking that the data pipeline, feature definitions, training, export and PDF reporting work end to end. It is "
        "not ready to make live decisions about learners, and its apparent accuracy should not be quoted as a real-world result.",
    ]
    story.extend(bullets(analysis_points, styles))

    # ------------------------------------------------------------------ 6. Limitations
    story.append(PageBreak())
    story.append(p("6. Limitations and responsible use", styles["h1"]))
    limitations = [
        "<b>Synthetic data, not real learners.</b> Every record was generated by the script in this repository. The "
        "outcomes come from a logistic tendency with random noise, so the model's performance reflects that generated "
        "pattern. Real course completion is affected by many factors not in this dataset.",
        "<b>Model-family alignment.</b> The data generator and the fitted model both use a logistic form. This makes the "
        "benchmark fair for checking the pipeline, but it probably flatters the model compared with real, non-linear, "
        "messy data.",
        "<b>Demonstration catalogue.</b> Course names, providers, fees and durations are CONNECT's labelled demo entries. "
        "They are not verified live listings and do not cover the full Indian skill-development market.",
        "<b>Small sample.</b> A 500-record test set gives useful but imprecise estimates. The 95% confidence interval for "
        f"accuracy is {pct(tm['accuracy_ci95'][0])} to {pct(tm['accuracy_ci95'][1])}. Subgroups with 19, 38 or 48 records "
        "are much less certain than the overall result.",
        "<b>Simplified target and timing.</b> Completion is binary. The evaluation ignores completion time, grades, "
        "certificate value, employment after training and learner satisfaction. It assumes early attendance and lessons "
        "started are measured accurately at week two.",
        "<b>No missing data or drift tests.</b> Every field is complete. Real systems have missing values, late enrolments, "
        "changed course fees and seasonal effects. Those cases are not tested here.",
        "<b>Limited fairness evidence.</b> Gender and location names are excluded as direct model inputs, but fairness is "
        "not guaranteed by exclusion. The subgroup table is descriptive and based on synthetic data; it is not a legal or "
        "ethical fairness audit.",
        "<b>Offline only.</b> This model is not wired into the live CONNECT portal or the GitHub Pages build. The report "
        "shows a reproducible evaluation pipeline, not a deployed prediction service.",
    ]
    story.extend(bullets(limitations, styles))
    story.append(Spacer(1, 5))
    story.append(callout(
        "<b>Responsible-use rule.</b> Do not use this model, or numbers from this synthetic report, to deny a learner "
        "admission, mark a learner as failing, rank people publicly or claim real-world prediction accuracy. Any live use "
        "needs real consented data, validation on that population, human oversight, an appeals route and a bias review.",
        styles, bg=NEG_BG, border=colors.HexColor("#E3B8AD"),
    ))

    # ------------------------------------------------------------------ 7. Reproducibility
    story.append(p("7. Reproducibility and file map", styles["h1"]))
    story.append(p(
        "The entire evaluation is deterministic for seed 20261217 and the catalogue snapshot in the repository. "
        "Re-running the commands below regenerates both CSV datasets, the 500 test results, the JSON summary and this PDF. "
        "Python 3.10+ and Bun 1.1+ are required. Only ReportLab is needed beyond the Python standard library.",
        styles["body"],
    ))
    story.append(p("Commands", styles["h2"]))
    commands = [
        "bun install",
        "python -m pip install -r scripts/evaluation/requirements.txt",
        "bun run evaluation",
    ]
    for command in commands:
        story.append(p(esc(command), styles["mono"]))
    story.append(Spacer(1, 3))
    story.append(p(
        "The equivalent manual steps are <font name='Courier'>bun scripts/evaluation/export_catalog.ts</font> followed by "
        "<font name='Courier'>python scripts/evaluation/run_evaluation.py</font>. The first command snapshots 104 courses, "
        "36 states/UTs and 783 districts from the portal source data. The second generates the records, trains and evaluates "
        "the model, checks the row counts and split, writes all outputs and builds the PDF.",
        styles["small"],
    ))
    story.append(p("Output files", styles["h2"]))
    file_rows = [
        ("docs/evaluation/CONNECT_Evaluation_Report.pdf", "This report: methodology, evaluation summary and all 500 test results, training records and testing records."),
        ("docs/evaluation/connect_training_dataset.csv", "500 training records, 33 columns."),
        ("docs/evaluation/connect_testing_dataset.csv", "500 testing records, 33 columns, actual outcomes only (no predictions)."),
        ("docs/evaluation/connect_test_results.csv", "500 test records with predicted probability, predicted outcome, actual outcome, correctness and error type."),
        ("docs/evaluation/evaluation_summary.json", "Machine-readable metrics, thresholds, calibration, subgroups, coefficients and metadata."),
        ("scripts/evaluation/run_evaluation.py", "Generator, training, evaluation, CSV/JSON writers and report trigger."),
        ("scripts/evaluation/build_report.py", "ReportLab PDF builder."),
        ("scripts/evaluation/export_catalog.ts", "Bun exporter for the course and location snapshot."),
        ("scripts/evaluation/catalog_snapshot.json", "Snapshot of the portal catalogue and locations used by the pipeline."),
        ("scripts/evaluation/requirements.txt", "Python report dependency (ReportLab)."),
    ]
    story.append(grid_table(
        ["File", "Contents"],
        [(f"<font name='Courier' size='6.8'>{esc(a)}</font>", esc(b)) for a, b in file_rows],
        [224, PW - 224],
        styles, font_key="table_small",
    ))
    story.append(Spacer(1, 4))
    story.append(p(
        "Built-in checks in the script: both splits must contain exactly 500 records; learner IDs must not overlap; the "
        "test results file must contain one row for every testing record; and all appendix rows are generated from the "
        "same in-memory records that are written to the CSV files.",
        styles["small"],
    ))

    # ------------------------------------------------------------------ Appendix A
    story.append(PageBreak())
    story.append(p("Appendix A. Data dictionary", styles["h1"]))
    story.append(p(
        "All 33 columns appear in both dataset CSV files. The 'Model use' column shows whether the field enters the "
        "logistic-regression design matrix. The testing dataset has the same columns as the training dataset and does "
        "not contain predicted values; predictions live in the test results file and Appendix B.",
        styles["body"],
    ))
    dd_rows = [
        (f"<font name='Courier' size='6.6'>{esc(field)}</font>", esc(kind), esc(desc), esc(use))
        for field, kind, desc, use in DATA_DICTIONARY
    ]
    story.append(grid_table(
        ["Field", "Type", "Description", "Model use"],
        dd_rows,
        [97, 44, PW - 179, 38],
        styles, font_key="table_small", align_center_cols=(3,),
    ))
    story.append(Spacer(1, 5))
    story.append(p(
        "Encoded values: actual_outcome is 1 for completed and 0 for not completed; predicted_outcome in the results file "
        "uses the same coding. course_certificate is Yes or No. Fees are in INR. All other text values are readable labels "
        "from the catalogue, generator or India location list.",
        styles["small"],
    ))

    # ------------------------------------------------------------------ Appendix B: test results (landscape)
    story.append(NextPageTemplate("landscape"))
    story.append(PageBreak())
    story.append(p("Appendix B. All 500 test results", styles["h1"]))
    story.append(p(
        "One row per held-out testing record, in record order. 'Actual' and 'Predicted' use 1 = completed and 0 = not "
        "completed. P(complete) is the model's predicted probability; a probability of 0.50 or more becomes Predicted = 1. "
        "'Correct' is Yes when Predicted equals Actual. 'Error type' is blank for correct predictions. Shaded cells in "
        "the Correct column mark errors.",
        styles["small"],
    ))
    story.append(Spacer(1, 3))
    result_header = [
        "Record", "Learner ID", "Actual", "Predicted", "P(complete)", "Correct", "Error type",
        "Course title", "Course group", "Mode", "Course level", "Assessment",
        "Attend %", "Lessons", "Learner state", "Availability",
    ]
    result_widths = [36, 54, 28, 36, 38, 31, 52, 122, 92, 29, 37, 48, 31, 27, 58, 53]
    # total = 772; fits inside the 785pt landscape frame
    result_table_rows = []
    for r in results_rows:
        result_table_rows.append([
            r["record_id"], r["learner_id"], str(r["actual_outcome"]), str(r["predicted_outcome"]),
            f"{r['predicted_probability']:.3f}", r["correct"], r["error_type"] or "-",
            r["course_title"], r["course_group"], r["course_mode"], r["course_level"],
            r["prior_assessment_level"], str(r["attendance_first_2_weeks_pct"]),
            str(r["lessons_started_first_2_weeks"]), r["learner_state"], r["local_availability"],
        ])
    story.append(data_table(result_header, result_table_rows, result_widths, font_size=5.5, leading=6.6, error_col=5))
    story.append(Spacer(1, 4))
    story.append(p(
        f"End of Appendix B. Total test records: {len(result_table_rows)}. Correct: {tp + tn}; errors: {errors} "
        f"(false positives {fp}, false negatives {fn}).",
        styles["small"],
    ))

    # ------------------------------------------------------------------ Appendix C: training dataset
    story.append(PageBreak())
    story.append(p("Appendix C. Training dataset (500 records)", styles["h1"]))
    story.append(p(
        "All 500 training records are listed below in two linked parts. Part C.1 shows the learner and profile fields. "
        "Part C.2 shows the course, availability and engagement fields, using the same Record key. The full 33-column "
        "dataset, including learner ID, city, preferred language, course category, provider, course location, eligibility, "
        "certificate and course hours per week, is in "
        "<font name='Courier'>docs/evaluation/connect_training_dataset.csv</font>. 'Prior courses' is prior courses "
        "completed; 'Plan hrs' is planned weekly study hours; 'Attend %' is attendance in the first two weeks; 'Lessons' is "
        "lessons started in the first two weeks; 'Completed' is actual_outcome (1 = completed).",
        styles["small"],
    ))
    story.append(Spacer(1, 2))

    learner_header = [
        "Record", "Age", "Gender", "Learner state", "Learner district", "Education", "Employment",
        "Prior assessment", "Prior courses", "Digital access", "Plan hrs", "Completed",
    ]
    learner_widths = [42, 22, 36, 90, 120, 105, 85, 62, 36, 64, 36, 56]  # 754pt
    course_header = [
        "Record", "Course ID", "Course title", "Course group", "Mode", "Course level", "Fee INR", "Weeks",
        "Availability", "Commute min", "Attend %", "Lessons", "Completed",
    ]
    course_widths = [42, 88, 158, 108, 36, 58, 34, 30, 58, 36, 34, 32, 48]  # 762pt

    def learner_rows_for(rows):
        return [[
            r["record_id"], str(r["age"]), r["gender"], r["learner_state"], r["learner_district"],
            r["education_level"], r["employment_status"], r["prior_assessment_level"],
            str(r["prior_courses_completed"]), r["digital_access"], str(r["weekly_study_hours_planned"]),
            str(r["actual_outcome"]),
        ] for r in rows]

    def course_rows_for(rows):
        return [[
            r["record_id"], r["course_id"], r["course_title"], r["course_group"], r["course_mode"],
            r["course_level"], str(r["course_fee_inr"]), str(r["course_weeks"]), r["local_availability"],
            str(r["commute_minutes"]), str(r["attendance_first_2_weeks_pct"]),
            str(r["lessons_started_first_2_weeks"]), str(r["actual_outcome"]),
        ] for r in rows]

    story.append(KeepTogether([
        p("C.1 Learner and profile fields", styles["h2"]),
        paragraph_table(learner_header, learner_rows_for(train_rows), learner_widths, styles, align_center_cols=(1, 8, 10, 11)),
    ]))
    story.append(Spacer(1, 6))
    story.append(p("C.2 Course, availability and engagement fields", styles["h2"]))
    story.append(paragraph_table(course_header, course_rows_for(train_rows), course_widths, styles, align_center_cols=(6, 7, 9, 10, 11, 12)))
    story.append(Spacer(1, 4))
    story.append(p(
        f"End of Appendix C. Total training records: {len(train_rows)}. Completed: {train_profile['completion_count']}; "
        f"not completed: {train_profile['records'] - train_profile['completion_count']}.",
        styles["small"],
    ))

    # ------------------------------------------------------------------ Appendix D: testing dataset
    story.append(PageBreak())
    story.append(p("Appendix D. Testing dataset (500 records)", styles["h1"]))
    story.append(p(
        "All 500 testing records are listed in two linked parts, using the same Record key. The full 33-column dataset "
        "is in <font name='Courier'>docs/evaluation/connect_testing_dataset.csv</font>. This appendix contains features "
        "and actual outcomes only. Predicted outcomes and probabilities are in Appendix B and in "
        "<font name='Courier'>connect_test_results.csv</font>.",
        styles["small"],
    ))
    story.append(Spacer(1, 2))
    story.append(KeepTogether([
        p("D.1 Learner and profile fields", styles["h2"]),
        paragraph_table(learner_header, learner_rows_for(test_rows), learner_widths, styles, align_center_cols=(1, 8, 10, 11)),
    ]))
    story.append(Spacer(1, 6))
    story.append(p("D.2 Course, availability and engagement fields", styles["h2"]))
    story.append(paragraph_table(course_header, course_rows_for(test_rows), course_widths, styles, align_center_cols=(6, 7, 9, 10, 11, 12)))
    story.append(Spacer(1, 4))
    story.append(p(
        f"End of Appendix D and end of report. Total testing records: {len(test_rows)}. Completed: "
        f"{test_profile['completion_count']}; not completed: {test_profile['records'] - test_profile['completion_count']}.",
        styles["small"],
    ))

    doc = ReportDocTemplate(
        str(report_path),
        summary,
        title="CONNECT Course Completion Prediction — Evaluation Report",
        author="CONNECT project",
        subject="Training and evaluation report with 500 test results, training dataset and testing dataset",
        creator="scripts/evaluation/run_evaluation.py",
    )
    doc.build(story, canvasmaker=NumberedCanvas)
    return report_path
