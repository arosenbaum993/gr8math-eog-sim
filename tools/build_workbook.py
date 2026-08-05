"""Builds the Grade 8 EOG class planning workbook.

Column layout mirrors the CSV the simulation exports, so a teacher pastes rows
straight into the Data tab and every other tab updates by formula.
"""
import os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import ColorScaleRule, CellIsRule
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "Grade8-EOG-Class-Planning-Workbook.xlsx")
MAXR = 41                      # data rows 2..41  → 40 students

NAVY, TEAL, GOLD, RED = "1A3A5C", "0F6E56", "B07000", "8B1A1A"
PALE, SKY, BORDER     = "F4F6F9", "E8F4F0", "DDE3ED"

H  = Font(bold=True, color="FFFFFF", size=10, name="Calibri")
HB = PatternFill("solid", fgColor=NAVY)
SUB = Font(bold=True, color=NAVY, size=11)
NOTE = Font(size=9, color="5A6A7A", italic=True)
BODY = Font(size=10)
thin = Side(style="thin", color=BORDER)
BOX  = Border(left=thin, right=thin, top=thin, bottom=thin)

STANDARDS = [
    ("8.NR.1",  "Numerical Reasoning",              5, "Irrational numbers & rational approximations"),
    ("8.NR.2",  "Numerical Reasoning",              5, "Radicals, integer exponents, scientific notation"),
    ("8.PAR.3", "Patterning & Algebraic Reasoning", 1, "Expressions, linear equations & inequalities in one variable"),
    ("8.PAR.4", "Patterning & Algebraic Reasoning", 2, "Proportional vs non-proportional; graphical models"),
    ("8.FGR.5", "Functional & Graphical Reasoning", 2, "Properties of functions; compare & model"),
    ("8.FGR.6", "Functional & Graphical Reasoning", 3, "Bivariate data & lines of best fit"),
    ("8.FGR.7", "Functional & Graphical Reasoning", 4, "Systems of linear equations"),
    ("8.GSR.8", "Geometric & Spatial Reasoning",    6, "Pythagorean Theorem & volume"),
]
# Data-tab column letters for each standard's percent column (O..V)
STD_PCT_COL = {code: get_column_letter(15 + i) for i, (code, *_ ) in enumerate(STANDARDS)}

UNITS = [
    (1, "Investigating Linear Expressions, Equations, and Inequalities in One Variable", "4–5 weeks", 1, ["8.PAR.3"]),
    (2, "Modeling Linear Relationships & Functions",                                     "5–6 weeks", 1, ["8.PAR.4", "8.FGR.5"]),
    (3, "Investigating Data & Statistical Reasoning",                                    "3–4 weeks", 1, ["8.FGR.6"]),
    (4, "Real-Life Phenomena Explored Through Systems of Linear Equations",              "5–6 weeks", 2, ["8.FGR.7"]),
    (5, "Exploring Irrational Numbers, Integer Exponents, and Scientific Notation",      "5–6 weeks", 2, ["8.NR.1", "8.NR.2"]),
    (6, "Exploring Geometric Relationships",                                             "3–4 weeks", 2, ["8.GSR.8"]),
]

