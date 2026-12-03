// Soal lain ana-1: urutan tinggi badan (perbandingan "lebih tinggi / lebih pendek").
"use strict";
const U = require("./_urutan");

module.exports = U.modulBanding({
  id: "ana-1", seed: 101, induk: require("./_induk.js")("ana-1"), tddOpsi: true, tddIdx: [5, 12, 17],
  N: [4, 4, 5, 4, 5, 4, 5, 4, 6, 4, 5, 4, 5, 5, 4, 6, 4, 5, 4, 5],
  Q: ["bawah0", "atas0", "atas1", "bawah1", "atas0", "bawah0", "atas2", "bawah0", "atas1", "atas0",
    "bawah1", "bawah0", "atas0", "atas2", "atas1", "bawah0", "bawah1", "atas0", "bawah0", "atas1"],
  intro: ["", "", "", "{N} anak mengukur tinggi badan. ", "Dalam satu kelompok ada {n} siswa. ",
    "{N} sahabat membandingkan tinggi badan. ", "{N} pemain basket dibandingkan tinggi badannya. "],
  arti: "lebih tinggi",
  up: (a, b) => `${a} lebih tinggi dari ${b}.`,
  down: (b, a) => `${b} lebih pendek dari ${a}.`,
  merge: (x, atas, bawah, rng) => rng() < 0.5
    ? `${x} lebih pendek dari ${atas} tetapi lebih tinggi dari ${bawah}.`
    : `${x} lebih tinggi dari ${bawah} tetapi lebih pendek dari ${atas}.`,
  tanya: (arah, r) => {
    const kata = arah === "atas" ? "tinggi" : "pendek";
    const label = r === 0 ? `Paling ${kata}` : `Ter${kata} ${U.ORDINAL[r]}`;
    return { teks: `Siapa yang ${label.toLowerCase()}?`, label };
  },
});
