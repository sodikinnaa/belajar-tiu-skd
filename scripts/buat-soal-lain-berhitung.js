#!/usr/bin/env node
// Membuat 20 "soal lain" (variasi) + "ingat" + "cepat" untuk 13 soal topik Berhitung Cepat (be-1 … be-13).
// Kunci dihitung ulang secara eksak lalu dicek ulang. Jalankan: node scripts/buat-soal-lain-berhitung.js
// File JSON diubah dengan menyisipkan teks, supaya format soal lain tidak ikut berubah.
const fs = require("fs");
const path = require("path");
const FILE = path.join(__dirname, "..", "latihan-tiu", "data", "bank-soal.json");

// ---------- utilitas ----------
let seed = 20261202;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // mulberry32
const pick = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
// angka gaya Indonesia: 1.234,5 dan minus "−"
const fmt = x => {
  const neg = x < 0; x = Math.abs(x);
  let [i, d] = (Math.round(x * 1e6) / 1e6).toString().split(".");
  i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (neg ? "−" : "") + i + (d ? "," + d : "");
};
const frac = (n, d) => { const g = gcd(n, d); n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? fmt(n) : (n < 0 ? "−" : "") + Math.abs(n) + "/" + d; };
const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sup = n => String(n).split("").map(c => SUP[c]).join("");

// Opsi: 5 nilai unik, urut naik, jawaban jatuh di posisi `pos` (0–4).
// `val` = nilai numerik untuk pengurutan; `show` = teks yang ditampilkan.
function opsi(ans, traps, pos, step, show = fmt) {
  const seen = new Set([ans]);
  const lo = [], hi = [];
  const ok = v => Number.isFinite(v) && (ans <= 0 || v > 0);
  for (const t of traps) if (!seen.has(t) && ok(t)) { seen.add(t); (t < ans ? lo : hi).push(t); }
  const far = (a, b) => Math.abs(a - ans) - Math.abs(b - ans);
  lo.sort(far); hi.sort(far);
  for (let k = 1, s = step; lo.length < pos && k < 50; k++) { const v = ans - k * s; if (!ok(v)) { s = Number.isInteger(s) ? Math.floor(s / 2) : s / 2; k = 0; if (!s) break; continue; } if (!seen.has(v)) { seen.add(v); lo.push(v); } }
  for (let k = 1; hi.length < 4 - pos; k++) { const v = ans + k * step; if (!seen.has(v)) { seen.add(v); hi.push(v); } }
  const all = [...lo.slice(0, pos), ans, ...hi.slice(0, 4 - pos)].sort((a, b) => a - b);
  return { opsi: all.map(show), jawab: all.indexOf(ans), nilai: all };
}

// ---------- generator per soal ----------
// Setiap generator: (i, pos) => { teks, opsi, jawab, langkah, cek } ; cek = nilai yang dihitung ulang secara terpisah
const PERSEN = { "50%": [1, 2], "25%": [1, 4], "20%": [1, 5], "12,5%": [1, 8], "10%": [1, 10], "5%": [1, 20] };
const PERSEN2 = { "75%": [3, 4], "37,5%": [3, 8], "62,5%": [5, 8], "87,5%": [7, 8], "40%": [2, 5], "60%": [3, 5], "80%": [4, 5], "15%": [3, 20] };
const pVal = p => parseFloat(p.replace(",", ".")) / 100;

const G = {};
const used = {};
const uniq = (id, key) => { used[id] = used[id] || new Set(); if (used[id].has(key)) return false; used[id].add(key); return true; };

G["be-1"] = (i, pos) => {
  let p, n, d, N;
  do { p = Object.keys(PERSEN)[i % 6]; [n, d] = PERSEN[p]; N = d * (2 + Math.floor(rnd() * 23)); } while (N < 40 || N > 960 || !uniq("be-1", p + N));
  const ans = N / d;
  const traps = [N / 10, N / 8, N / 4, N / 5, N / 2, N / 20].filter(v => Number.isInteger(v) && v > 0);
  const o = opsi(ans, traps, pos, Math.max(1, Math.round(ans / 5)));
  return { teks: `${p} × ${fmt(N)} = ...`, ...o, cek: Math.round(pVal(p) * N * 1e6) / 1e6,
    langkah: [`${p} = <b>1/${d}</b>.`, `${fmt(N)} : ${d} = <b>${fmt(ans)}</b>.`,
      d === 10 ? `Cek: 10% cukup geser koma satu langkah ke kiri ✓.` : `Cek: ${fmt(ans)} × ${d} = ${fmt(N)} ✓.`] };
};