# Item map: (Q number, objective, standard, DOK) — matches the item bank exactly
ITEMS = [
 (1,"8.PAR.3.1","8.PAR.3",1),(2,"8.PAR.3.1","8.PAR.3",2),(3,"8.PAR.3.2","8.PAR.3",2),
 (4,"8.PAR.3.6","8.PAR.3",2),(5,"8.PAR.3.3","8.PAR.3",2),(6,"8.PAR.3.4","8.PAR.3",2),
 (7,"8.PAR.3.3","8.PAR.3",3),(8,"8.PAR.3.5","8.PAR.3",3),(9,"8.PAR.3.6","8.PAR.3",3),
 (10,"8.PAR.4.1","8.PAR.4",2),(11,"8.PAR.4.2","8.PAR.4",2),(12,"8.PAR.4.1","8.PAR.4",3),
 (13,"8.FGR.5.1","8.FGR.5",1),(14,"8.FGR.5.7","8.FGR.5",2),(15,"8.FGR.5.9","8.FGR.5",2),
 (16,"8.FGR.5.4","8.FGR.5",3),(17,"8.FGR.5.2","8.FGR.5",2),(18,"8.FGR.5.3","8.FGR.5",2),
 (19,"8.FGR.5.6","8.FGR.5",2),(20,"8.FGR.5.5","8.FGR.5",2),(21,"8.FGR.5.8","8.FGR.5",3),
 (22,"8.FGR.6.2","8.FGR.6",2),(23,"8.FGR.6.3","8.FGR.6",2),(24,"8.FGR.6.1","8.FGR.6",2),
 (25,"8.FGR.6.1","8.FGR.6",3),(26,"8.FGR.6.4","8.FGR.6",3),
 (27,"8.FGR.7.2","8.FGR.7",2),(28,"8.FGR.7.4","8.FGR.7",2),(29,"8.FGR.7.3","8.FGR.7",2),
 (30,"8.FGR.7.4","8.FGR.7",3),(31,"8.FGR.7.5","8.FGR.7",2),(32,"8.FGR.7.1","8.FGR.7",3),
 (33,"8.NR.1.1","8.NR.1",1),(34,"8.NR.1.1","8.NR.1",2),(35,"8.NR.1.2","8.NR.1",1),
 (36,"8.NR.1.2","8.NR.1",3),
 (37,"8.NR.2.1","8.NR.2",1),(38,"8.NR.2.1","8.NR.2",2),(39,"8.NR.2.2","8.NR.2",1),
 (40,"8.NR.2.2","8.NR.2",2),(41,"8.NR.2.3","8.NR.2",2),(42,"8.NR.2.4","8.NR.2",3),
 (43,"8.GSR.8.2","8.GSR.8",1),(44,"8.GSR.8.3","8.GSR.8",2),(45,"8.GSR.8.1","8.GSR.8",2),
 (46,"8.GSR.8.1","8.GSR.8",2),(47,"8.GSR.8.4","8.GSR.8",1),(48,"8.GSR.8.4","8.GSR.8",2),
 (49,"8.GSR.8.2","8.GSR.8",3),(50,"8.GSR.8.4","8.GSR.8",3),
]

CSV_HEADERS = (
    ["Timestamp","Student","Period","Mode","MinutesUsed","RawScore","TotalItems",
     "Percent","ProvisionalLevel","Blank"]
    + [f"{d}_pct" for d in ["FGR","PAR","NR","GSR"]]
    + [f"{c}_pct" for c,*_ in STANDARDS]
    + [f"{c}_raw" for c,*_ in STANDARDS]
    + ["DOK1_pct","DOK2_pct","DOK3_pct","VocabFlagCount","VocabTerms"]
    + [f"Q{n}_{obj}" for n,obj,_,_ in ITEMS]
)

wb = Workbook()

def header_row(ws, row, values, widths=None):
    for i, v in enumerate(values, start=1):
        c = ws.cell(row=row, column=i, value=v)
        c.font, c.fill, c.border = H, HB, BOX
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    if widths:
        for i, w in enumerate(widths, start=1):
            ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = ws.cell(row=row+1, column=1)

def title(ws, text, sub=None):
    ws["A1"] = text
    ws["A1"].font = Font(bold=True, size=15, color=NAVY)
    if sub:
        ws["A2"] = sub
        ws["A2"].font = NOTE

# ══════════════════════════════════════════════════════════════════ 1. HOW TO USE
ws = wb.active
ws.title = "How to Use"
ws.sheet_view.showGridLines = False
ws.column_dimensions["A"].width = 4
ws.column_dimensions["B"].width = 112

