/* ===== EDIT YOUR DETAILS HERE ===== */
const CONFIG = {
  email: "nisamsha35@gmail.com",
  phone: "+971 50 569 4025",
  status: "Open to MIS Executive and finance reporting roles in the UAE",
  formEndpoint: "",          // e.g. "https://formspree.io/f/xxxxxxxx" ; empty = opens your email app
  powerBiEmbed: ""           // optional: published Power BI "Publish to web" link
};
/* ================================== */

const $ = s => document.querySelector(s);
document.querySelectorAll("[data-email]").forEach(a => { a.href = "mailto:" + CONFIG.email; a.textContent = CONFIG.email; });
document.querySelectorAll("[data-phone]").forEach(a => { a.href = "tel:" + CONFIG.phone.replace(/\s/g, ""); a.textContent = CONFIG.phone; });
$("[data-status]").textContent = CONFIG.status;
$("#yr").textContent = new Date().getFullYear();

const burger = $(".burger"), menu = $("#menu");
burger.onclick = () => burger.setAttribute("aria-expanded", menu.classList.toggle("open"));
menu.onclick = e => { if (e.target.tagName === "A") { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); } };

/* ---------- Tools ---------- */
const TOOLS = [
  ["Microsoft Excel", "Advanced", 92, "Pivot Tables, Power Query, XLOOKUP, SUMIFS, dashboards, reconciliation models"],
  ["Power Query", "Advanced", 85, "Data cleaning, transformation and automated validation checks"],
  ["Google Sheets and Apps Script", "Proficient", 80, "Automated reconciliation and recurring reports"],
  ["ERP and accounting systems", "Proficient", 82, "Tally, Zoho, WINGS, Oracle BI"],
  ["UAE VAT and e-invoicing", "Advanced", 88, "TRN and VAT code validation, Peppol PINT AE, credit notes"],
  ["Power BI and SQL", "Developing", 45, "Data modelling, DAX and querying. Update this level as you progress"]
];
$("#tools-list").innerHTML = TOOLS.map(t => `<div class="tool"><header><b>${t[0]}</b><em>${t[1]}</em></header><p>${t[3]}</p><div class="meter" role="img" aria-label="${t[1]} level"><i style="width:${t[2]}%"></i></div></div>`).join("");