G["be-2"] = (i, pos) => {
  let a, m, n, k, e;
  do { a = [2, 2, 3, 3, 5, 10][i % 6]; m = 2 + Math.floor(rnd() * 6); n = 2 + Math.floor(rnd() * 6); k = 1 + Math.floor(rnd() * (m + n - 1)); e = m + n - k; }
  while (e < 1 || Math.pow(a, e) > (a === 10 ? 10000 : 1000) || m === n && m === k || !uniq("be-2", [a, m, n, k].join()));
  const ans = Math.pow(a, e);
  const traps = [e - 1, e + 1, e - 2, e + 2, e - 3, e + 3, e + 4].filter(x => x >= 0).map(x => Math.pow(a, x)).concat([a * e]);
  const o = opsi(ans, traps, pos, a);
  return { teks: `(${a}${sup(m)} × ${a}${sup(n)}) : ${a}${sup(k)} = ...`, ...o, cek: Math.pow(a, m) * Math.pow(a, n) / Math.pow(a, k),
    langkah: [`Kali → pangkat dijumlah: ${a}${sup(m)} × ${a}${sup(n)} = ${a}<sup>${m}+${n}</sup> = ${a}${sup(m + n)}.`,
      `Bagi → pangkat dikurang: ${a}${sup(m + n)} : ${a}${sup(k)} = ${a}<sup>${m + n}−${k}</sup> = ${a}${sup(e)}.`,
      `${a}${sup(e)} = <b>${fmt(ans)}</b>.`] };
};

G["be-3"] = (i, pos) => {
  let t, y;
  do { t = 1 + Math.floor(rnd() * 9); y = 2 + Math.floor(rnd() * 11); } while (!uniq("be-3", t + "," + y));
  const x = 10 * t + 5, X = x * x, ans = x + y * y;
  const traps = [x + 2 * y, x - 10 + y * y, x + 10 + y * y, x + (y + 1) * (y + 1), x + y * y - 5, x + y * y + 5];
  const o = opsi(ans, traps, pos, 2);
  return { teks: `√${fmt(X)} + ${y}² = ...`, ...o, cek: Math.sqrt(X) + y * y,
    langkah: [`${fmt(X)} berakhiran 25 → akarnya berakhiran <b>5</b>. Angka depannya ${t * (t + 1)} = ${t} × ${t + 1} → akarnya <b>${x}</b>.`,
      `${y}² = ${y} × ${y} = <b>${y * y}</b>.`, `${x} + ${y * y} = <b>${fmt(ans)}</b>.`] };
};

// nilai dalam perdelapan
const DES8 = { 1: "0,125", 2: "0,25", 3: "0,375", 4: "0,5", 5: "0,625", 6: "0,75", 7: "0,875" };
const FR8 = { 1: "1/8", 2: "1/4", 3: "3/8", 4: "1/2", 5: "5/8", 6: "3/4", 7: "7/8" };
G["be-4"] = (i, pos) => {
  let a, b, c, r, forms;
  do { a = 1 + Math.floor(rnd() * 7); b = 1 + Math.floor(rnd() * 7); c = 1 + Math.floor(rnd() * 7); r = a + b - c; forms = shuffle([0, 1, rnd() < .5 ? 0 : 1]); }
  while (r < 1 || r > 7 || c === a || c === b || !uniq("be-4", [a, b, c].join()));
  const show = (v, f) => f ? FR8[v] : DES8[v];
  const o = opsi(r, [a + b + c, r + 1, r - 1, r + 2, r - 2, a + b - 2 * c].filter(v => v >= 1 && v <= 12), pos, 1, v => frac(v, 8));
  const kata = (v, f) => f ? `${FR8[v]} = <b>${v}/8</b>` : `${DES8[v]} = <b>${v}/8</b>`;
  return { teks: `${show(a, forms[0])} + ${show(b, forms[1])} − ${show(c, forms[2])} = ...`, ...o, cek: (a + b - c) / 8,
    langkah: [`Samakan semua jadi perdelapan: ${kata(a, forms[0])}, ${kata(b, forms[1])}, ${kata(c, forms[2])}.`,
      `Hitung pembilangnya: ${a} + ${b} − ${c} = ${r} → <b>${r}/8</b>.`,
      `Sederhanakan: ${r}/8 = <b>${frac(r, 8)}</b>.`],
    vNum: true };
};

