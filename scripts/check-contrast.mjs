// Checks WCAG contrast for the colour pairs the site uses. Run: node scripts/check-contrast.mjs
const hex = (h) => h.match(/\w\w/g).map((x) => parseInt(x, 16) / 255);
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const L = (h) => { const [r, g, b] = hex(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [
  ["black text on green button", "0A0B0A", "1E9E5A", 4.5],
  ["white text on black", "F7F8F6", "0A0B0A", 4.5],
  ["grey (mist) text on black", "A9B0AB", "0A0B0A", 4.5],
  ["grey (mist) text on graphite field", "A9B0AB", "141615", 4.5],
  ["black text on white", "0A0B0A", "F7F8F6", 4.5],
  ["stone text on white", "5C635F", "F7F8F6", 4.5],
  ["deep green link underline on white (non-text)", "13703F", "F7F8F6", 3],
  ["red text on white (equipment)", "D7192D", "F7F8F6", 4.5],
  ["green focus ring on black (non-text)", "1E9E5A", "0A0B0A", 3],
  ["error text on black", "F08A94", "0A0B0A", 4.5],
  ["field placeholder on graphite", "7D847F", "141615", 4.5],
];
let fail = 0;
for (const [name, fg, bg, min] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${r.toFixed(2)}:1  (needs ${min})  ${name}`);
}
process.exit(fail ? 1 : 0);
