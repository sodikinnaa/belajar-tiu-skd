#!/usr/bin/env node
// Membuat "kuisTabel" untuk soal be-1 (Persen cepat): pilihan ganda dari "Tabel persen lengkap".
// Satu soal per baris tabel, jenis pertanyaan bergiliran (persen→pecahan, pecahan→persen,
// desimal→persen, persen dari 240, cara cepat). Pengecoh diambil dari baris tetangga di kolom yang sama.
// Jalankan: node scripts/buat-kuis-tabel-persen.js  (aman diulang: kuisTabel lama diganti)
// File JSON diubah dengan menyisipkan teks, supaya format soal lain tidak ikut berubah.
const fs = require("fs");
const path = require("path");
const FILE = path.join(__dirname, "..", "latihan-tiu", "data", "bank-soal.json");
const ID = "be-1";

let seed = 20261202;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

let text = fs.readFileSync(FILE, "utf8");
const data = JSON.parse(text);
const s = data.soal.find(x => x.id === ID);
const T = s.tabel.find(t => t.judul === "Tabel persen lengkap");
const rows = T.baris; // [persen, pecahan, desimal, cara cepat, contoh dari 240]

const JENIS = [
  { teks: r => `${r[0]} = ... (dalam pecahan paling sederhana)`, kol: 1 },
  { teks: r => `Pecahan ${r[1]} sama dengan ...`, kol: 0 },
  { teks: r => `Desimal ${r[2]} sama dengan ...`, kol: 0 },
  { teks: r => `${r[0]} dari 240 = ...`, kol: 4 },
  { teks: r => `Cara cepat menghitung ${r[0]} dari suatu angka adalah ...`, kol: 3 }
];

// Pengecoh: nilai unik dari baris terdekat (selang-seling atas/bawah) di kolom yang sama.
function pengecoh(i, kol) {
  const ans = rows[i][kol], out = [];
  for (let d = 1; out.length < 4 && d < rows.length; d++)
    for (const j of [i - d, i + d]) {
      if (j < 0 || j >= rows.length || out.length >= 4) continue;
      const v = rows[j][kol];
      if (v !== ans && !out.includes(v)) out.push(v);
    }
  return out;
}

const kuis = shuffle(rows.map((r, i) => {
  const j = JENIS[i % JENIS.length];
  const ans = r[j.kol], opsi = shuffle([ans, ...pengecoh(i, j.kol)]);
  return {
    teks: j.teks(r),
    opsi,
    jawab: opsi.indexOf(ans),
    langkah: [
      `${r[0]} = <b>${r[1]}</b> = ${r[2]} (desimal).`,
      `Cara cepat: ${r[3]}.`,
      `Contoh: ${r[0]} dari 240 = <b>${r[4]}</b>.`
    ]
  };
}));

// Cek ulang: jawaban benar sesuai baris tabel, opsi unik, 5 pilihan.
for (const q of kuis) {
  if (q.opsi.length !== 5 || new Set(q.opsi).size !== 5) throw new Error("opsi tidak unik: " + q.teks);
  const r = rows.find(r => q.langkah[0].startsWith(r[0] + " "));
  if (!r.includes(q.opsi[q.jawab])) throw new Error("kunci salah: " + q.teks);
}

// Sisipkan sebelum "tabel" milik be-1 (hapus kuisTabel lama bila ada).
const start = text.indexOf(`"id": "${ID}"`);
const next = text.indexOf(`"id": "`, start + 5);
let blok = text.slice(start, next < 0 ? undefined : next);
blok = blok.replace(/\n {6}"kuisTabel": \[[\s\S]*?\n {6}\],/, "");
const ind = "      ";
const json = `${ind}"kuisTabel": [\n` + kuis.map(q => `${ind}  ${JSON.stringify(q)}`).join(",\n") + `\n${ind}],\n`;
blok = blok.replace(`\n${ind}"tabel": [`, `\n${json}${ind}"tabel": [`);
text = text.slice(0, start) + blok + (next < 0 ? "" : text.slice(next));
JSON.parse(text);
fs.writeFileSync(FILE, text);
console.log(`✓ ${kuis.length} soal kuis tabel persen ditulis ke ${ID}`);