G["be-5"] = (i, pos) => {
  let base, a, n;
  do { base = [1000, 1000, 100, 1000][i % 4]; a = pick(base === 100 ? [1, 2, 3, 5] : [1, 2, 5]); n = 12 + Math.floor(rnd() * 88); }
  while (n % 10 === 0 || !uniq("be-5", [base, a, n].join()));
  const x = base - a, ans = base * n - a * n;
  const traps = [base * n - a, base * n - 10 * a * n, base * n + a * n, base * n - a * n - 10 * a, base * n - a * n + 10 * a, base * n - a * (n + 1)].filter(v => v > 0);
  const o = opsi(ans, traps, pos, 10 * a);
  return { teks: `${fmt(x)} × ${n} = ...`, ...o, cek: x * n,
    langkah: [`${fmt(x)} = ${fmt(base)} − ${a}.`, `(${fmt(base)} − ${a}) × ${n} = ${fmt(base * n)} − ${fmt(a * n)}.`, `= <b>${fmt(ans)}</b>.`] };
};

G["be-6"] = (i, pos) => {
  let p, n, d, N;
  const keys = Object.keys(PERSEN2);
  do { p = keys[i % keys.length]; [n, d] = PERSEN2[p]; N = d * (2 + Math.floor(rnd() * 23)); } while (N < 16 || N > 400 || !uniq("be-6", p + N));
  const ans = N / d * n;
  const traps = [N / d, N / d * (n - 1), N / d * (n + 1), Math.round(N * pVal(p) / 10) * 10, N - ans].filter(v => v > 0 && Number.isInteger(v));
  const o = opsi(ans, traps, pos, Math.max(1, N / d));
  return { teks: `${p} × ${fmt(N)} = ...`, ...o, cek: Math.round(pVal(p) * N * 1e6) / 1e6,
    langkah: [`${p} = <b>${n}/${d}</b>.`, `${fmt(N)} : ${d} = ${fmt(N / d)}.`, `${fmt(N / d)} × ${n} = <b>${fmt(ans)}</b>.`] };
};

G["be-7"] = (i, pos) => {
  let N, k, d;
  do { if (i % 4 === 3) { d = 4; k = 3 + Math.floor(rnd() * 30); N = 4 * k; } else { d = 8; k = 2 + Math.floor(rnd() * 24); N = 8 * k; } } while (!uniq("be-7", d + "," + N));
  const tag = d === 8 ? 125 : 25, ans = tag * N;
  const traps = [ans - tag * 2, ans + tag * 2, ans - 1000, ans + 1000, ans / 10, ans - 500, ans + 500].filter(v => v > 0 && Number.isInteger(v));
  const o = opsi(ans, traps, pos, d === 8 ? 250 : 100);
  return { teks: `${tag} × ${N} = ...`, ...o, cek: tag * N,
    langkah: d === 8
      ? [`125 = 1.000 : 8, jadi 125 × ${N} = ${N} : 8 × 1.000.`, `${N} : 8 = ${k}.`, `${k} × 1.000 = <b>${fmt(ans)}</b>.`]
      : [`25 = 100 : 4, jadi 25 × ${N} = ${N} : 4 × 100.`, `${N} : 4 = ${k}.`, `${k} × 100 = <b>${fmt(ans)}</b>.`] };
};

