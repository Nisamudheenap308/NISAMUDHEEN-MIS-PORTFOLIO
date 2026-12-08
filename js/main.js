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
  const all = c.d.concat(c.e || []), max = Math.max(...all, 1), lo = Math.min(...all), min = c.y === "line" ? lo - (max - lo || 1) * .35 : Math.min(0, lo);
  if (c.y === "bar" && !c.cols && n >= 6) c.cols = [PAL[0]];
  const x = i => pL + (i + .5) * (W - pL - 10) / n, y = v => pT + (H - pT - pB) * (1 - (v - min) / (max - min));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Sample chart (fictional data)">`;
  if (c.y === "donut") {
    const tot = c.d.reduce((a, b) => a + b); let off = 0;
    return `<div class="dn"><svg viewBox="0 0 120 120" role="img" aria-label="Sample donut chart (fictional data)"><g transform="rotate(-90 60 60)">${c.d.map((v, i) => { const l = v / tot * 251.3, r = `<circle cx="60" cy="60" r="40" fill="none" stroke="${PAL[i % PAL.length]}" stroke-width="22" stroke-dasharray="${l} ${251.3 - l}" stroke-dashoffset="${-off}"/>`; off += l; return r; }).join("")}</g></svg><ul>${c.l.map((l, i) => `<li><i style="background:${PAL[i % PAL.length]}"></i>${l} <b>${c.d[i]}%</b></li>`).join("")}</ul></div>`;
  }
  const tf = v => Math.abs(v) >= 100 ? Math.round(v) : Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(1);
  for (let t = 0; t < 4; t++) { const v = min + (max - min) * t / 3; s += `<line x1="${pL}" x2="${W - 8}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".13"/><text class="ax" x="${pL - 5}" y="${y(v) + 3}" text-anchor="end">${tf(v)}</text>`; }
  s += `<line x1="${pL}" x2="${W - 8}" y1="${y(Math.max(min, 0))}" y2="${y(Math.max(min, 0))}" stroke="#b9c0ca"/>`;
  if (c.y === "bar") {
    const bw = Math.min(46, (W - pL) / n * .55);
    c.d.forEach((v, i) => s += `<rect fill="${(c.cols || PAL)[i % (c.cols || PAL).length]}" x="${x(i) - bw / 2}" y="${Math.min(y(v), y(0))}" width="${bw}" height="${Math.abs(y(v) - y(0))}"/>`);
    if (c.e) s += `<polyline class="ln" points="${c.e.map((v, i) => x(i) + "," + y(v)).join(" ")}"/>` + c.e.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="#b8975a"/>`).join("");
  } else {
    s += `<polyline class="ln" points="${c.d.map((v, i) => x(i) + "," + y(v)).join(" ")}"/>` + c.d.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="#b8975a"/>`).join("");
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