/* ---------- Illustrative projects (fictional data, AED) ---------- */
const PAL = ["#3b82f6","#14b8a6","#f59e0b","#8b5cf6","#ef4444","#22c55e"];
const M = ["Jan","Feb","Mar","Apr","May","Jun"];
const P = [
 {t:"Executive Management Dashboard",o:"Give leadership one monthly view of revenue, margin, cash and headcount cost.",tools:"Excel, Power Query, PivotTables",k:[["Revenue","AED 4.8M"],["Gross margin","31.2%"],["Cash balance","AED 1.3M"]],c:{y:"bar",l:M,d:[3.9,4.1,4.3,4.4,4.6,4.8],e:[4,4,4.2,4.4,4.5,4.6]},i:"Revenue grew 23% over six months and has stayed above target since April."},
 {t:"Monthly Financial Performance Report",o:"Standard P&L, balance sheet and commentary pack for month-end review.",tools:"Excel, GL extract, Power Query",k:[["Net profit","AED 612K"],["Net margin","12.7%"],["Close time","4 days"]],c:{y:"line",l:M,d:[410,455,498,530,575,612]},i:"Net profit rose each month as payroll and rent costs stayed flat."},
 {t:"Sales Performance and Revenue Dashboard",o:"Track sales by branch and product against monthly targets.",tools:"Excel, Pivot Tables, Power BI",k:[["Target attainment","104%"],["Top branch","Dubai"],["Avg. basket","AED 186"]],c:{y:"bar",l:["Dubai","Sharjah","Abu Dhabi","Ajman","RAK"],d:[1.9,1.2,1.0,0.5,0.3],e:[1.8,1.2,1.1,0.5,0.4]},i:"Abu Dhabi is the only major branch behind target; promotion mix is the likely cause."},
 {t:"Budget vs Actual Variance Analysis",o:"Explain variances by cost centre with favourable and adverse flags.",tools:"Excel, SUMIFS, XLOOKUP",k:[["Total variance","-2.8%"],["Adverse lines","5 of 22"],["Largest","Utilities"]],c:{y:"bar",l:["Payroll","Rent","Utilities","Marketing","IT","Travel"],d:[820,300,148,95,110,42],e:[830,300,120,100,105,50]},i:"Utilities ran 23% over budget after summer cooling load; others are within 5%."},
 {t:"Expense and Cost Monitoring Report",o:"Monitor operating costs by category and flag unusual spikes.",tools:"Excel, Power Query",k:[["Opex","AED 3.1M"],["Cost / revenue","64.6%"],["Flags raised","7"]],c:{y:"donut",l:["Payroll","Rent","Utilities","Marketing","Other"],d:[48,16,9,11,16]},i:"Payroll is nearly half of operating cost; other categories are stable."},
 {t:"Accounts Receivable Ageing Analysis",o:"Show overdue balances by customer and age band to prioritise collections.",tools:"Excel, GL and AR ledger, Pivot Tables",k:[["Total AR","AED 1.9M"],["Over 90 days","8.4%"],["DSO","47 days"]],c:{y:"bar",l:["Current","1-30","31-60","61-90","90+"],d:[920,540,260,020,160]},i:"Two customers hold 70% of balances over 90 days and need escalation."},
 {t:"Accounts Payable Outstanding Report",o:"Plan supplier payments by due date to protect cash and terms.",tools:"Excel, Power Query",k:[["Total AP","AED 1.4M"],["Due in 7 days","AED 310K"],["Avg. terms","38 days"]],c:{y:"bar",l:["Overdue","0-7","8-14","15-30","30+"],d:[60,310,280,420,330]},i:"A third of payables fall due within 14 days, so the weekly payment run is timed to cash inflow."},
 {t:"Cash Flow Forecasting Dashboard",o:"Thirteen-week cash forecast from receipts, payments and payroll dates.",tools:"Excel, Power Query",k:[["Opening cash","AED 1.3M"],["Lowest point","AED 0.7M"],["Week of low","Wk 9"]],c:{y:"line",l:["W1","W3","W5","W7","W9","W11","W13"],d:[1.3,1.2,1.0,0.9,0.7,0.9,1.2]},i:"Cash dips in week 9 when VAT and payroll coincide; collections are pulled forward to cover it."},
 {t:"Inventory and Stock Movement Analysis",o:"Reconcile opening stock, receipts, sales and closing stock to spot variances.",tools:"Excel, XLOOKUP, Pivot Tables",k:[["Stock value","AED 760K"],["Variance","0.4%"],["Slow movers","12 SKUs"]],c:{y:"bar",l:["Opening","Receipts","Sales","Adjust.","Closing"],d:[700,520,-480,-4,736]},i:"Variance is within tolerance; twelve slow-moving items are flagged for review."},
 {t:"Employee Productivity and HR MIS Report",o:"Headcount, attrition, overtime and cost per department.",tools:"Excel, Power Query",k:[["Headcount","148"],["Attrition (yr)","9.5%"],["Overtime","3.2%"]],c:{y:"bar",l:["Ops","Sales","Finance","IT","HR"],d:[62,41,18,15,12]},i:"Operations carries most overtime; staffing for peak shifts is recommended."},
 {t:"VAT Reconciliation and Reporting Tracker",o:"Reconcile VAT on sales and purchases to the ledger before each return.",tools:"Excel, Power Query, XLOOKUP",k:[["Output VAT","AED 214K"],["Input VAT","AED 163K"],["Unmatched","6 items"]],c:{y:"bar",l:["Q1","Q2","Q3","Q4"],d:[41,48,52,51],e:[39,45,50,50]},i:"Missing TRNs and mis-coded credit notes caused the unmatched items; validation checks now catch them earlier."},
 {t:"Business KPI Performance Dashboard",o:"Scorecard of financial and operational KPIs against targets.",tools:"Excel, Power BI",k:[["On target","9 of 12"],["Watch","2"],["Off track","1"]],c:{y:"line",l:M,d:[68,71,74,73,78,82],e:[70,72,74,76,78,80]},i:"The composite score passed target in June; collections remains the weak KPI."}
];