G["be-8"] = (i, pos) => {
  const SETS = [[2, 3, 4, 6, 12], [2, 4, 5, 10, 20], [3, 4, 6, 8, 12, 24]];
  let A, num, den;
  do {
    const S = SETS[i % 3];
    A = [0, 1, 2].map(() => { const d = pick(S); return [1 + Math.floor(rnd() * (d - 1)), d]; });
    if (A.some(([n, d]) => gcd(n, d) !== 1) || new Set(A.map(x => x[1])).size < 2) { num = -1; continue; }
    den = A.reduce((l, [, d]) => l * d / gcd(l, d), 1);
    num = A[0][0] * den / A[0][1] + A[1][0] * den / A[1][1] - A[2][0] * den / A[2][1];
  } while (num <= 0 || num >= den * 2 || !uniq("be-8", JSON.stringify(A)));
  const val = num / den;
  const wrong = [(A[0][0] + A[1][0] - A[2][0]) / (A[0][1] + A[1][1] - A[2][1]), (num + 1) / den, (num - 1) / den, (num + 2) / den, (num - 2) / den, (num + 2 * A[2][0] * den / A[2][1]) / den]
    .filter(v => v > 0 && v < 3);
  // opsi pecahan: simpan sebagai [n, den]
  const key = v => Math.round(v * den * 1e6) / 1e6;
  const o = opsi(num, wrong.map(v => key(v)).filter(Number.isInteger), pos, 1, v => frac(v, den));
  const kpk = den;
  return { teks: `${A[0][0]}/${A[0][1]} + ${A[1][0]}/${A[1][1]} − ${A[2][0]}/${A[2][1]} = ...`, ...o, cek: val,
    langkah: [`KPK dari ${[...new Set(A.map(x => x[1]))].join(", ")} adalah <b>${kpk}</b>.`,
      A.map(([n, d]) => `${n}/${d} = ${n * kpk / d}/${kpk}`).join(" · ") + ".",
      `${A[0][0] * kpk / A[0][1]} + ${A[1][0] * kpk / A[1][1]} − ${A[2][0] * kpk / A[2][1]} = ${num} → ${num}/${kpk}${gcd(num, kpk) > 1 ? " = " : ""}<b>${gcd(num, kpk) > 1 ? frac(num, kpk) : ""}</b>`.replace("<b></b>", "") + (gcd(num, kpk) > 1 ? "." : " (sudah paling sederhana)."),
    ], vNum: true };
};

const KUBIK = [0, 1, 8, 27, 64, 125, 216, 343, 512, 729];
G["be-9"] = (i, pos) => {
  let n;
  do { n = 11 + Math.floor(rnd() * 89); } while (n % 10 === 0 || !uniq("be-9", n));
  const C = n * n * n, s = String(C), depan = Math.floor(C / 1000), sat = C % 10, pul = Math.floor(n / 10);
  const traps = [n + 10, n - 10, n + 1, n - 1, 10 * pul + sat, n + 2, n - 2].filter(v => v > 0 && v < 100);
  const o = opsi(n, traps, pos, 1);
  const kk = KUBIK.map((c, j) => [c, j]).filter(([c]) => c <= depan).pop();
  return { teks: `∛${fmt(C)} = ...`, ...o, cek: Math.round(Math.cbrt(C)),
    langkah: [`Lihat angka satuan: ${sat}. Pangkat tiga yang berakhiran ${sat} adalah ${n % 10}³ → akar berakhiran <b>${n % 10}</b>.`,
      `Abaikan tiga digit terakhir (${s.slice(-3)}), sisa digit depan: <b>${fmt(depan)}</b>. Pangkat tiga terbesar yang ≤ ${fmt(depan)}: ${kk[1]}³ = ${kk[0]} → puluhan <b>${kk[1]}</b>.`,
      `Gabungkan: <b>${n}</b>.`] };
};

G["be-10"] = (i, pos) => {
  let a, b, c, ans;
  do {
    a = 5 * (1 + Math.floor(rnd() * 19)); b = 1 + Math.floor(rnd() * 9); c = pick([1, 2, 3, 4, 5, 6, 8, 12, 15, 20, 25, 30]);
    ans = a * b / (10 * c);
  } while (!Number.isInteger(ans * 10) || ans <= 0 || ans > 200 || a % 10 === 0 && a === 10 * c || !uniq("be-10", [a, b, c].join()));
  // a/100 × b/10 : c/100
  const A = fmt(a / 100), B = fmt(b / 10), Cc = fmt(c / 100), prod = a * b / 1000;
  const traps = [ans / 10, ans * 10, ans / 100, ans * 100, ans / 1000, ans * 1000].filter(v => v > 0 && v <= 100000);
  const o = opsi(Math.round(ans * 10) / 10, traps.map(v => Math.round(v * 1e4) / 1e4), pos, Math.max(0.1, ans));
  return { teks: `${A} × ${B} : ${Cc} = ...`, ...o, cek: a / 100 * (b / 10) / (c / 100),
    langkah: [`${A} × ${B}: ${a} × ${b} = ${a * b}. Ada 2 + 1 = 3 digit desimal → <b>${fmt(prod)}</b>.`,
      `${fmt(prod)} : ${Cc}: geser koma 2 langkah pada keduanya → ${fmt(prod * 100)} : ${c}.`,
      `${fmt(prod * 100)} : ${c} = <b>${fmt(ans)}</b>.`] };
};

