// Soal lain untuk ana-3 (jadwal 4 kegiatan pada 4 hari berurutan, opsi E "Tidak dapat ditentukan").
"use strict";
const S = require("./_slot");
const induk = require("./_induk.js")("ana-3");

const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
const KONTEKS = [
  { nama: ["Humas", "Pemasaran", "Hukum", "Logistik", "Perencanaan", "Produksi", "Pengadaan"],
    S: x => `Divisi ${x}`, ref: x => `divisi ${x}`, P: "rapat", noun: "Divisi",
    intro: (E, rg) => `Empat divisi (${E.join(", ")}) mengadakan rapat pada ${rg}, satu divisi per hari.` },
  { nama: ["Melati", "Mawar", "Anggrek", "Kenanga", "Dahlia", "Teratai"],
    S: x => `Kelompok ${x}`, ref: x => `kelompok ${x}`, P: "presentasi", noun: "Kelompok",
    intro: (E, rg) => `Empat kelompok (${E.join(", ")}) mendapat jadwal presentasi pada ${rg}, satu kelompok per hari.` },
  { nama: ["Komunikasi", "Kepemimpinan", "Etika", "Statistik", "Kearsipan", "Pelayanan Publik"],
    S: x => `Materi ${x}`, ref: x => `materi ${x}`, P: "diberikan", noun: "Materi",
    intro: (E, rg) => `Empat materi pelatihan (${E.join(", ")}) diberikan pada ${rg}, satu materi per hari.` },
  { nama: ["Matematika", "Bahasa Indonesia", "IPA", "IPS", "Bahasa Inggris", "PKn"],
    S: x => `Ujian ${x}`, ref: x => `ujian ${x}`, P: "dilaksanakan", noun: "Ujian",
    intro: (E, rg) => `Empat ujian (${E.join(", ")}) dilaksanakan pada ${rg}, satu ujian per hari.` },
  { nama: ["Bandung", "Semarang", "Malang", "Medan", "Makassar", "Palembang"],
    S: x => `Cabang ${x}`, ref: x => `cabang ${x}`, P: "dikunjungi", noun: "Cabang",
    intro: (E, rg) => `Seorang pengawas mengunjungi empat kantor cabang (${E.join(", ")}) pada ${rg}, satu cabang per hari.` },
];

function makeTheme(r, i) {
  const k = KONTEKS[(i + Math.floor(r() * 2)) % KONTEKS.length];
  const start = r() < 0.65 ? 0 : 1;
  const days = HARI.slice(start, start + 4);
  const E = S.shuffle(r, k.nama).slice(0, 4);
  const rg = `${days[0]}–${days[3]}`;
  const T = S.dayTheme({
    days, S: k.S, ref: k.ref, P: k.P,
    intro: E => k.intro(E, rg),
    whoQ: d => `${k.noun} yang ${k.P} hari ${d} adalah ...`,
  });
  return { T, E };
}

module.exports = () => S.buildVariants({
  id: "ana-3", seed: 303, n: 4, kinds: ["whereIs", "whoAt"], tdd: true, tddCount: 3,
  minC: 3, maxC: 5, maxFix: 1, makeTheme, indukTeks: [induk.teks, induk.contoh.teks],
});

if (require.main === module) console.log(JSON.stringify(module.exports(), null, 1));
