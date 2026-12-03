// Validasi latihan-tiu/data/bank-soal.json. Dipakai GitHub Actions sebelum deploy.
// Jalankan lokal: node scripts/validasi-soal.js
const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "..", "latihan-tiu", "data", "bank-soal.json");
const errors = [];
let data;
try {
  data = JSON.parse(fs.readFileSync(file, "utf8"));
} catch (e) {
  console.error("✗ bank-soal.json tidak bisa dibaca sebagai JSON:", e.message);
  process.exit(1);
}

const LEVEL = ["mudah", "sedang", "sulit"];
const FIG = { arrow: 1, poly: 1, dots: 1, corner: 1, kotak: 0 };
const kelompok = new Set((data.kelompok || []).map(k => k.id));
const topik = new Map((data.topik || []).map(t => [t.id, t]));
const ids = new Set();

for (const t of data.topik || []) {
  if (!kelompok.has(t.kelompok)) errors.push(`topik ${t.id}: kelompok "${t.kelompok}" tidak ada`);
}

function cekFigur(id, field, text) {
  for (const m of String(text).matchAll(/\[\[(\w+)([^\]]*)\]\]/g)) {
    const [, nama, rest] = m;
    const items = nama === "seq" || nama === "pair" ? rest.split("|").map(s => s.trim()).filter(Boolean) : [(nama + rest).trim()];
    if (nama === "pair" && items.length !== 3) errors.push(`${id} ${field}: [[pair]] harus berisi 3 gambar`);
    for (const it of items) {
      const [n, arg, opt] = it.split(/\s+/);
      if (!(n in FIG)) { errors.push(`${id} ${field}: kode gambar tidak dikenal "${it}"`); continue; }
      if (FIG[n] && (arg === undefined || isNaN(+arg))) errors.push(`${id} ${field}: "${it}" butuh angka`);
      if (opt && opt !== "penuh") errors.push(`${id} ${field}: "${it}" hanya mengenal opsi "penuh"`);
    }
  }
}

