// Minimal markdown -> styled HTML for the guides (headings, tables, lists, bold/italic/code, quotes, hr)
const fs = require("fs");
const [, , input, output, title, subtitle] = process.argv;
const md = fs.readFileSync(input, "utf8").replace(/\r/g, "").split("\n");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<i>$2</i>")
    .replace(/(https?:\/\/[^\s<)]+)/g, '<span class="u">$1</span>');
let out = [];
let i = 0;
const isTable = (l) => /^\|.*\|\s*$/.test(l);
while (i < md.length) {
  const l = md[i];
  if (!l.trim()) { i++; continue; }
  if (/^---+$/.test(l.trim())) { out.push("<hr>"); i++; continue; }
  let m;
  if ((m = l.match(/^(#{1,3})\s+(.*)/))) {
    const lvl = m[1].length;
    if (lvl === 1) { i++; continue; } // title is on the cover
    out.push(`<h${lvl}>${inline(m[2])}</h${lvl}>`); i++; continue;
  }
  if (isTable(l)) {
    const rows = [];
    while (i < md.length && isTable(md[i])) { rows.push(md[i]); i++; }
    const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    const head = cells(rows[0]);
    const body = rows.slice(2).map(cells);
    out.push("<table><thead><tr>" + head.map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>" +
      body.map((r) => "<tr>" + r.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>").join("") + "</tbody></table>");
    continue;
  }
  if (l.startsWith(">")) {
    const q = [];
    while (i < md.length && md[i].startsWith(">")) { q.push(md[i].replace(/^>\s?/, "")); i++; }
    out.push(`<div class="tip">${inline(q.join(" "))}</div>`);
    continue;
  }
  if (/^\s*[-*]\s+/.test(l) || /^\s*\d+\.\s+/.test(l)) {
    const ordered = /^\s*\d+\./.test(l);
    const items = [];
    while (i < md.length && (/^\s*[-*]\s+/.test(md[i]) || /^\s*\d+\.\s+/.test(md[i]) || (/^\s{2,}\S/.test(md[i]) && items.length))) {
      if (/^\s{2,}[-*]\s+/.test(md[i]) && items.length) { items[items.length - 1].sub.push(md[i].replace(/^\s*[-*]\s+/, "")); }
      else if (/^\s{2,}\S/.test(md[i]) && !/^\s*[-*]\s+/.test(md[i]) && !/^\s*\d+\./.test(md[i])) { items[items.length - 1].text += " " + md[i].trim(); }
      else items.push({ text: md[i].replace(/^\s*([-*]|\d+\.)\s+/, ""), sub: [] });
      i++;
    }
    const tag = ordered ? "ol" : "ul";
    out.push(`<${tag}>` + items.map((it) => `<li>${inline(it.text)}${it.sub.length ? "<ul>" + it.sub.map((s) => `<li>${inline(s)}</li>`).join("") + "</ul>" : ""}</li>`).join("") + `</${tag}>`);
    continue;
  }
  // paragraph (merge following plain lines)
  const p = [l];
  i++;
  while (i < md.length && md[i].trim() && !/^(#|>|\||---|\s*[-*]\s|\s*\d+\.\s)/.test(md[i])) { p.push(md[i]); i++; }
  const txt = p.join(" ");
  out.push(/^\*[^*].*[^*]\*$/.test(txt.trim()) ? `<p class="foot">${inline(txt.replace(/^\*|\*$/g, ""))}</p>` : `<p>${inline(txt)}</p>`);
}
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
@page { size: A4; margin: 14mm 13mm 16mm 13mm; }
* { box-sizing: border-box; }
body { font-family: "Segoe UI", Arial, sans-serif; color: #0b1b18; font-size: 10.6pt; line-height: 1.42; margin: 0; }
.cover { background: #042b25; color: #fff; border-radius: 16px; padding: 20px 24px; display: flex; align-items: center; gap: 20px; margin-bottom: 6px; }
.cover img { height: 64px; background: #fff; border-radius: 12px; padding: 8px 12px; }
.cover h1 { margin: 0; font-size: 21pt; letter-spacing: -0.5px; }
.cover p { margin: 4px 0 0; color: #bfe9df; font-size: 10.5pt; }
h2 { color: #0e937e; font-size: 14pt; margin: 18px 0 6px; border-bottom: 2px solid #e2ebe8; padding-bottom: 4px; page-break-after: avoid; }
h3 { font-size: 11.6pt; margin: 12px 0 4px; color: #042b25; page-break-after: avoid; }
p { margin: 5px 0; }
ol, ul { margin: 5px 0 5px 20px; padding: 0; }
li { margin: 2.5px 0; }
table { border-collapse: collapse; width: 100%; margin: 8px 0; }
tr { page-break-inside: avoid; }
th, td { border: 1px solid #d5e3df; padding: 5px 8px; text-align: left; vertical-align: top; font-size: 9.8pt; }
th { background: #eaf4f1; }
.tip { background: #e8f7f3; border-left: 4px solid #0e937e; padding: 7px 12px; border-radius: 6px; margin: 9px 0; page-break-inside: avoid; }
code { background: #f0f5f3; padding: 1px 5px; border-radius: 4px; font-size: 9.8pt; }
.u { color: #0e937e; font-weight: 600; }
hr { border: 0; border-top: 1px solid #e2ebe8; margin: 12px 0; }
.foot { margin-top: 16px; color: #637c76; font-size: 9pt; text-align: center; }
</style></head><body>
<div class="cover"><img src="logo.png" alt="Q-School"><div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div></div>
${out.join("\n")}
</body></html>`;
fs.writeFileSync(output, html);
console.log("html written", html.length);