G["be-11"] = (i, pos) => {
  let m, d, flip;
  do { m = pick([20, 30, 40, 50, 60, 70, 80, 90, 100, 100, 150, 200]); d = 1 + Math.floor(rnd() * 5); flip = i % 3 === 0; } while (!uniq("be-11", [m, d, flip].join()));
  const a = flip ? m - d : m + d, b = flip ? m + d : m - d, ans = (a - b) * (a + b);
  const traps = [-ans, (a - b) * 100, (a - b) * (a + b) / 2, (a - b) * (a - b), ans + (a > b ? -4 : 4) * d].filter(v => v !== 0);
  const o = opsi(ans, traps, pos, Math.abs(2 * (a + b) / 10) || 10);
  return { teks: `${a}² − ${b}² = ...`, ...o, cek: a * a - b * b,
    langkah: [`Pakai a² − b² = (a − b)(a + b), dengan a = ${a}, b = ${b}.`, `(${a} − ${b}) = ${fmt(a - b)} dan (${a} + ${b}) = ${a + b}.`, `${fmt(a - b)} × ${a + b} = <b>${fmt(ans)}</b>.`] };
};

const PB = { "10%": [1, 10], "20%": [1, 5], "25%": [1, 4], "40%": [2, 5], "50%": [1, 2], "60%": [3, 5], "75%": [3, 4], "80%": [4, 5] };
G["be-12"] = (i, pos) => {
  let p, q, N, mid, ans;
  const keys = Object.keys(PB);
  do {
    p = pick(keys); q = pick(keys); N = pick([200, 240, 300, 400, 480, 500, 600, 800, 900, 1000, 1200, 1500, 1600, 2000]);
    mid = N * PB[q][0] / PB[q][1]; ans = mid * PB[p][0] / PB[p][1];
  } while (p === q || !Number.isInteger(mid) || !Number.isInteger(ans) || !uniq("be-12", p + q + N));
  const sum = N * (pVal(p) + pVal(q));
  const traps = [mid, sum, N * pVal(p), N * (pVal(p) + pVal(q) - 1 > 0 ? 0 : pVal(q) - pVal(p))].map(v => Math.round(v)).filter(v => v > 0);
  const o = opsi(ans, traps, pos, Math.max(5, Math.round(ans / 5 / 5) * 5));
  return { teks: `${p} dari ${q} dari ${fmt(N)} = ...`, ...o, cek: Math.round(pVal(p) * pVal(q) * N * 1e6) / 1e6,
    langkah: [`${q} dari ${fmt(N)} = ${PB[q][0]}/${PB[q][1]} × ${fmt(N)} = ${fmt(mid)}.`, `${p} dari ${fmt(mid)} = ${PB[p][0]}/${PB[p][1]} × ${fmt(mid)} = <b>${fmt(ans)}</b>.`] };
};

G["be-13"] = (i, pos) => {
  let x, y, form;
  do {
    form = i % 2;
    if (form === 0) { const k = 1 + Math.floor(rnd() * 6), base = pick([50, 100, 100, 200]); x = base + k; y = base - k; }
    else { x = 12 + Math.floor(rnd() * 80); y = 11 + Math.floor(rnd() * 80); }
  } while (x === y || (form === 1 && (y + (100 - y) === 100) && (y < 11 || y > 89)) || !uniq("be-13", [form, x, y].join()));
  if (form === 0) {
    const ans = y * (x - y);
    const traps = [x - y, x * (x - y), y * (x - y + 1), ans + y, ans - y, (x - y) * (x - y)].filter(v => v > 0);
    const o = opsi(ans, traps, pos, y);
    return { teks: `${x} × ${y} − ${y}² = ...`, ...o, cek: x * y - y * y,
      langkah: [`Tulis ${y}² sebagai ${y} × ${y}.`, `${x} × ${y} − ${y} × ${y} = ${y} × (${x} − ${y}).`, `= ${y} × ${x - y} = <b>${fmt(ans)}</b>.`] };
  }
  const c = 100 - y, ans = x * 100;
  const traps = [ans - x, ans + x, ans - 100, ans + 100, ans - 10 * x, x * y + c].filter(v => v > 0);
  const o = opsi(ans, traps, pos, 100);
  return { teks: `${x} × ${y} + ${x} × ${c} = ...`, ...o, cek: x * y + x * c,
    langkah: [`${x} muncul di kedua suku, jadi keluarkan: ${x} × (${y} + ${c}).`, `${y} + ${c} = 100.`, `${x} × 100 = <b>${fmt(ans)}</b>.`] };
};

