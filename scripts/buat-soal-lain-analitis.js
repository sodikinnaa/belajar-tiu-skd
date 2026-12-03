#!/usr/bin/env node
// Membuat "soal lain" (variasi) untuk 11 soal topik Penalaran Analitis (ana-1 … ana-11).
// Tiap soal punya generator sendiri di scripts/soal-lain-analitis/<id>.js yang membangun soal dari
// spesifikasi batasan dan mengecek kuncinya dengan pemecah brute force (throw bila gagal).
// Jalankan: node scripts/buat-soal-lain-analitis.js
// File JSON diubah dengan menyisipkan teks (variasi lama diganti), supaya format soal lain tidak berubah.
const fs = require("fs");
const path = require("path");
const FILE = path.join(__dirname, "..", "latihan-tiu", "data", "bank-soal.json");
const src = fs.readFileSync(FILE, "utf8");
const D = JSON.parse(src);

const IDS = D.soal.filter(s => s.topik === "analitis").map(s => s.id);
const hasil = {};
for (const id of IDS) {
  const induk = D.soal.find(s => s.id === id);
  const V = require(path.join(__dirname, "soal-lain-analitis", id + ".js"))();
  const err = m => { throw new Error(`${id}: ${m}`); };
  if (!Array.isArray(V) || V.length !== 20) err(`harus 20 variasi, dapat ${V && V.length}`);
  const teksSet = new Set([induk.teks]);
  V.forEach((v, i) => {
    const e = m => err(`variasi[${i}] ${m}`);
    if (Object.keys(v).sort().join() !== "jawab,langkah,opsi,teks") e("field harus teks, opsi, jawab, langkah");
    if (typeof v.teks !== "string" || !v.teks.includes("<br>")) e("teks harus berisi <br> sebelum pertanyaan");
    if (teksSet.has(v.teks)) e("teks duplikat");
    teksSet.add(v.teks);
    if (!Array.isArray(v.opsi) || v.opsi.length !== 5 || new Set(v.opsi).size !== 5) e("opsi harus 5 dan unik");
    if (!Number.isInteger(v.jawab) || v.jawab < 0 || v.jawab > 4) e("jawab di luar rentang");
    if (!Array.isArray(v.langkah) || v.langkah.length < 2 || !v.langkah.some(l => l.includes("<b>"))) e("langkah kurang / tanpa <b>");
    if (/[<>]/.test(v.teks.replace(/<\/?b>|<br>/g, ""))) e("tanda < > harus ditulis &lt; &gt;");
  });
  hasil[id] = V;
}
const total = Object.values(hasil).reduce((a, v) => a + v.length, 0);

// ---------- sisipkan sebagai teks sebelum baris "skd" (variasi lama diganti) ----------
let out = src;
const ind = "      ";
for (const id of Object.keys(hasil)) {
  const start = out.indexOf(`"id": "${id}"`);
  const end = out.indexOf(`\n    }`, start);
  if (start < 0 || end < 0) throw new Error(id + ": blok tidak ditemukan");
  let block = out.slice(start, end);
  block = block.replace(/\n {6}"variasi": \[[\s\S]*?\n {6}\],/, "");
  if (/"variasi":/.test(block)) throw new Error(id + ": variasi lama tidak bisa dihapus");
  const m = block.match(/\n {6}"skd": /) || block.match(/\n {6}"teks": /);
  if (!m) throw new Error(id + ": baris skd/teks tidak ditemukan");
  const ins = `\n${ind}"variasi": [\n` + hasil[id].map(v => `${ind}  ${JSON.stringify(v)}`).join(",\n") + `\n${ind}],`;
  block = block.slice(0, m.index) + ins + block.slice(m.index);
  out = out.slice(0, start) + block + out.slice(end);
}
const cek = JSON.parse(out);
for (const id of Object.keys(hasil)) if (JSON.stringify(cek.soal.find(x => x.id === id).variasi) !== JSON.stringify(hasil[id])) throw new Error("sisip gagal " + id);
fs.writeFileSync(FILE, out);
const sebaran = id => [0, 1, 2, 3, 4].map(k => "ABCDE"[k] + hasil[id].filter(v => v.jawab === k).length).join(" ");
console.log(`OK: ${total} soal lain Penalaran Analitis, kunci sudah dicek pemecah brute force.`);
for (const id of Object.keys(hasil)) console.log(`  ${id}: ${hasil[id].length} (${sebaran(id)})`);
