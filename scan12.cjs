const fs = require("fs");
const src = fs.readFileSync("dist/assets/index-DNUBVCsa.js", "utf8");
const lines = src.split("\n");
console.log("lines:", lines.length);
const line = lines[30]; // 31 (1-based)
console.log("31 len:", line.length);
// col do erro ~20252 (Chromium reportou col 20252)
const col = 20252;
console.log("ctx:", JSON.stringify(line.slice(col - 250, col + 150)));
// busca import{...}from"..." no line 31
const re = /\bimport\{[^}]*\}from"[^"]+"/g;
let m, n = 0;
while ((m = re.exec(line)) && n < 20) {
  const s = m[0];
  if (s.includes("Activity")) console.log("IMPORT:", s.slice(0, 400));
  n++;
}
