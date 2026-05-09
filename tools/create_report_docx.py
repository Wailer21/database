from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor


OUT = "FraudGuard_Report.docx"


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_cell_border(cell, color="9CA3AF", size="8"):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_borders = tc_pr.first_child_found_in("w:tcBorders")
    if tc_borders is None:
        tc_borders = OxmlElement("w:tcBorders")
        tc_pr.append(tc_borders)
    for edge in ("top", "left", "bottom", "right"):
        tag = OxmlElement(f"w:{edge}")
        tag.set(qn("w:val"), "single")
        tag.set(qn("w:sz"), size)
        tag.set(qn("w:space"), "0")
        tag.set(qn("w:color"), color)
        tc_borders.append(tag)


def set_table_borders(table, color="D1D5DB"):
    for row in table.rows:
        for cell in row.cells:
            set_cell_border(cell, color=color, size="6")


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def style_run(run, bold=False, size=None, color=None):
    run.bold = bold
    run.font.name = "Arial"
    run.font.size = Pt(12)
    if color:
        run.font.color.rgb = RGBColor(*color)


def add_heading(doc, text, level=1):
    p = doc.add_heading(text, level=level)
    for run in p.runs:
        run.font.color.rgb = RGBColor(31, 41, 55)
    return p


def add_body_para(doc, text):
    p = doc.add_paragraph(text)
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.line_spacing = 1.15
    return p


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.add_run(item)
        p.paragraph_format.space_after = Pt(4)


def add_screenshot_slot(doc, title, caption):
    table = doc.add_table(rows=1, cols=1)
    table.autofit = True
    cell = table.cell(0, 0)
    set_cell_shading(cell, "F9FAFB")
    set_cell_border(cell, "9CA3AF", "12")
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(f"SCREENSHOT SLOT: {title}")
    style_run(r, bold=True, size=12, color=(75, 85, 99))
    p2 = cell.add_paragraph(caption)
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p2.paragraph_format.space_before = Pt(8)
    for run in p2.runs:
        run.font.name = "Arial"
        run.font.size = Pt(12)
        run.font.color.rgb = RGBColor(107, 114, 128)
    for _ in range(6):
        spacer = cell.add_paragraph("")
        spacer.paragraph_format.space_after = Pt(10)
    cap = doc.add_paragraph(f"Figure placeholder: {caption}")
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.paragraph_format.space_after = Pt(12)
    for run in cap.runs:
        run.italic = True
        run.font.name = "Arial"
        run.font.size = Pt(12)
        run.font.color.rgb = RGBColor(75, 85, 99)


def add_table(doc, headers, rows, widths=None):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    set_table_borders(table)
    header = table.rows[0]
    set_repeat_table_header(header)
    for i, h in enumerate(headers):
        cell = header.cells[i]
        set_cell_shading(cell, "E5E7EB")
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run(h)
        style_run(run, bold=True, color=(17, 24, 39))
        if widths:
            cell.width = widths[i]
    for row_data in rows:
        row = table.add_row()
        for i, value in enumerate(row_data):
            cell = row.cells[i]
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(2)
            run = p.add_run(str(value))
            run.font.name = "Arial"
            run.font.size = Pt(12)
            if i == 0:
                run.bold = True
            if widths:
                cell.width = widths[i]
    doc.add_paragraph("")
    return table


doc = Document()
section = doc.sections[0]
section.top_margin = Cm(2.0)
section.bottom_margin = Cm(2.0)
section.left_margin = Cm(2.2)
section.right_margin = Cm(2.2)

styles = doc.styles
styles["Normal"].font.name = "Arial"
styles["Normal"].font.size = Pt(12)
styles["Title"].font.name = "Arial"
styles["Title"].font.size = Pt(12)
styles["Title"].font.bold = True
for style_name in ["Heading 1", "Heading 2", "Heading 3", "List Bullet"]:
    if style_name in styles:
        styles[style_name].font.name = "Arial"
        styles[style_name].font.size = Pt(12)

title = doc.add_paragraph()
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = title.add_run("FraudGuard: Fraud Detection and Risk Monitoring System")
style_run(r, bold=True, color=(17, 24, 39))

subtitle = doc.add_paragraph()
subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = subtitle.add_run("Neo4j Graph Database Project for Datamak Technologies")
style_run(r, color=(75, 85, 99))

meta = doc.add_table(rows=4, cols=2)
meta.style = "Table Grid"
set_table_borders(meta)
for row in meta.rows:
    for cell in row.cells:
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
labels = ["Course/Module", "Group Members", "Submission Date", "Database Platform"]
values = ["NoSQL Database Design", "[Insert group member names]", "[Insert date]", "Neo4j Aura / Neo4j Graph Database"]
for i, label in enumerate(labels):
    meta.cell(i, 0).text = label
    meta.cell(i, 1).text = values[i]
    set_cell_shading(meta.cell(i, 0), "F3F4F6")
    for run in meta.cell(i, 0).paragraphs[0].runs:
        run.bold = True

