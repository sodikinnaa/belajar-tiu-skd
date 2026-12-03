// Soal lain ana-5: peringkat nilai/skor (lebih tinggi / lebih rendah), pertanyaan posisi ke-n.
"use strict";
const U = require("./_urutan");

// Jenis nilai bergiliran per variasi agar teks tidak monoton.
const JENIS = ["Nilai", "Skor", "Nilai", "Poin", "Skor"];
const jenis = i => JENIS[i % JENIS.length];
const INTRO = {
  Nilai: ["", "{N} peserta mengikuti tes TIU. ", "{N} siswa mengikuti ujian matematika. ", "{N} pegawai mengikuti tes kompetensi. "],
  Skor: ["", "{N} peserta mengikuti simulasi CAT. ", "{N} peserta mengikuti tes TIU. ", "{N} siswa mengikuti try out. "],
  Poin: ["", "{N} peserta mengikuti lomba cerdas cermat. ", "{N} pemain mengikuti turnamen catur. "],
};

module.exports = U.modulBanding({
  id: "ana-5", seed: 505, induk: require("./_induk.js")("ana-5"), tddOpsi: false,
  N: [5, 5, 5, 6, 5, 5, 6, 5, 5, 6, 5, 5, 6, 5, 5, 6, 5, 6, 5, 5],
  Q: ["atas2", "atas1", "bawah1", "atas2", "atas3", "bawah2", "atas1", "atas0", "bawah1", "atas3",
    "atas2", "bawah0", "bawah2", "atas1", "bawah1", "atas2", "atas2", "bawah1", "atas3", "bawah2"],
  intro: i => INTRO[jenis(i)],
  arti: "lebih tinggi",
  up: (a, b, i) => `${jenis(i)} ${a} lebih tinggi dari ${b}.`,
  down: (b, a, i) => `${jenis(i)} ${b} lebih rendah dari ${a}.`,
  merge: (x, atas, bawah, rng, i) => rng() < 0.5
    ? `${jenis(i)} ${x} lebih rendah dari ${atas} tetapi lebih tinggi dari ${bawah}.`
    : `${jenis(i)} ${x} lebih tinggi dari ${bawah} tetapi lebih rendah dari ${atas}.`,
  tanya: (arah, r, n, i) => {
    const kata = arah === "atas" ? "tertinggi" : "terendah";
    const label = r === 0 ? `${jenis(i)} ${kata}` : `${jenis(i)} ${kata} ${U.ORDINAL[r]}`;
    const teks = `Siapa yang ${jenis(i).toLowerCase()}nya ${r === 0 ? kata : kata + " " + U.ORDINAL[r]}?`;
    return { teks, label };
  },
});