/* ---------- MIS dashboards (fictional data, AED) ---------- */
const MO = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const sum = a => a.reduce((x, y) => x + y, 0), fm = n => Math.round(n).toLocaleString("en-US");
const GR = "#22c55e", RD = "#ef4444";
const lay = (k, p) => `<div class="kts">${k.map(x => `<div class="kt" style="--c:${x[2]}"><span>${x[0]}</span><b>${x[1]}</b><small>${x[3]}</small></div>`).join("")}</div><div class="pns">${p.join("")}</div>`;
const pn = (t, b, w) => `<div class="pn ${w || ""}"><h4>${t}</h4>${b}</div>`;
const vr = (v, cost) => `<span class="${(cost ? v <= 0 : v >= 0) ? "pos" : "neg"}">${v > 0 ? "+" : ""}${v.toFixed(1)}%</span>`;
const chip = (t, c) => `<span class="chip" style="background:${c}">${t}</span>`;
const hb = (rows, fmt, cols) => { const m = Math.max(...rows.map(r => r[1])), C = cols || PAL; return `<div class="hbs">${rows.map((r, i) => `<div class="hb"><span>${r[0]}</span><div><i style="width:${r[1] / m * 100}%;background:${C[i % C.length]}"></i></div><b>${fmt ? fmt(r[1]) : r[1]}</b></div>`).join("")}</div>`; };
const ring = (p, c, l) => `<div class="rg"><svg viewBox="0 0 100 100" role="img" aria-label="${l} ${p}%"><circle cx="50" cy="50" r="40" fill="none" stroke="#ffffff22" stroke-width="11"/><circle cx="50" cy="50" r="40" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${Math.min(p, 100) * 2.513} 251.3" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" font-size="22" font-weight="600" style="fill:#fff">${p}%</text></svg><span>${l}</span></div>`;
const tb = (head, rows) => `<div class="tbw"><table class="tb"><thead><tr>${head.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr class="${r.cls || ""}">${r.c.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const barCell = (v, m, col, txt) => `<div class="bc" style="background:linear-gradient(90deg,${col} ${v / m * 100}%,transparent ${v / m * 100}%)">${txt}</div>`;

const DASH = [
 {n: "Executive overview", o: ["FY2025", "FY2026 YTD"], h: i => {
  const k = i ? 1.09 : 1, R = [3.9,4,4.1,4.3,4.4,4.5,4.4,4.6,4.8,4.9,5.1,5.3].map(v => +(v * k).toFixed(2)), T = R.map((v, j) => +(v * (j % 3 ? .97 : 1.03)).toFixed(2)),
   C = [1.1,1,1.2,1.3,1.2,1.4,1.3,1.5,1.4,1.6,1.7,1.9].map(v => +(v * k).toFixed(2)), rev = sum(R), E = [["Dubai",.42],["Abu Dhabi",.26],["Sharjah",.16],["Ajman",.06],["Ras Al Khaimah",.05],["Fujairah",.05]];
  return lay([["Revenue", "AED " + rev.toFixed(1) + "M", PAL[0], i ? "+9% on FY2025" : "+36% Jan to Dec"], ["Net profit", "AED " + (rev * .127).toFixed(1) + "M", GR, "12.7% net margin"], ["Closing cash", "AED " + C[11].toFixed(1) + "M", PAL[3], "Lowest month AED " + Math.min(...C).toFixed(1) + "M"], ["Operating cost", "AED " + (rev * .646).toFixed(1) + "M", PAL[2], "64.6% of revenue"]],
   [pn("Monthly revenue vs target (AED M)", chart({y: "bar", l: MO, d: R, e: T}), "w2"), pn("Cost mix (%)", chart({y: "donut", l: ["Payroll","Rent","Utilities","Marketing","Other"], d: [48,16,9,11,16]})), pn("Revenue by emirate (AED M)", hb(E.map(e => [e[0], +(rev * e[1]).toFixed(1)]), v => v.toFixed(1))), pn("Closing cash balance (AED M)", chart({y: "line", l: MO, d: C}), "w4")]); }},
 {n: "Financial statements", o: ["Actuals", "vs budget", "% of revenue"], h: i => {
  const pr = [2650,2780,2910,3150], sv = [450,470,500,530], cs = [1700,1780,1860,2010], py = [520,525,530,545], rt = [150,150,150,150], ut = [62,64,70,66], mk = [48,55,60,72], dp = [38,39,40,41], Q = [0,1,2,3];
  const rev = Q.map(q => pr[q] + sv[q]), gp = Q.map(q => rev[q] - cs[q]), ox = Q.map(q => py[q] + rt[q] + ut[q] + mk[q] + dp[q]), op = Q.map(q => gp[q] - ox[q]), ct = op.map(v => Math.round(v * .09)), np = Q.map(q => op[q] - ct[q]);
  const rows = [["Product sales", pr], ["Services", sv], ["Total revenue", rev, 0, 1], ["Cost of sales", cs, 1], ["Gross profit", gp, 0, 1], ["Payroll", py, 1], ["Rent", rt, 1], ["Utilities", ut, 1], ["Marketing", mk, 1], ["Depreciation (IAS 16)", dp, 1], ["Operating profit", op, 0, 1], ["Corporate tax provision (9%)", ct, 1], ["Net profit", np, 0, 1]];
  const cell = (r, ri, q) => { const v = q < 4 ? r[1][q] : sum(r[1]), tr = q < 4 ? rev[q] : sum(rev); if (i === 0) return fm(v); if (i === 2) return (v / tr * 100).toFixed(1) + "%"; const x = q < 4 ? ((ri * 5 + q * 3) % 7 - 3) / 2 : ((ri * 5 + 1) % 7 - 3) / 2; return vr(x, r[2]); };
  const body = rows.map((r, ri) => ({cls: r[3] ? "tot" : "", c: [r[0], ...[0,1,2,3,4].map(q => cell(r, ri, q))]}));
  const months = Q.flatMap(q => [.97, 1, 1.03].map(f => Math.round(rev[q] / 3 * f)));
  return lay([["Revenue", "AED " + fm(sum(rev)) + "K", PAL[0], "Four quarters"], ["Gross profit", "AED " + fm(sum(gp)) + "K", PAL[1], (sum(gp) / sum(rev) * 100).toFixed(1) + "% margin"], ["Operating profit", "AED " + fm(sum(op)) + "K", PAL[2], (sum(op) / sum(rev) * 100).toFixed(1) + "% of revenue"], ["Net profit", "AED " + fm(sum(np)) + "K", GR, "After 9% tax provision"]],
   [pn("Income statement (AED K)", tb(["", "Q1", "Q2", "Q3", "Q4", "FY"], body), "w4"), pn("Monthly revenue (AED K)", chart({y: "bar", l: MO, d: months}), "w2"), pn("Gross margin by quarter (%)", chart({y: "line", l: ["Q1","Q2","Q3","Q4"], d: Q.map(q => +(gp[q] / rev[q] * 100).toFixed(1))}), "w2")]); }},
 {n: "Budget and forecast", o: ["Base case", "Best case", "Worst case"], h: i => {
  const f = [1, 1.06, .93][i], act = [3100,3240,3410,3680], bud = [3000,3250,3400,3600], fc = [3790,3900,4010,4150].map(v => Math.round(v * f)), b26 = [3750,3850,4000,4100];
  const L = ["Q1-25","Q2-25","Q3-25","Q4-25","Q1-26","Q2-26","Q3-26","Q4-26"], va = [["Payroll", 12], ["Rent", 0], ["Utilities", -8], ["Marketing", 3], ["IT", 2], ["Travel", -5]];
  return lay([["FY2025 actual", "AED " + fm(sum(act)) + "K", PAL[0], "Revenue"], ["FY2025 budget", "AED " + fm(sum(bud)) + "K", PAL[3], "Approved budget"], ["Variance", (sum(act) - sum(bud) > 0 ? "+" : "") + fm(sum(act) - sum(bud)) + "K", GR, ((sum(act) / sum(bud) - 1) * 100).toFixed(1) + "% vs budget"], ["FY2026 forecast", "AED " + fm(sum(fc)) + "K", PAL[2], ((sum(fc) / sum(b26) - 1) * 100).toFixed(1) + "% vs 2026 budget"]],
   [pn("Revenue: actual, forecast and budget (AED K)", chart({y: "bar", l: L, d: act.concat(fc), e: bud.concat(b26), cols: [0,0,0,0,1,1,1,1].map(x => PAL[x])}), "w2"), pn("Variance by account (AED K, favourable +)", chart({y: "bar", l: va.map(v => v[0]), d: va.map(v => v[1]), cols: va.map(v => v[1] >= 0 ? GR : RD)}), "w2"), pn("Reading the chart", `<p class="txt">Blue bars are 2025 actuals and teal bars are the forecast for ${["the base case","the best case","the worst case"][i]}. The gold line is budget. Utilities and travel are the adverse lines to explain at the next review.</p>`, "w4")]); }},
 {n: "Sales by emirate", o: ["Revenue", "Gross profit"], h: i => {
  const g = i ? .31 : 1, E = [["Dubai",20.1,19.5],["Abu Dhabi",12.4,13],["Sharjah",7.6,7.5],["Ajman",2.9,3.1],["Ras Al Khaimah",2.4,2.3],["Fujairah",2.2,2.4]].map(r => [r[0], r[1] * g, r[2] * g]), a = sum(E.map(r => r[1])), t = sum(E.map(r => r[2])), on = E.filter(r => r[1] >= r[2]).length;
  const rgs = E.map(r => { const p = Math.round(r[1] / r[2] * 100); return ring(p, p >= 100 ? GR : p >= 95 ? PAL[2] : RD, r[0]); }).join("");
  const sn = [0,-.02,.03,-.01,.02,0,-.03,.01,.02,-.01,.03,0], tr = MO.map((m, j) => +(a / 12 * (.88 + j * .022 + sn[j])).toFixed(2));
  return lay([["Target attainment", Math.round(a / t * 100) + "%", GR, "AED " + a.toFixed(1) + "M of " + t.toFixed(1) + "M"], ["Emirates on target", on + " of 6", PAL[0], "Ring colour: green on target, amber near, red behind"], [i ? "Gross margin" : "Average basket", i ? "31%" : "AED 186", PAL[3], i ? "On sales" : "+6% vs Q1"], ["Best emirate", "Dubai", PAL[1], "AED " + E[0][1].toFixed(1) + "M"]],
   [pn("Attainment by emirate", `<div class="rgs">${rgs}</div>`, "w2"), pn("Sales by category (AED M)", hb([["Food and beverage", 18.2 * (i ? g : 1)], ["Household", 13.6 * (i ? g : 1)], ["Automotive", 9.8 * (i ? g : 1)], ["Packaging", 7.4 * (i ? g : 1)], ["Office supplies", 4.2 * (i ? g : 1)]].map(r => [r[0], +r[1].toFixed(1)]), v => v.toFixed(1)), "w2"), pn("Monthly " + (i ? "gross profit" : "revenue") + " (AED M)", chart({y: "line", l: MO, d: tr, e: tr.map(v => +(v * 1.02).toFixed(2))}), "w4")]); }},
 {n: "Receivables and payables", o: ["Receivables", "Payables"], h: i => {
  const A = i ? [2.9,1.6,.5,.1,.2] : [3.3,2.2,.7,.2,.4,.9], L = i ? ["Not due","1-30","31-60","61-90","90+"] : ["Not due","1-30","31-60","61-90","91-180","180+"], C = [GR, "#f59e0b", "#f97316", RD, "#dc2626", "#b91c1c"], tot = sum(A), od = (tot - A[0]) / tot * 100;
  const rows = i ? [["Mena Packaging Industries", 640, 38, 0], ["Sahara Fuel Services", 410, 44, 1], ["Oasis Office Solutions", 290, 31, 0], ["Crescent Freight LLC", 260, 52, 2], ["Marina Tech Distribution", 180, 36, 0]] : [["Al Noor Trading LLC", 1480, 61, 2], ["Gulf Horizon FZE", 1120, 48, 1], ["Emirates Prime Logistics", 990, 41, 0], ["Desert Crest Supplies", 760, 66, 2], ["Falcon Peak Contracting", 640, 39, 0]];
  const st = [chip("Current", GR), chip("Overdue", "#d97706"), chip(i ? "Dispute" : "Escalate", RD)];
  const d = i ? [41,40,40,39,39,38,38,38,37,38,38,38] : [52,51,50,49,50,48,49,47,47,46,47,47];
  return lay([[i ? "Total payables" : "Total receivables", "AED " + tot.toFixed(1) + "M", PAL[0], i ? "Open supplier invoices" : "Open customer invoices"], ["Past due", od.toFixed(1) + "%", od > 40 ? RD : PAL[2], "AED " + (tot - A[0]).toFixed(1) + "M"], [i ? "DPO" : "DSO", d[11] + " days", PAL[1], "Down from " + d[0] + " in January"], [i ? "Disputes to resolve" : "Accounts to escalate", String(rows.filter(r => r[3] === 2).length), PAL[3], "Review at weekly meeting"]],
   [pn("Ageing (AED M)", chart({y: "bar", l: L, d: A, cols: C}), "w2"), pn(i ? "Largest suppliers" : "Largest customers", tb(["Name", "AED K", "Days", "Status"], rows.map(r => ({c: [r[0], fm(r[1]), r[2], st[r[3]]]}))), "w2"), pn((i ? "DPO" : "DSO") + " trend (days)", chart({y: "line", l: MO, d: d}), "w4")]); }},
 {n: "UAE VAT tracker", o: ["Q1", "Q2", "Q3", "Q4"], h: i => {
  const o = [214,231,246,262][i], n = [163,171,188,196][i], acc = [91,93,94,96][i], rej = [3,2,2,1][i], pe = [4,4,3,3][i], dr = 100 - acc - rej - pe, df = [4,2,3,1][i], d2 = [3,2,2,1][i];
  const er = [["Missing or invalid buyer TRN", [9,7,6,4][i]], ["VAT code mismatch", [7,6,6,4][i]], ["Credit note reference missing", [5,4,3,3][i]], ["Date or currency format", [3,3,2,2][i]], ["Duplicate invoice number", [2,1,1,1][i]]];
  const rc = [["Standard-rated supplies (5%)", o * 20, o * 20 - df], ["Zero-rated supplies", [620,690,710,760][i], [620,690,710,760][i]], ["Exempt supplies", [48,52,55,57][i], [48,52,55,57][i]], ["Input VAT on purchases", n, n - d2]];
  return lay([["Output VAT", "AED " + o + "K", PAL[0], "5% standard rate"], ["Input VAT", "AED " + n + "K", PAL[1], "Recoverable"], ["Net VAT payable", "AED " + (o - n) + "K", PAL[2], "Before adjustments"], ["Unmatched items", String([6,4,5,3][i]), RD, "To clear before filing"]],
   [pn("Output vs input VAT by month (AED K)", chart({y: "bar", l: ["Month 1","Month 2","Month 3"], d: [.32,.33,.35].map(f => Math.round(o * f)), e: [.33,.33,.34].map(f => Math.round(n * f)), cols: [PAL[0]]}), "w2"), pn("E-invoice status (%)", chart({y: "donut", l: ["Accepted","Pending","Rejected","Draft"], d: [acc, pe, rej, dr]})), pn("Validation errors found", hb(er, null, [RD, "#f97316", PAL[2], PAL[3], PAL[0]])), pn("Reconciliation: ledger vs VAT return (AED K)", tb(["Line", "Per ledger", "Per return", "Difference"], rc.map(r => ({c: [r[0], fm(r[1]), fm(r[2]), r[1] - r[2] === 0 ? chip("Agreed", GR) : chip(fm(r[1] - r[2]) + " to review", "#d97706")]}))), "w3"), pn("Filing note", `<p class="txt">VAT returns are due within 28 days after the end of the tax period. This tracker is a management reporting aid and is not tax advice.</p>`)]); }},
 {n: "Inventory and stock", o: ["By value", "By units"], h: i => {
  const W = [["Dubai (JAFZA)", 40.9, 32.3], ["Abu Dhabi (Mussafah)", 27, 31], ["Sharjah (SAIF)", 21.6, 23], ["Ajman", 10.5, 13.7]], it = [["Bottled water 1.5L, carton", 312, 92.4, 573], ["Sunflower oil 5L", 348, 92.2, 606], ["Basmati rice 20kg", 298, 75.7, 546], ["Engine oil 5W-30 4L", 243, 70.5, 628], ["Brake pad set", 242, 65.6, 645], ["Corrugated carton, large", 264, 65.5, 798], ["Packing tape, box", 218, 65, 538], ["Safety gloves, box", 302, 64.9, 686]], mv = Math.max(...it.map(r => r[2])), mq = Math.max(...it.map(r => r[1])), ms = Math.max(...it.map(r => r[3]));
  return lay([["Inventory value", "AED 2.2M", PAL[1], "Across 4 warehouses"], ["Stock units", "12.1K", PAL[0], "8 key items shown"], ["Restocking cost", "AED 22.3K", PAL[2], "Open purchase orders"], ["Stock turnover", "5.4x", PAL[3], "12-month average"]],
   [pn("Warehouse split " + (i ? "by units" : "by value") + " (%)", chart({y: "donut", l: W.map(w => w[0]), d: W.map(w => w[i ? 2 : 1])}), "w2"), pn("Top vendors by stock value (AED K)", hb([["Gulf Packaging Co.", 690], ["Al Rawda Foods", 610], ["Falcon Auto Parts", 470], ["Sahara Industrial", 290], ["Oasis Stationers", 140]], null), "w2"), pn("Item movement", tb(["Item", "Value (AED K)", "Units in stock", "Sold, 12 months"], it.map(r => ({c: [r[0], barCell(r[2], mv, PAL[1], r[2].toFixed(1)), barCell(r[1], mq, PAL[0], r[1]), barCell(r[3], ms, PAL[3], r[3])]}))), "w4")]); }},
 {n: "HR and workforce", o: ["Headcount", "Attrition"], h: i => {
  const hc = [138,139,141,142,142,144,145,145,146,147,148,148], lv = [1,1,2,1,1,2,1,1,1,1,1,1], hr = [3,2,4,2,3,3,2,3,1,2,2,2], k = [["Headcount", "148", PAL[0], "Up 10 in the year"], ["Attrition", "9.5%", i ? RD : PAL[2], "14 leavers in 12 months"], ["End-of-service provision", "AED 1.2M", PAL[3], "IAS 19 liability"], ["Average tenure", "32 months", PAL[1], "Across all staff"]];
  return i ? lay(k, [pn("Leavers and new hires by month", chart({y: "bar", l: MO, d: lv, e: hr}), "w2"), pn("Exit reasons (%)", chart({y: "donut", l: ["Better offer","Relocation","Career change","Personal","Other"], d: [38,24,20,12,6]})), pn("Attrition by department (%)", hb([["Operations", 12.5], ["Sales", 9.8], ["HR and admin", 8.3], ["IT", 6.7], ["Finance", 5.6]], v => v + "%", [RD, "#f97316", PAL[2], PAL[0], GR]))])
   : lay(k, [pn("Headcount by month", chart({y: "line", l: MO, d: hc}), "w2"), pn("Employees by age group", hb([["19-24", 18], ["25-34", 62], ["35-44", 44], ["45-54", 20], ["55+", 4]])), pn("Headcount by department", hb([["Operations", 62], ["Sales", 41], ["Finance", 18], ["IT", 15], ["HR and admin", 12]]))]); }}
];
const tabs = $("#dtabs"), dash = $("#dash"), dhead = $("#dhead");
let cur = 0, opt = 0;
function showDash() {
  const d = DASH[cur];
  dhead.innerHTML = `<div><h3>${d.n}</h3><p>Illustrative sample data in AED. Last updated 31 Dec 2025.</p></div><div class="seg" role="group" aria-label="Choose view">${d.o.map((o, k) => `<button data-k="${k}" aria-pressed="${k === opt}">${o}</button>`).join("")}</div>`;
  dash.innerHTML = d.h(opt);
  [...tabs.children].forEach((b, k) => b.setAttribute("aria-selected", k === cur));
}
tabs.innerHTML = DASH.map(d => `<button role="tab" aria-selected="false">${d.n}</button>`).join("");
tabs.onclick = e => { const i = [...tabs.children].indexOf(e.target.closest("button")); if (i > -1) { cur = i; opt = 0; showDash(); } };
dhead.onclick = e => { const b = e.target.closest("[data-k]"); if (b) { opt = +b.dataset.k; showDash(); } };
showDash();