rows = [
    ("h1", "Grade 8 Mathematics — EOG Practice Simulation"),
    ("h2", "Class Planning & Intervention Workbook"),
    ("", ""),
    ("p",  "This workbook turns individual simulation results into a class picture you can plan from. "
           "Everything except the Data tab is formula-driven — paste and the rest updates."),
    ("", ""),
    ("h3", "Step 1 — Collect results"),
    ("p",  "Each student clicks “Download row for class workbook (.csv)” on their results screen, or you "
           "export from the Google Sheet the simulation posts to. Every file has the same 85 columns."),
    ("", ""),
    ("h3", "Step 2 — Paste into the Data tab"),
    ("p",  "Open the Data tab. Paste each student's data row starting at row 2, one student per row. "
           "Do not change the header row and do not reorder the columns. Room for 40 students; to add "
           "more, select row 41, insert rows, and copy the formulas down on the other tabs."),
    ("", ""),
    ("h3", "Step 3 — Use the tabs"),
    ("b",  "Class Heat Map — every student against every standard, colour-coded. Scan a column to find "
           "a standard the whole class struggled with; scan a row to find a student who struggled broadly."),
    ("b",  "Intervention Groups — how many students fall in each support tier for each standard, plus a "
           "sortable student-by-standard list. This is your grouping sheet."),
    ("b",  "Unit Planning — class mastery by Curriculum Map unit, with a suggested instructional move. "
           "This is the long-range planning view."),
    ("b",  "Item Analysis — percent of the class correct on each item. An item almost everyone missed is "
           "either a genuine instructional gap or a problem with the item — check the item before reteaching."),
    ("", ""),
    ("h3", "Support tiers"),
    ("b",  "Secure (80–100%) — maintain with spiral warm-ups; do not spend core instructional time here."),
    ("b",  "Approaching secure (65–79%) — monitor inside core instruction; targeted review, no reteach block."),
    ("b",  "Targeted support (40–64%) — small-group reteach."),
    ("b",  "Intensive support (0–39%) — priority; rebuild during the intervention block."),
    ("", ""),
    ("h3", "Two cautions before you group students"),
    ("b",  "This practice form is NOT equated to an operational Georgia Milestones EOG. Percent correct is "
           "not a scale score, and the achievement level it reports is a locally-set working estimate. Use it "
           "for grouping and planning, never for placement or for predicting an official achievement level."),
    ("b",  "8.PAR.4 (3 items) and 8.NR.1 (4 items) are short subscores. A 3-item subscore has a wide margin "
           "of error — 1 of 3 and 3 of 3 are not reliably different. Treat those two columns as a screening "
           "signal to confirm against classwork, not as a standalone basis for placing a student."),
    ("", ""),
    ("h3", "Sources of truth"),
    ("b",  "Achievement Level Descriptors, Grade 8 Mathematics — GaDOE, July 2024"),
    ("b",  "Georgia's K-12 Mathematics Standards Curriculum Map, Grade 8 — GaDOE, April 2022"),
]
r = 1
for kind, text in rows:
    c = ws.cell(row=r, column=2, value=text)
    if kind == "h1": c.font = Font(bold=True, size=16, color=NAVY)
    elif kind == "h2": c.font = Font(bold=True, size=12, color=TEAL)
    elif kind == "h3": c.font = Font(bold=True, size=11, color=NAVY)
    elif kind == "b":
        c.value = "•  " + text
        c.font = Font(size=10)
        c.alignment = Alignment(wrap_text=True, vertical="top")
        ws.row_dimensions[r].height = 30 if len(text) > 110 else 15
    else:
        c.font = Font(size=10)
        c.alignment = Alignment(wrap_text=True, vertical="top")
        if text: ws.row_dimensions[r].height = 30 if len(text) > 110 else 15
    r += 1

# ══════════════════════════════════════════════════════════════════ 2. DATA
ws = wb.create_sheet("Data")
title(ws, "Data", "Paste one CSV row per student, starting in row 2. Do not reorder columns.")
header_row(ws, 4, CSV_HEADERS)
for i in range(len(CSV_HEADERS)):
    L = get_column_letter(i+1)
    ws.column_dimensions[L].width = 22 if i in (0,1,8,34) else 11
# real data begins on row 5 (header on 4) — shift MAXR accordingly
DATA_FIRST, DATA_LAST = 5, 44
ws.freeze_panes = "C5"

# ══════════════════════════════════════════════════════════════════ 3. HEAT MAP
ws = wb.create_sheet("Class Heat Map")
ws.sheet_view.showGridLines = False
title(ws, "Class Heat Map — percent correct by standard",
      "Green = secure · Amber = targeted · Red = intensive. Blank rows are students not yet entered.")
hdr = ["Student","Period","Overall %","Level"] + [c for c,*_ in STANDARDS] + ["DOK 1","DOK 2","DOK 3","Vocab flags"]
header_row(ws, 4, hdr, [22,8,10,20] + [10]*len(STANDARDS) + [9,9,9,11])
for i, code in enumerate([c for c,*_ in STANDARDS]):
    ws.cell(row=3, column=5+i, value=f"Unit {dict((c,u) for c,_,u,_ in STANDARDS)[code]}").font = NOTE
    ws.cell(row=3, column=5+i).alignment = Alignment(horizontal="center")

