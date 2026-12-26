// Vpisované výsledky: porovnává se hodnota, ne zápis. Nevadí mezery, velikost písmen, čárka ani tečka a nuly na začátku.
// k = num (číslo i bity), int (se znaménkem), dec a decint (s čárkou), hex, chr (jeden znak); bez k jde o výběr z možností.
export function norm(v, k) {
  let s = String(v).trim(); if (k === "chr") return s.replace(/^['"„](.)['"“]$/, "$1"); if (!k) return s;
  s = s.replace(/[−–—]/g, "-").replace(/\s+/g, "").replace(/\./g, ",").toUpperCase(); if (k === "hex") s = s.replace(/^0X|^\$|H$/g, "");
  if (!s) return ""; const neg = s[0] === "-"; s = s.replace(/^[+-]/, "");
  const [a, b = ""] = s.split(","), i = a.replace(/^0+(?=.)/, "") || "0", d = b.replace(/0+$/, "");
  return (neg && (i !== "0" || d) ? "-" : "") + i + (d ? "," + d : "");
}