for (const s of data.soal || []) {
  const id = s.id || "(tanpa id)";
  if (!s.id) errors.push("ada soal tanpa id");
  if (ids.has(s.id)) errors.push(`${id}: id duplikat`);
  ids.add(s.id);
  if (!topik.has(s.topik)) errors.push(`${id}: topik "${s.topik}" tidak ada`);
  if (!LEVEL.includes(s.level)) errors.push(`${id}: level "${s.level}" tidak valid`);
  for (const f of ["judul", "teks", "ringkasan"]) if (!s[f]) errors.push(`${id}: field "${f}" kosong`);
  if (!Array.isArray(s.opsi) || s.opsi.length < 2 || s.opsi.length > 5) errors.push(`${id}: opsi harus 2–5 pilihan`);
  else if (!Number.isInteger(s.jawab) || s.jawab < 0 || s.jawab >= s.opsi.length) errors.push(`${id}: jawab=${s.jawab} di luar rentang opsi`);
  if (s.langkah !== undefined && !Array.isArray(s.langkah)) errors.push(`${id}: langkah harus berupa array`);
  for (const v of s.video || []) if (!/^https:\/\//.test(v.url || "")) errors.push(`${id}: url video harus https`);
  cekFigur(id, "teks", s.teks);
  (s.opsi || []).forEach((o, i) => cekFigur(id, `opsi ${"ABCDE"[i]}`, o));
  const cekContoh = (label, c) => {
    if (!c.teks) errors.push(`${id}: ${label}.teks kosong`);
    if (!Array.isArray(c.opsi) || c.opsi.length < 2 || c.opsi.length > 5) errors.push(`${id}: ${label}.opsi harus 2–5 pilihan`);
    else if (!Number.isInteger(c.jawab) || c.jawab < 0 || c.jawab >= c.opsi.length) errors.push(`${id}: ${label}.jawab=${c.jawab} di luar rentang opsi`);
    if (!Array.isArray(c.langkah) || !c.langkah.length) errors.push(`${id}: ${label}.langkah harus berupa array berisi langkah`);
    cekFigur(id, `${label}.teks`, c.teks);
    (c.opsi || []).forEach((o, i) => cekFigur(id, `${label}.opsi ${"ABCDE"[i]}`, o));
  };
  if (s.contoh !== undefined) cekContoh("contoh", s.contoh);
  for (const f of ["ingat", "cepat"]) if (s[f] !== undefined && (!Array.isArray(s[f]) || s[f].some(x => typeof x !== "string" || !x))) errors.push(`${id}: ${f} harus berupa array teks`);
  if (s.tabel !== undefined) {
    if (!Array.isArray(s.tabel)) errors.push(`${id}: tabel harus berupa array`);
    else s.tabel.forEach((t, i) => {
      if (!t.judul || !Array.isArray(t.kolom) || !t.kolom.length || !Array.isArray(t.baris) || !t.baris.length) errors.push(`${id}: tabel[${i}] butuh judul, kolom, dan baris`);
      else t.baris.forEach((b, j) => { if (!Array.isArray(b) || b.length !== t.kolom.length) errors.push(`${id}: tabel[${i}].baris[${j}] harus berisi ${t.kolom.length} sel`); });
      if (t.catatan !== undefined && !Array.isArray(t.catatan)) errors.push(`${id}: tabel[${i}].catatan harus berupa array`);
    });
  }
  if (s.skd !== undefined) {
    const k = s.skd;
    if (!["sering", "cukup", "jarang", "dasar"].includes(k.frekuensi)) errors.push(`${id}: skd.frekuensi harus sering/cukup/jarang/dasar`);
    if (!k.ringkas) errors.push(`${id}: skd.ringkas kosong`);
    for (const f of ["bentuk", "tips", "istilah", "hafalan"]) if (k[f] !== undefined && !Array.isArray(k[f])) errors.push(`${id}: skd.${f} harus berupa array`);
    (Array.isArray(k.istilah) ? k.istilah : []).forEach((x, i) => { if (!x.kata || !x.arti) errors.push(`${id}: skd.istilah[${i}] butuh kata dan arti`); });
    (Array.isArray(k.hafalan) ? k.hafalan : []).forEach((x, i) => { if (!x.judul || !Array.isArray(x.isi) || !x.isi.length) errors.push(`${id}: skd.hafalan[${i}] butuh judul dan isi`); });
  }
  if (s.variasi !== undefined) {
    if (!Array.isArray(s.variasi)) errors.push(`${id}: variasi harus berupa array`);
    else s.variasi.forEach((v, i) => cekContoh(`variasi[${i}]`, v));
  }
  if (s.generator !== undefined) {
    // Soal unlimited: generator harus dikenal dan 5.000 soal acaknya harus lolos cek ulang.
    if (s.generator !== "persen") errors.push(`${id}: generator "${s.generator}" tidak dikenal`);
    else if (!Array.isArray(s.tabel) || !s.tabel.length) errors.push(`${id}: generator persen butuh tabel[0]`);
    else {
      const G = require(path.join(__dirname, "..", "latihan-tiu", "gen-persen.js"));
      const R = G.baris(s.tabel[0].baris);
      if (R.length < 10) errors.push(`${id}: tabel persen hanya ${R.length} baris yang bisa dipakai generator`);
      let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      try {
        for (let i = 0; i < 5000; i++) { const q = G.buat(R, rnd), e = G.cek(q); if (e.length) { errors.push(`${id}: generator: ${q.teks} → ${e.join(", ")}`); break; } }
      } catch (e) { errors.push(`${id}: ${e.message}`); }
    }
  }
  if (s.kuisTabel !== undefined) {
    if (!Array.isArray(s.kuisTabel)) errors.push(`${id}: kuisTabel harus berupa array`);
    else s.kuisTabel.forEach((v, i) => cekContoh(`kuisTabel[${i}]`, v));
  }
}

// Kunci Serial Gambar dihitung ulang secara independen dari kode gambar (lihat cek-serial-gambar.js).
errors.push(...require(path.join(__dirname, "cek-serial-gambar.js")).cekSerialGambar(data));

const per = {};
for (const s of data.soal || []) per[s.topik] = (per[s.topik] || 0) + 1;

if (errors.length) {
  console.error(`✗ ${errors.length} masalah ditemukan:`);
  errors.forEach(e => console.error("  - " + e));
  process.exit(1);
}
console.log(`✓ bank-soal.json valid: ${data.soal.length} soal, ${topik.size} topik`);
for (const [t, n] of Object.entries(per)) console.log(`  ${t}: ${n}`);