// ---------- cara mengingat & trik cepat ----------
const TEKS = {
  "be-1": {
    ingat: ["<b>12,5% = 1/8 = sepotong pizza.</b> Pizza biasanya dipotong 8, jadi 12,5% artinya ambil 1 potong dari 8.",
      "<b>25% = 1/4 = uang Rp25.000 dari Rp100.000.</b> Empat lembar 25 ribu jadi 100 ribu.",
      "<b>20% = 1/5 = jari satu tangan.</b> 1 jari dari 5 jari = 20%.",
      "<b>5% = setengah dari 10%.</b> Hitung 10% dulu (geser koma), lalu bagi 2."],
    cepat: ["<b>10% = geser koma satu langkah ke kiri:</b> 10% × 480 = 48. Dari sini 5% = 24, 20% = 96, 2,5% = 12.",
      "<b>12,5% = bagi 2 tiga kali:</b> 480 → 240 → 120 → 60. Lebih mudah daripada langsung bagi 8.",
      "<b>Coret cepat:</b> jawaban x% selalu lebih kecil dari angkanya kalau x &lt; 100. Opsi 10% (misalnya 48) sering dipasang sebagai jebakan."]
  },
  "be-2": {
    ingat: ["<b>Kali = tambah, bagi = kurang.</b> Seperti tangga: dikali naik beberapa anak tangga, dibagi turun lagi.",
      "<b>Pangkat 2 hafalan:</b> 2, 4, 8, 16, 32, 64, 128, 256, 512, 1.024. Ini berguna untuk banyak soal."],
    cepat: ["<b>Hitung pangkatnya dulu, angkanya belakangan:</b> m + n − k, baru ubah jadi angka satu kali di akhir.",
      "<b>Pangkat 10:</b> 10ⁿ = 1 diikuti n nol, jadi 10⁴ = 10.000."]
  },
  "be-3": {
    ingat: ["<b>Berakhiran 25 → akarnya berakhiran 5.</b> Angka depannya hasil kali dua angka berurutan: 12 = 3 × 4, jadi √1.225 = 35.",
      "<b>Kuadrat 1–15 wajib hafal:</b> 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225."],
    cepat: ["<b>Trik kuadrat angka berakhiran 5:</b> 65² → 6 × 7 = 42, lalu tempel 25 → 4.225.",
      "<b>Coret dari angka satuan:</b> akar berakhiran 5 → jawaban = ...5 + y². Cek satuan opsi dulu sebelum menghitung penuh."]
  },
  "be-4": {
    ingat: ["<b>Perdelapan = 0,125 kali berapa:</b> 1/8 = 0,125 · 2/8 = 0,25 · 3/8 = 0,375 · 4/8 = 0,5 · 5/8 = 0,625 · 6/8 = 0,75 · 7/8 = 0,875.",
      "<b>Uang receh:</b> 0,125 seperti Rp125. Delapan koin Rp125 = Rp1.000."],
    cepat: ["<b>Ubah semua ke \"berapa per delapan\":</b> cukup hitung pembilangnya (angka atas), penyebut tetap 8.",
      "<b>Cek desimal:</b> kalau semua sudah jadi desimal, jumlahkan biasa lalu ubah hasilnya ke pecahan."]
  },
  "be-5": {
    ingat: ["<b>999 = 1.000 kurang 1, 98 = 100 kurang 2.</b> Angka yang \"hampir bulat\" selalu dibulatkan dulu, lalu kurangi sisanya.",
      "<b>Belanja Rp9.990:</b> bayar Rp10.000, dapat kembalian Rp10. Cara pikirnya sama."],
    cepat: ["<b>999 × n = n ribu − n:</b> 999 × 37 = 37.000 − 37 = 36.963.",
      "<b>Coret cepat:</b> hasilnya pasti sedikit di bawah angka bulat (n × 1.000). Opsi yang di atasnya pasti salah."]
  },
  "be-6": {
    ingat: ["<b>Keluarga perdelapan:</b> 12,5% = 1/8, 37,5% = 3/8, 62,5% = 5/8, 87,5% = 7/8. Polanya: setiap 1/8 bertambah 12,5%.",
      "<b>Keluarga perlima:</b> 20%, 40%, 60%, 80% = 1/5, 2/5, 3/5, 4/5."],
    cepat: ["<b>Bagi dulu, baru kali:</b> 62,5% × 48 → 48 : 8 = 6 → 6 × 5 = 30. Angkanya tetap kecil.",
      "<b>87,5% = 100% − 12,5%:</b> 87,5% × 64 = 64 − 8 = 56. Sama halnya dengan 75% = 100% − 25%."]
  },
  "be-7": {
    ingat: ["<b>125 × 8 = 1.000.</b> Bayangkan 8 bungkus isi 125 = 1.000 butir.",
      "<b>25 × 4 = 100.</b> Empat koin Rp25 jadi Rp100."],
    cepat: ["<b>125 × n = n : 8 × 1.000.</b> 125 × 72 → 72 : 8 = 9 → 9.000.",
      "<b>25 × n = n : 4 × 100.</b> 25 × 36 → 36 : 4 = 9 → 900."]
  },
  "be-8": {
    ingat: ["<b>Pecahan = potongan kue.</b> Supaya bisa dijumlah, potongannya harus seukuran dulu, yaitu penyebut disamakan (KPK).",
      "<b>Hafalan 1/12:</b> 1/2 = 6/12, 1/3 = 4/12, 1/4 = 3/12, 1/6 = 2/12."],
    cepat: ["<b>KPK cepat:</b> ambil penyebut terbesar, lalu cek kelipatannya (12, 24, ...) sampai semua penyebut bisa membagi.",
      "<b>Taksir dulu:</b> ubah tiap pecahan ke desimal kasar (2/3 ≈ 0,67) untuk mencoret opsi yang jauh."]
  },
  "be-9": {
    ingat: ["<b>Satuan kubik:</b> 0↔0, 1↔1, 4↔4, 5↔5, 6↔6, 9↔9 (tetap). 2↔8 dan 3↔7 (bertukar).",
      "<b>Kubik 1–10:</b> 1, 8, 27, 64, 125, 216, 343, 512, 729, 1.000."],
    cepat: ["<b>Dua langkah saja:</b> satuan dari angka terakhir, puluhan dari angka di depan tiga digit terakhir.",
      "<b>Coret cepat:</b> setelah tahu angka satuannya, biasanya hanya satu opsi yang cocok."]
  },
  "be-10": {
    ingat: ["<b>Kali desimal:</b> hitung seperti bilangan bulat, lalu hitung jumlah angka di belakang koma.",
      "<b>Bagi desimal:</b> geser koma pembagi sampai jadi bilangan bulat, dan geser koma yang dibagi dengan jumlah yang sama."],
    cepat: ["<b>Ubah ke bilangan bulat sekaligus:</b> 0,15 × 0,4 : 0,02 = (15 × 4 : 2) lalu atur komanya: 30 dengan koma dihitung terpisah.",
      "<b>Taksir besarnya:</b> 0,06 : 0,02 → \"berapa kali 0,02 masuk ke 0,06\" = 3. Opsi seperti 0,3 atau 30 hanya beda posisi koma."]
  },
  "be-11": {
    ingat: ["<b>a² − b² = (a − b)(a + b).</b> Selisih kali jumlah.",
      "<b>Urutan penting:</b> kalau yang dikurangi lebih besar (48² − 52²), hasilnya negatif."],
    cepat: ["<b>Angka mengapit angka bulat:</b> 48 dan 52 mengapit 50 → jumlahnya 100. Tinggal kali selisihnya.",
      "<b>Coret cepat:</b> cek tanda dulu (positif/negatif), baru besarnya."]
  },
  "be-12": {
    ingat: ["<b>\"Dari\" = kali.</b> 25% dari 40% = 1/4 × 2/5.",
      "<b>Diskon bertingkat:</b> diskon 50% + 20% bukan 70%, karena diskon kedua dihitung dari harga yang sudah turun."],
    cepat: ["<b>Ubah ke pecahan lalu coret:</b> 1/4 × 2/5 × 600 = 600/10 = 60.",
      "<b>Urutan bebas:</b> pilih yang paling gampang dihitung duluan."]
  },
  "be-13": {
    ingat: ["<b>Cari angka yang muncul dua kali</b>, lalu keluarkan (faktorkan).",
      "<b>Seperti belanja:</b> 47 buku harga 63 + 47 buku harga 37 = 47 buku harga 100."],
    cepat: ["<b>x × y − y² = y × (x − y).</b> 101 × 99 − 99² = 99 × 2 = 198.",
      "<b>Cari pasangan yang jadi 100:</b> 63 + 37 = 100, jadi 47 × 63 + 47 × 37 = 4.700."]
  },
};

