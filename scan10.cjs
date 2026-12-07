const fs = require("fs");
const src = fs.readFileSync("dist/assets/index-DNUBVCsa.js", "utf8");
const lines = src.split("\n");
[0,1].forEach((i) => {
  const ln = lines[i];
  console.log("=== line", i+1, "len", ln.length, "===");
  // extract all import{...}from"..."
  const re = /\bimport\{[^}]*\}from"[^"]+"/g;
  let m, n=0;
  while ((m = re.exec(ln)) && n < 30) {
    const s = m[0];
    console.log(s.length > 400 ? s.slice(0, 400) + "..." : s);
    console.log("---");
    n++;
  }
});
