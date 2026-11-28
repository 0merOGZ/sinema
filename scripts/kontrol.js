// Tüm JS dosyalarını sözdizimi açısından kontrol eder (node --check).
const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");

const SRC = path.join(__dirname, "..", "src");
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p); else if (p.endsWith(".js")) files.push(p);
  }
})(SRC);

let bad = 0;
for (const f of files) {
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); console.log("ok  ", path.relative(SRC, f)); }
  catch (e) { bad++; console.error("HATA", path.relative(SRC, f), "\n" + String(e.stderr)); }
}
if (bad) { console.error(`${bad} dosyada hata var.`); process.exit(1); }
console.log(`${files.length} dosya sorunsuz.`);