// ---------- bangun & cek ----------
const src = fs.readFileSync(FILE, "utf8");
const data = JSON.parse(src);
const hasil = {};
let total = 0;
for (const id of Object.keys(G)) {
  const s = data.soal.find(x => x.id === id);
  if (!s) throw new Error("soal tidak ada: " + id);
  const posisi = shuffle([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4]);
  const vars = [];
  for (let i = 0; i < 20; i++) {
    let v;
    let coba = 0;
    do { v = G[id](i, posisi[i]); if (++coba > 500) throw new Error(`${id} #${i}: gagal membuat soal`); } while (v.jawab !== posisi[i] || v.teks === s.teks || vars.some(x => x.teks === v.teks) || v.teks === (s.contoh && s.contoh.teks));
    // cek: nilai kunci = hasil hitung ulang, opsi unik, jawab sesuai posisi
    const kunci = v.nilai[v.jawab];
    const target = id === "be-4" ? v.cek * 8 : id === "be-8" ? null : v.cek;
    if (id === "be-8") { const [n, d] = v.opsi[v.jawab].split("/").map(Number); if (Math.abs((d ? n / d : n) - v.cek) > 1e-9) throw new Error(`${id} #${i}: kunci salah ${v.teks}`); }
    else if (Math.abs(kunci - target) > 1e-9) throw new Error(`${id} #${i}: kunci ${kunci} ≠ ${target} (${v.teks})`);
    if (kunci > 0 && v.nilai.some(x => x <= 0)) throw new Error(`${id} #${i}: opsi tidak positif ${v.opsi}`);
    if (new Set(v.opsi).size !== 5) throw new Error(`${id} #${i}: opsi kembar ${v.opsi}`);
    if (v.jawab !== posisi[i]) throw new Error(`${id} #${i}: posisi ${v.jawab} ≠ ${posisi[i]}`);
    vars.push({ teks: v.teks, opsi: v.opsi, jawab: v.jawab, langkah: v.langkah });
  }
  if (new Set(vars.map(v => v.teks)).size !== 20 || vars.some(v => v.teks === s.teks)) throw new Error(id + ": ada soal kembar");
  hasil[id] = { ingat: TEKS[id].ingat, cepat: TEKS[id].cepat, variasi: vars };
  total += vars.length;
}