function chart(c, mini) {
  const W = 560, H = mini ? 190 : 240, pL = 34, pB = 28, pT = 14, n = c.d.length;
  const all = c.d.concat(c.e || []), max = Math.max(...all, 1), min = Math.min(0, ...all);
  const x = i => pL + (i + .5) * (W - pL - 10) / n, y = v => pT + (H - pT - pB) * (1 - (v - min) / (max - min));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Sample chart (fictional data)">`;
  if (c.y === "donut") {
    const tot = c.d.reduce((a, b) => a + b), cols = PAL;
    let off = 0; s += `<g transform="rotate(-90 140 ${H / 2})">`;
    c.d.forEach((v, i) => { const l = v / tot * 377; s += `<circle cx="140" cy="${H / 2}" r="60" fill="none" stroke="${cols[i]}" stroke-width="34" stroke-dasharray="${l} ${377 - l}" stroke-dashoffset="${-off}"/>`; off += l; });
    s += `</g>` + c.l.map((l, i) => `<rect x="300" y="${40 + i * 28}" width="12" height="12" fill="${cols[i]}"/><text class="ax" x="320" y="${51 + i * 28}" font-size="13">${l} ${c.d[i]}%</text>`).join("");
    return s + "</svg>";
  }
  s += `<line x1="${pL}" x2="${W - 8}" y1="${y(0)}" y2="${y(0)}" stroke="#b9c0ca"/>`;
  if (c.y === "bar") {
    const bw = Math.min(46, (W - pL) / n * .55);
    c.d.forEach((v, i) => s += `<rect fill="${PAL[i % PAL.length]}" x="${x(i) - bw / 2}" y="${Math.min(y(v), y(0))}" width="${bw}" height="${Math.abs(y(v) - y(0))}"/>`);
    if (c.e) s += `<polyline class="ln" points="${c.e.map((v, i) => x(i) + "," + y(v)).join(" ")}"/>` + c.e.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="#b8975a"/>`).join("");
  } else {
    s += `<polyline class="ln" points="${c.d.map((v, i) => x(i) + "," + y(v)).join(" ")}"/>`;
    if (c.e) s += `<polyline class="ln2" points="${c.e.map((v, i) => x(i) + "," + y(v)).join(" ")}"/>`;
  }
  if (!mini) s += c.l.map((l, i) => `<text class="ax" x="${x(i)}" y="${H - 8}" text-anchor="middle">${l}</text>`).join("");
  return s + "</svg>";
}

$("#grid").innerHTML = P.map((p, i) => `<button class="tile" data-i="${i}" aria-haspopup="dialog">${chart(p.c, true)}<h3>${p.t}</h3><span>${p.tools}</span></button>`).join("");
const dlg = $("#dlg");
$("#grid").onclick = e => {
  const b = e.target.closest(".tile"); if (!b) return; const p = P[b.dataset.i];
  const legend = p.c.e ? `<p class="note">Bars: actual. ${p.c.y === "bar" ? "Gold line" : "Dashed line"}: target or budget.</p>` : "";
  const embed = CONFIG.powerBiEmbed ? `<iframe title="Power BI report" src="${CONFIG.powerBiEmbed}" width="100%" height="380" style="border:0"></iframe>` : "";
  $("#dbody").innerHTML = `<span class="badge">Illustrative sample: fictional data, not client work</span><h3 id="dt">${p.t}</h3>
  <div class="kpis">${p.k.map(k => `<div><b>${k[1]}</b>${k[0]}</div>`).join("")}</div>${chart(p.c)}${legend}${embed}
  <dl><dt>Business objective</dt><dd>${p.o}</dd><dt>Tools and technologies</dt><dd>${p.tools}</dd><dt>Insight and outcome</dt><dd>${p.i}</dd><dt>Screenshot</dt><dd>Replace the chart above with a screenshot of your own sample by adding an image to the assets folder.</dd></dl>`;
  dlg.showModal();
};
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };

/* ---------- Contact form ---------- */
const f = $("#cf"), msg = $("#fmsg"), t0 = Date.now();
f.onsubmit = async e => {
  e.preventDefault(); let ok = true;
  [...f.elements].forEach(el => { if (el.name && el.name !== "website") { const bad = !el.checkValidity() || !el.value.trim(); el.classList.toggle("bad", bad); if (bad) ok = false; } });
  if (!ok) { msg.textContent = "Please complete every field. The message needs at least 20 characters."; return; }
  if (f.website.value || Date.now() - t0 < 3000) { msg.textContent = "Message sent."; return; } /* bots: pretend success */
  const d = Object.fromEntries(new FormData(f)); delete d.website;
  if (!CONFIG.formEndpoint) { location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.message + "\n\n" + d.name + " (" + d.email + ")")}`; msg.textContent = "Opening your email app."; return; }
  try { const r = await fetch(CONFIG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(d) });
    if (!r.ok) throw 0; f.reset(); msg.textContent = "Thank you. Your message has been sent."; }
  catch { msg.textContent = "The message could not be sent. Please email me directly at " + CONFIG.email + "."; }
};