for r in range(5, 45):
    d = r  # Data rows align 1:1
    ws.cell(row=r, column=1, value=f'=IF(Data!B{d}="","",Data!B{d})')
    ws.cell(row=r, column=2, value=f'=IF(Data!B{d}="","",Data!C{d})')
    ws.cell(row=r, column=3, value=f'=IF(Data!B{d}="","",Data!H{d})')
    ws.cell(row=r, column=4, value=f'=IF(Data!B{d}="","",Data!I{d})')
    for i, (code, *_ ) in enumerate(STANDARDS):
        col = STD_PCT_COL[code]
        ws.cell(row=r, column=5+i, value=f'=IF(Data!B{d}="","",Data!{col}{d})')
    for i, col in enumerate(["AE","AF","AG"]):
        ws.cell(row=r, column=5+len(STANDARDS)+i, value=f'=IF(Data!B{d}="","",Data!{col}{d})')
    ws.cell(row=r, column=5+len(STANDARDS)+3, value=f'=IF(Data!B{d}="","",Data!AH{d})')
    for c in range(1, 5+len(STANDARDS)+4):
        ws.cell(row=r, column=c).border = BOX
        ws.cell(row=r, column=c).font = BODY
        ws.cell(row=r, column=c).alignment = Alignment(horizontal="center" if c != 1 else "left")

first_std = get_column_letter(5)
last_std  = get_column_letter(4 + len(STANDARDS))
heat_range = f"C5:{get_column_letter(4+len(STANDARDS)+3)}44"
ws.conditional_formatting.add(heat_range, ColorScaleRule(
    start_type="num", start_value=0,  start_color="F8C9C9",
    mid_type="num",   mid_value=65,   mid_color="FDECC8",
    end_type="num",   end_value=100,  end_color="C6E8DC"))

# class average row
ws.cell(row=46, column=1, value="CLASS AVERAGE").font = SUB
for i, (code, *_ ) in enumerate(STANDARDS):
    L = get_column_letter(5+i)
    ws.cell(row=46, column=5+i, value=f"=IFERROR(ROUND(AVERAGE({L}5:{L}44),0),\"\")").font = SUB
ws.cell(row=46, column=3, value="=IFERROR(ROUND(AVERAGE(C5:C44),0),\"\")").font = SUB
for i, L in enumerate(["Q","R","S"]):
    col = 5+len(STANDARDS)+i
    LL = get_column_letter(col)
    ws.cell(row=46, column=col, value=f"=IFERROR(ROUND(AVERAGE({LL}5:{LL}44),0),\"\")").font = SUB
ws.cell(row=47, column=1,
        value="Students entered:").font = NOTE
ws.cell(row=47, column=3, value="=COUNTA(A5:A44)").font = NOTE

# ══════════════════════════════════════════════════════════════════ 4. INTERVENTION GROUPS
ws = wb.create_sheet("Intervention Groups")
ws.sheet_view.showGridLines = False
title(ws, "Intervention Groups",
      "Top block: how many students land in each tier for each standard — this is your grouping decision. "
      "Bottom block: the student-by-standard detail. Turn on filters to pull one group at a time.")

header_row(ws, 4,
    ["Standard","Domain","Unit","Items on form","Intensive (0–39%)","Targeted (40–64%)",
     "Approaching (65–79%)","Secure (80–100%)","Class avg %","Priority"],
    [12,30,7,13,15,15,17,16,12,26])

ITEM_COUNTS = {"8.NR.1":4,"8.NR.2":6,"8.PAR.3":9,"8.PAR.4":3,"8.FGR.5":9,"8.FGR.6":5,"8.FGR.7":6,"8.GSR.8":8}
for i, (code, domain, unit, desc) in enumerate(STANDARDS):
    r = 5 + i
    col = STD_PCT_COL[code]
    rng = f"Data!{col}${DATA_FIRST}:{col}${DATA_LAST}"
    ws.cell(row=r, column=1, value=code).font = Font(bold=True, size=10)
    ws.cell(row=r, column=2, value=domain)
    ws.cell(row=r, column=3, value=unit)
    ws.cell(row=r, column=4, value=ITEM_COUNTS[code])
    ws.cell(row=r, column=5, value=f'=COUNTIFS({rng},"<40",{rng},"<>")')
    ws.cell(row=r, column=6, value=f'=COUNTIFS({rng},">=40",{rng},"<65")')
    ws.cell(row=r, column=7, value=f'=COUNTIFS({rng},">=65",{rng},"<80")')
    ws.cell(row=r, column=8, value=f'=COUNTIFS({rng},">=80")')
    ws.cell(row=r, column=9, value=f'=IFERROR(ROUND(AVERAGE({rng}),0),"")')
    ws.cell(row=r, column=10, value=(
        f'=IF(I{r}="","",IF(I{r}<50,"1 — whole-class reteach",'
        f'IF(I{r}<65,"2 — small-group reteach",'
        f'IF(I{r}<80,"3 — targeted review","4 — spiral maintenance"))))'))
    if ITEM_COUNTS[code] < 6:
        ws.cell(row=r, column=4).comment = None
        ws.cell(row=r, column=4).font = Font(size=10, color=GOLD, bold=True)
    for c in range(1, 11):
        ws.cell(row=r, column=c).border = BOX
        if c > 2: ws.cell(row=r, column=c).alignment = Alignment(horizontal="center")