doc.add_paragraph("")
summary = doc.add_paragraph()
summary.alignment = WD_ALIGN_PARAGRAPH.CENTER
summary.add_run("Prepared as an implementation report draft. Screenshot placeholders are included for final evidence capture.").italic = True

doc.add_page_break()

add_heading(doc, "Abstract", 1)
add_body_para(
    doc,
    "This report presents the design and implementation of FraudGuard, a Fraud Detection and Risk Monitoring System developed for Datamak Technologies using the Neo4j graph database. The system models customers, accounts, transactions, devices, locations, and fraud alerts as a property graph to support relationship traversal and pattern-based fraud detection. The implementation demonstrates how Cypher queries can identify multiple linked accounts, shared devices, high-frequency transfers, connections to flagged entities, unusual transaction amounts, and rapid transaction velocity. The functional prototype provides dashboard statistics, transaction review, fraud alerts, network visualization, and risk analysis outputs. The project shows how graph databases can improve fraud investigation by making hidden entity relationships visible and queryable."
)

add_heading(doc, "Introduction", 1)
add_body_para(
    doc,
    "Financial fraud has become increasingly difficult to detect using only isolated tabular records because suspicious behaviour often emerges from relationships between entities rather than from one transaction alone. Recent literature highlights the value of graph-based methods and graph neural approaches for representing account networks, transaction flows, shared devices, and high-risk relationships [1]-[7]. Datamak Technologies therefore requires a system that can model financial activity as a graph and use Cypher pattern matching to detect risk indicators."
)
add_body_para(
    doc,
    "The objective of this project is to provide a realistic NoSQL database design and application implementation experience. The solution covers conceptual graph design, logical schema mapping, Neo4j implementation, query-based analysis, and operation through a web application. The report excludes the final academic discussion chapter expansion until screenshots and final group details are inserted."
)

add_heading(doc, "Body", 1)
add_heading(doc, "System Overview", 2)
add_body_para(
    doc,
    "FraudGuard is implemented as a Next.js application connected to Neo4j Aura. The application reads graph data through API routes and displays risk indicators in a monitoring dashboard. The system separates schema setup, sample data import, fraud-analysis queries, and user-facing visualisation. This makes it suitable for demonstrating both database design and application functionality."
)

add_screenshot_slot(
    doc,
    "Application dashboard",
    "Dashboard showing total customers, accounts, transactions, flagged transactions, high-risk customers, and flagged amount."
)

add_heading(doc, "Conceptual Graph Design", 2)
add_body_para(
    doc,
    "The graph schema uses labelled nodes for the main fraud investigation entities and typed relationships for ownership, device usage, transaction flow, and location context. This design allows investigators to traverse from a customer to accounts, from accounts to transactions, from transactions to receiving accounts, and from customers to shared devices."
)
add_table(
    doc,
    ["Node Label", "Purpose", "Key Properties"],
    [
        ["Customer", "Represents an individual banking customer.", "customerId, name, email, phone, riskScore, isFlagged"],
        ["Account", "Represents a financial account owned by one or more customers.", "accountId, accountNumber, accountType, balance, currency, riskLevel"],
        ["Transaction", "Represents transfer, payment, withdrawal, deposit, or refund activity.", "transactionId, amount, timestamp, status, riskScore, isFlagged"],
        ["Device", "Represents a login or transaction device.", "deviceId, fingerprint, ipAddress, userAgent, isTrusted"],
        ["Location", "Represents geographic or IP-based transaction context.", "locationId, country, city, ipRange, riskLevel"],
        ["FraudAlert", "Represents an investigation alert generated from risk rules.", "alertId, severity, type, entities, status"],
    ],
    widths=[Cm(3.0), Cm(5.0), Cm(8.0)],
)
add_table(
    doc,
    ["Relationship", "Direction", "Fraud Relevance"],
    [
        ["OWNS", "Customer -> Account", "Finds multiple linked accounts and shared account patterns."],
        ["USES_DEVICE", "Customer -> Device", "Finds customers using the same device or risky device fingerprint."],
        ["MAKES_TRANSACTION", "Account -> Transaction", "Supports account transaction history and velocity checks."],
        ["TRANSFER_TO", "Transaction -> Account", "Shows money movement and recipient risk."],
        ["OCCURRED_AT", "Transaction -> Location", "Supports location and IP-risk investigation."],
    ],
    widths=[Cm(3.3), Cm(4.2), Cm(8.5)],
)

add_screenshot_slot(
    doc,
    "Neo4j graph schema/network",
    "Aura Browser graph view showing connected Customers, Accounts, Transactions, Devices, and Locations."
)