/* ---------- Colourful dashboards (fictional data) ---------- */
const tile = (l, v, col, s) => `<div class="kt" style="--c:${col}"><span>${l}</span><b>${v}</b><small>${s}</small></div>`;
const panel = (t, c, w) => `<div class="pn ${w || ""}"><h4>${t}</h4>${chart(c)}</div>`;
const prog = (l, v, col) => `<div class="pr"><span>${l}<em>${v}%</em></span><div class="meter"><i style="width:${v}%;background:${col}"></i></div></div>`;
const DASH = [
 {n: "Executive overview", h: () => `<div class="kts">${tile("Revenue", "AED 4.8M", PAL[0], "+4.3% vs last month")}${tile("Net profit", "AED 612K", PAL[5], "12.7% margin")}${tile("Cash balance", "AED 1.3M", PAL[3], "Lowest point AED 0.7M")}${tile("Operating cost", "AED 3.1M", PAL[2], "64.6% of revenue")}</div>
   <div class="pns">${panel("Revenue vs target (AED M)", {y: "bar", l: M, d: [3.9, 4.1, 4.3, 4.4, 4.6, 4.8], e: [4, 4, 4.2, 4.4, 4.5, 4.6]}, "w2")}${panel("Cost mix (%)", {y: "donut", l: ["Payroll", "Rent", "Utilities", "Marketing", "Other"], d: [48, 16, 9, 11, 16]})}${panel("Sales by branch (AED M)", {y: "bar", l: ["Dubai", "Sharjah", "Abu Dhabi", "Ajman", "RAK"], d: [1.9, 1.2, 1.0, 0.5, 0.3]}, "w2")}</div>`},
 {n: "Receivables, payables and cash", h: () => `<div class="kts">${tile("Total receivables", "AED 1.9M", PAL[0], "DSO 47 days")}${tile("Over 90 days", "8.4%", PAL[4], "Two customers: 70%")}${tile("Total payables", "AED 1.4M", PAL[2], "AED 310K due in 7 days")}${tile("VAT payable", "AED 51K", PAL[1], "6 items unmatched")}</div>
   <div class="pns">${panel("AR ageing (AED K)", {y: "bar", l: ["Current", "1-30", "31-60", "61-90", "90+"], d: [920, 540, 260, 20, 160]})}${panel("AP due profile (AED K)", {y: "bar", l: ["Overdue", "0-7", "8-14", "15-30", "30+"], d: [60, 310, 280, 420, 330]})}${panel("13-week cash forecast (AED M)", {y: "line", l: ["W1", "W3", "W5", "W7", "W9", "W11", "W13"], d: [1.3, 1.2, 1.0, 0.9, 0.7, 0.9, 1.2]}, "w2")}</div>`},
 {n: "Sales and KPI scorecard", h: () => `<div class="kts">${tile("Target attainment", "104%", PAL[5], "Above target since April")}${tile("Average basket", "AED 186", PAL[0], "+6% vs Q1")}${tile("KPIs on target", "9 of 12", PAL[3], "2 on watch, 1 off track")}${tile("Budget variance", "-2.8%", PAL[2], "5 of 22 lines adverse")}</div>
   <div class="pns">${panel("Composite KPI score vs target", {y: "line", l: M, d: [68, 71, 74, 73, 78, 82], e: [70, 72, 74, 76, 78, 80]}, "w2")}<div class="pn"><h4>KPI status</h4>${prog("Revenue growth", 92, PAL[5])}${prog("Gross margin", 88, PAL[5])}${prog("Collections", 61, PAL[4])}${prog("Close time", 79, PAL[2])}${prog("Budget accuracy", 84, PAL[1])}</div>${panel("Budget vs actual (AED K)", {y: "bar", l: ["Payroll", "Rent", "Utilities", "Mktg", "IT", "Travel"], d: [820, 300, 148, 95, 110, 42], e: [830, 300, 120, 100, 105, 50]}, "w3")}</div>`}
];
const tabs = $("#dtabs"), dash = $("#dash");
function showDash(i) { dash.innerHTML = DASH[i].h(); [...tabs.children].forEach((b, k) => b.setAttribute("aria-selected", k === i)); }
tabs.innerHTML = DASH.map((d, i) => `<button role="tab" aria-selected="false">${d.n}</button>`).join("");
tabs.onclick = e => { const i = [...tabs.children].indexOf(e.target); if (i > -1) showDash(i); };
showDash(0);