n = len(STANDARDS)
ws.cell(row=5+n+1, column=1,
        value="Bold amber item counts are short subscores (fewer than 6 items) — confirm against classwork "
              "before grouping a student on them.").font = NOTE

detail_start = 5 + n + 4
ws.cell(row=detail_start-1, column=1, value="Student detail — filter or sort this block").font = SUB
header_row(ws, detail_start,
    ["Student","Period","Standard","Unit","%","Tier","Suggested move"],
    [22,8,12,7,9,22,44])

r = detail_start + 1
for si in range(DATA_FIRST, DATA_LAST + 1):
    for (code, domain, unit, desc) in STANDARDS:
        col = STD_PCT_COL[code]
        ws.cell(row=r, column=1, value=f'=IF(Data!$B{si}="","",Data!$B{si})')
        ws.cell(row=r, column=2, value=f'=IF(Data!$B{si}="","",Data!$C{si})')
        ws.cell(row=r, column=3, value=f'=IF(Data!$B{si}="","","{code}")')
        ws.cell(row=r, column=4, value=f'=IF(Data!$B{si}="","",{unit})')
        ws.cell(row=r, column=5, value=f'=IF(Data!$B{si}="","",Data!{col}{si})')
        ws.cell(row=r, column=6, value=(
            f'=IF(E{r}="","",IF(E{r}<40,"Tier 3 — Intensive",'
            f'IF(E{r}<65,"Tier 2 — Targeted",'
            f'IF(E{r}<80,"Tier 1 — Monitor","Secure"))))'))
        ws.cell(row=r, column=7, value=(
            f'=IF(E{r}="","",IF(E{r}<40,"Priority: rebuild in the intervention block (Unit "&D{r}&").",'
            f'IF(E{r}<65,"Small-group reteach from Unit "&D{r}&" materials.",'
            f'IF(E{r}<80,"Targeted review; no reteach block needed.","Maintain with spiral warm-ups."))))'))
        for c in range(1, 8):
            ws.cell(row=r, column=c).font = BODY
            ws.cell(row=r, column=c).border = BOX
        r += 1
ws.auto_filter.ref = f"A{detail_start}:G{r-1}"
ws.conditional_formatting.add(f"E{detail_start+1}:E{r-1}",
    CellIsRule(operator="lessThan", formula=["40"], fill=PatternFill("solid", fgColor="F8C9C9")))
ws.conditional_formatting.add(f"E{detail_start+1}:E{r-1}",
    CellIsRule(operator="between", formula=["40","64.999"], fill=PatternFill("solid", fgColor="FDECC8")))
ws.conditional_formatting.add(f"E{detail_start+1}:E{r-1}",
    CellIsRule(operator="greaterThanOrEqual", formula=["80"], fill=PatternFill("solid", fgColor="C6E8DC")))
ws.freeze_panes = f"A{detail_start+1}"

# ══════════════════════════════════════════════════════════════════ 5. UNIT PLANNING
ws = wb.create_sheet("Unit Planning")
ws.sheet_view.showGridLines = False
title(ws, "Long-range planning by Curriculum Map unit",
      "Class mastery against the Grade 8 Curriculum Map sequence. Use this to decide where reteaching "
      "fits in the calendar rather than what to reteach.")
header_row(ws, 4,
    ["Unit","Unit name","Semester","Suggested pacing","Standards","Class avg %","Suggested instructional move"],
    [7,52,10,17,20,12,58])