add_heading(doc, "Logical Design and Constraints", 2)
add_body_para(
    doc,
    "The logical design is implemented with unique constraints on entity identifiers and indexes on common monitoring fields. Constraints reduce duplicate imports, while indexes support fast lookups for flagged transactions, timestamps, alert status, and risk scores."
)
add_bullets(
    doc,
    [
        "Unique constraints: Customer.customerId, Account.accountId, Transaction.transactionId, Device.deviceId, Location.locationId, FraudAlert.alertId.",
        "Indexes: Customer.riskScore, Account.riskScore, Transaction.isFlagged, Transaction.timestamp, FraudAlert.status, FraudAlert.timestamp.",
        "Parameterized Cypher is used in the application to avoid unsafe query construction and to support reusable thresholds.",
    ],
)

add_heading(doc, "Sample Dataset", 2)
add_body_para(
    doc,
    "The sample dataset uses Lesotho-context customer names, Lesotho loti (LSL) currency, local locations such as Maseru, Mafeteng, and Leribe, and deliberately constructed fraud scenarios. The dataset includes legitimate transactions as well as risky patterns so that each detection query can return meaningful results."
)
add_table(
    doc,
    ["Dataset Element", "Count/Content"],
    [
        ["Customers", "8 customers with Lesotho-context names and risk scores."],
        ["Accounts", "11 accounts including checking, savings, credit, and investment accounts."],
        ["Transactions", "16 transactions covering normal transfers, velocity abuse, unusual amount, and flagged destination cases."],
        ["Devices", "4 devices including one shared high-risk device."],
        ["Locations", "4 locations including Lesotho cities and a high-risk cross-border location."],
        ["Alerts", "4 fraud alerts linked to velocity abuse, shared device, unusual amount, and flagged connection scenarios."],
    ],
    widths=[Cm(5.0), Cm(10.5)],
)

add_heading(doc, "Implemented Fraud Detection Queries", 2)
add_body_para(
    doc,
    "The implemented Cypher queries analyse graph patterns rather than only individual rows. This supports the project requirement for relationship traversal and pattern matching. The main analysis rules are summarised below."
)
add_table(
    doc,
    ["Detection Rule", "Purpose and Pattern"],
    [
        ["Multiple linked accounts", "Uses Customer -> OWNS -> Account paths to find customers with three or more accounts or shared account ownership."],
        ["Shared devices", "Uses Customer -> USES_DEVICE -> Device <- USES_DEVICE <- Customer paths to identify possible identity fraud or account takeover."],
        ["High-frequency transfers", "Uses Account -> MAKES_TRANSACTION -> Transaction -> TRANSFER_TO -> Account paths within a 24-hour window to flag high transfer counts."],
        ["Flagged connections", "Traverses one to three hops from a customer to flagged customers, accounts, devices, or transactions."],
        ["Unusual amounts", "Compares each account's transaction amounts with its average and standard deviation to identify abnormal values."],
        ["Velocity abuse", "Orders account transactions by timestamp and checks short windows for rapid repeated transactions."],
    ],
    widths=[Cm(5.0), Cm(11.0)],
)

add_screenshot_slot(
    doc,
    "Cypher query execution",
    "Aura Browser result table for one implemented fraud detection query, such as shared devices or flagged connections."
)

add_heading(doc, "Functional Prototype", 2)
add_body_para(
    doc,
    "The functional prototype contains a dashboard, alerts panel, transaction table, risk distribution chart, network graph, and risk analysis panel. The prototype connects directly to Neo4j Aura through environment variables and retrieves live graph data through API endpoints."
)
add_bullets(
    doc,
    [
        "Dashboard cards summarise operational risk metrics.",
        "Risk distribution chart groups transactions into low, medium, high, and critical categories.",
        "Fraud alerts can be reviewed and status-updated from the interface.",
        "Network graph visualises high-risk and flagged relationships.",
        "Risk analysis tab displays all implemented detection rules.",
    ],
)

add_screenshot_slot(
    doc,
    "Risk analysis tab",
    "Risk Analysis screen showing multiple linked accounts, shared devices, high-frequency transfers, flagged connections, unusual amounts, and velocity abuse."
)

add_screenshot_slot(
    doc,
    "Fraud alerts tab",
    "Fraud Alerts screen showing alert severity, type, affected entities, timestamp, and investigation status."
)

add_heading(doc, "Operation and Maintenance", 2)
add_body_para(
    doc,
    "The system can be maintained by updating risk thresholds, adding new Cypher rules, extending node labels, or importing refreshed transaction data. The schema script is separated from the sample dataset so that constraints can be maintained independently from demonstration data. Cleanup scripts are also provided to remove test records by fixed identifiers."
)

