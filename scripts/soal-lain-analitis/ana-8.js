// Soal lain untuk ana-8 (jadwal piket 5 orang, Senin–Jumat, satu orang per hari).
"use strict";
const S = require("./_slot");
const induk = require("./_induk.js")("ana-8");

const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
const NAMA = ["Fajar", "Gita", "Hendra", "Intan", "Joko", "Kartika", "Lukman", "Maya", "Nanda", "Oki", "Putri", "Rizky",
  "Sari", "Taufik", "Wulan", "Yusuf", "Zahra", "Bayu", "Citra", "Dimas", "Laras", "Raka", "Tegar", "Vina", "Rudi", "Siti"];
const KONTEKS = [
  { P: "piket", intro: L => `${L} piket Senin–Jumat, masing-masing satu hari.` },
  { P: "piket", intro: L => `${L} mendapat jadwal piket kelas Senin–Jumat, masing-masing satu hari.` },
  { P: "berjaga", intro: L => `${L} bergiliran berjaga di perpustakaan Senin–Jumat, masing-masing satu hari.` },
  { P: "bertugas", intro: L => `${L} bergiliran bertugas di meja layanan Senin–Jumat, masing-masing satu hari.` },
];

function makeTheme(r, i) {
  const k = KONTEKS[i % KONTEKS.length];
  const E = S.shuffle(r, NAMA).slice(0, 5).sort();
  const T = S.dayTheme({
    days: DAYS, S: x => x, ref: x => x, P: k.P,
    intro: E => k.intro(S.daftar(E)),
    whoQ: d => `Siapa yang ${k.P} hari ${d}?`,
    whereQ: x => `${x} ${k.P} hari apa?`,
    relQ: t => `Siapa yang ${k.P} ${t}?`,
  });
  return { T, E };
}

module.exports = () => S.buildVariants({
  id: "ana-8", seed: 808, n: 5, kinds: ["whoAt", "whereIs", "whoAt", "prev", "whereIs", "next"],
  minC: 4, maxC: 6, maxFix: 1, minFix: 1, makeTheme, indukTeks: [induk.teks, induk.contoh.teks],
});

if (require.main === module) console.log(JSON.stringify(module.exports(), null, 1));