for i, (num, name, weeks, sem, codes) in enumerate(UNITS):
    r = 5 + i
    avg_parts = ",".join(f"Data!{STD_PCT_COL[c]}${DATA_FIRST}:{STD_PCT_COL[c]}${DATA_LAST}" for c in codes)
    ws.cell(row=r, column=1, value=num).font = Font(bold=True, size=10)
    ws.cell(row=r, column=2, value=name)
    ws.cell(row=r, column=3, value=sem)
    ws.cell(row=r, column=4, value=weeks)
    ws.cell(row=r, column=5, value=", ".join(codes))
    ws.cell(row=r, column=6, value=f'=IFERROR(ROUND(AVERAGE({avg_parts}),0),"")')
    # Semester matters: a Semester-1 unit that is still weak in Semester 2 needs
    # distributed spiral review, not a full reteach block.
    mid  = ('IF(C{r}=1,"Distributed spiral review — 10 min, 2–3 times per week.",'
            '"Small-group reteach within the current unit.")').format(r=r)
    low  = ('IF(C{r}=1,"Priority: rebuild in the intervention block; this unit underpins later units.",'
            '"Priority: reteach before the Unit 7 capstone.")').format(r=r)
    ws.cell(row=r, column=7, value=(
        '=IF(F{r}="","",'
        'IF(F{r}>=80,"Maintain with spiral warm-ups.",'
        'IF(F{r}>=65,"Targeted review; no reteach block needed.",'
        'IF(F{r}>=40,{mid},{low}))))').format(r=r, mid=mid, low=low))
    for c in range(1, 8):
        ws.cell(row=r, column=c).border = BOX
        ws.cell(row=r, column=c).font = BODY
        ws.cell(row=r, column=c).alignment = Alignment(
            wrap_text=(c in (2,7)), vertical="center",
            horizontal="center" if c in (1,3,6) else "left")
    ws.row_dimensions[r].height = 30
ws.conditional_formatting.add(f"F5:F{4+len(UNITS)}", ColorScaleRule(
    start_type="num", start_value=0,  start_color="F8C9C9",
    mid_type="num",   mid_value=65,   mid_color="FDECC8",
    end_type="num",   end_value=100,  end_color="C6E8DC"))

ws.cell(row=4+len(UNITS)+2, column=1,
        value="Unit 7 (Culminating Capstone, 2–3 weeks) applies all course standards. Schedule it only after "
              "the units above are at least at 'targeted review'; a capstone built on unsecured standards "
              "measures the gap rather than closing it.").font = NOTE

# ══════════════════════════════════════════════════════════════════ 6. ITEM ANALYSIS
ws = wb.create_sheet("Item Analysis")
ws.sheet_view.showGridLines = False
title(ws, "Item analysis — percent of the class correct",
      "An item nearly everyone missed is either a real instructional gap or a flawed item. "
      "Read the item before you plan a reteach around it.")
header_row(ws, 4,
    ["Q","Objective","Standard","Unit","DOK","Students answering","Class % correct","Read"],
    [6,14,12,7,7,19,15,46])

for i, (qn, obj, std, dok) in enumerate(ITEMS):
    r = 5 + i
    col = get_column_letter(36 + i)              # Q1 begins at column AJ (36)
    rng = f"Data!{col}${DATA_FIRST}:{col}${DATA_LAST}"
    unit = dict((c,u) for c,_,u,_ in STANDARDS)[std]
    ws.cell(row=r, column=1, value=qn)
    ws.cell(row=r, column=2, value=obj)
    ws.cell(row=r, column=3, value=std)
    ws.cell(row=r, column=4, value=unit)
    ws.cell(row=r, column=5, value=dok)
    ws.cell(row=r, column=6, value=f'=COUNT({rng})')
    ws.cell(row=r, column=7, value=f'=IFERROR(ROUND(AVERAGE({rng})*100,0),"")')
    ws.cell(row=r, column=8, value=(
        f'=IF(G{r}="","",'
        f'IF(G{r}<30,"Very low — check the item, then reteach the objective.",'
        f'IF(G{r}<55,"Low — plan explicit reteaching of this objective.",'
        f'IF(G{r}<80,"Mixed — address in small groups.","Secure across the class."))))'))
    for c in range(1, 9):
        ws.cell(row=r, column=c).border = BOX
        ws.cell(row=r, column=c).font = BODY
        ws.cell(row=r, column=c).alignment = Alignment(horizontal="center" if c != 8 else "left")
ws.conditional_formatting.add(f"G5:G{4+len(ITEMS)}", ColorScaleRule(
    start_type="num", start_value=0,  start_color="F8C9C9",
    mid_type="num",   mid_value=60,   mid_color="FDECC8",
    end_type="num",   end_value=100,  end_color="C6E8DC"))
ws.auto_filter.ref = f"A4:H{4+len(ITEMS)}"

wb.save(OUT)
print(f"Wrote {OUT}")
print(f"  tabs: {', '.join(wb.sheetnames)}")
print(f"  CSV columns expected in Data tab: {len(CSV_HEADERS)}")