add_heading(doc, "Conclusion", 1)
add_body_para(
    doc,
    "FraudGuard demonstrates how Neo4j can be used to design and operate a fraud detection and risk monitoring system. By modelling financial activity as a property graph, the system can identify suspicious behaviour that depends on relationships, including shared devices, linked accounts, transfer flows, and connections to flagged entities. The project meets the database design and prototype requirements by providing graph modelling documentation, schema scripts, a sample dataset, implemented Cypher queries, and a functional application. Final submission work should add actual screenshots into the placeholders and expand the report discussion after group review."
)

doc.add_page_break()
add_heading(doc, "References", 1)
refs = [
    "S. Motie and B. Raahemi, \"Financial fraud detection using graph neural networks: A systematic review,\" Expert Systems with Applications, vol. 240, Art. no. 122156, 2024, doi: 10.1016/j.eswa.2023.122156.",
    "W. Hilal, S. A. Gadsden, and J. Yawney, \"Financial fraud: A review of anomaly detection techniques and recent advances,\" Expert Systems with Applications, vol. 193, Art. no. 116429, 2022, doi: 10.1016/j.eswa.2021.116429.",
    "A. Cherif, M. Badhib, H. Ammar, S. Alshehri, A. Kalkatawi, and D. Imine, \"Credit card fraud detection in the era of disruptive technologies: A systematic review,\" Journal of King Saud University - Computer and Information Sciences, vol. 35, no. 1, pp. 145-174, 2023, doi: 10.1016/j.jksuci.2022.11.008.",
    "X. Zhu et al., \"Intelligent financial fraud detection practices in post-pandemic era,\" The Innovation, vol. 2, no. 4, Art. no. 100176, 2021, doi: 10.1016/j.xinn.2021.100176.",
    "D. Cheng, X. Wang, Y. Zhang, and L. Zhang, \"Graph neural network for fraud detection via spatial-temporal attention,\" IEEE Transactions on Knowledge and Data Engineering, vol. 34, no. 8, pp. 3800-3813, 2022, doi: 10.1109/TKDE.2020.3025588.",
    "F. Shi and C. Zhao, \"Enhancing financial fraud detection with hierarchical graph attention networks: A study on integrating local and extensive structural information,\" Finance Research Letters, vol. 58, Art. no. 104458, 2023, doi: 10.1016/j.frl.2023.104458.",
    "J. Kim, K. Kim, H. Kim, and H. Kim, \"Graph learning-based blockchain phishing account detection with a heterogeneous transaction graph,\" Sensors, vol. 23, no. 1, Art. no. 463, 2023, doi: 10.3390/s23010463.",
    "Y. Wang, H. Chen, S. Liu, X. Li, and Y. Hu, \"Feature difference-aware graph neural network for telecommunication fraud detection,\" Journal of Intelligent & Fuzzy Systems, vol. 45, no. 5, pp. 7837-7850, 2023, doi: 10.3233/JIFS-221893.",
    "C. Lou, Y. Wang, J. Li, Y. Qian, and X. Li, \"Graph neural network for fraud detection via context encoding and adaptive aggregation,\" Expert Systems with Applications, vol. 261, Art. no. 125473, 2025, doi: 10.1016/j.eswa.2024.125473.",
    "X. Ma et al., \"A comprehensive survey on graph anomaly detection with deep learning,\" IEEE Transactions on Knowledge and Data Engineering, vol. 35, no. 12, pp. 12012-12038, 2023.",
    "J. Kim, J. Lee, and U. Kang, \"A survey on graph neural networks for anomaly detection,\" IEEE Access, vol. 10, pp. 112903-112921, 2022.",
    "Y. Zhang, Y. Fan, Y. Ye, L. Zhao, and C. Shi, \"Key player identification in underground forums over attributed heterogeneous information network embedding framework,\" Information Sciences, vol. 602, pp. 1-19, 2022.",
]
for i, ref in enumerate(refs, start=1):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(0.75)
    p.paragraph_format.first_line_indent = Cm(-0.75)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(f"[{i}] {ref}")
    run.font.name = "Arial"
    run.font.size = Pt(12)

doc.add_page_break()
add_heading(doc, "Appendix A: Screenshot Checklist", 1)
add_table(
    doc,
    ["Screenshot", "Where to Capture", "Status"],
    [
        ["Dashboard", "FraudGuard home page after Aura data import", "To insert"],
        ["Neo4j graph", "Aura Browser graph visualisation", "To insert"],
        ["Cypher result", "Aura Browser result table for one fraud query", "To insert"],
        ["Risk analysis", "FraudGuard Risk Analysis tab", "To insert"],
        ["Fraud alerts", "FraudGuard Alerts tab", "To insert"],
    ],
    widths=[Cm(4.0), Cm(8.5), Cm(3.0)],
)

doc.save(OUT)
print(OUT)
