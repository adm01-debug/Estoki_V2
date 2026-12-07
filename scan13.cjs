const fs = require("fs");
const src = fs.readFileSync("dist/assets/index-DNUBVCsa.js", "utf8");
// procura declarações de A no entry (var/const/function/import alias) fora da linha 1
const m1 = /(?:var|const|let|function)\s+A\b|import\{[^}]*\bA\s+as\b/g;
let m;
const hits = [];
while ((m = m1.exec(src))) hits.push({ pos: m.index, line: (src.slice(0, m.index).match(/\n/g) || []).length + 1, txt: src.slice(m.index, m.index + 60) });
console.log("definições/alias de A:", JSON.stringify(hits, null, 1));
// checa a importação na linha 31? procura import{...} que inclua ne ou A
const line31 = src.split("\n")[30];
console.log("line31 imports:", line31.match(/\bimport\{[^}]*\}from"[^"]+"/g) ? line31.match(/\bimport\{[^}]*\}from"[^"]+"/g) : "nenhum na line31");
