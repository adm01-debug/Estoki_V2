const fs = require("fs");
const src = fs.readFileSync("dist/assets/index-DNUBVCsa.js", "utf8");
const lines = src.split("\n");
console.log("total lines:", lines.length);
lines.slice(0, 12).forEach((ln, i) => console.log(i + 1, "len=" + ln.length, JSON.stringify(ln.slice(0, 180))));