// sisipkan sebagai teks sebelum baris "skd" setiap soal (format lain tidak berubah)
let out = src;
for (const id of Object.keys(hasil)) {
  const start = out.indexOf(`"id": "${id}"`);
  const end = out.indexOf(`\n    }`, start);
  let block = out.slice(start, end);
  if (/"variasi":|"ingat":|"cepat":/.test(block)) throw new Error(id + ": sudah punya variasi/ingat/cepat, hapus dulu jika ingin membuat ulang");
  const m = block.match(/\n      "skd": /);
  if (!m) throw new Error(id + ": baris skd tidak ditemukan");
  const ins = Object.entries(hasil[id]).map(([k, v]) => `      "${k}": ` + JSON.stringify(v, null, 2).replace(/\n/g, "\n      ") + ",").join("\n");
  block = block.slice(0, m.index) + "\n" + ins + block.slice(m.index);
  out = out.slice(0, start) + block + out.slice(end);
}
const cek = JSON.parse(out);
for (const id of Object.keys(hasil)) if (JSON.stringify(cek.soal.find(x => x.id === id).variasi) !== JSON.stringify(hasil[id].variasi)) throw new Error("sisip gagal " + id);
fs.writeFileSync(FILE, out);
console.log(`OK: ${total} soal lain untuk ${Object.keys(hasil).length} soal Berhitung Cepat, kunci sudah dicek.`);
