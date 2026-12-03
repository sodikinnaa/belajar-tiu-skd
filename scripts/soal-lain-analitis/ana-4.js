// Soal lain ana-4: urutan umur (perbandingan "lebih tua / lebih muda").
"use strict";
const U = require("./_urutan");

module.exports = U.modulBanding({
  id: "ana-4", seed: 404, induk: require("./_induk.js")("ana-4"), tddOpsi: true, tddIdx: [3, 10, 16],
  N: [4, 4, 5, 4, 4, 5, 4, 5, 4, 6, 4, 5, 4, 5, 6, 4, 5, 4, 5, 4],
  Q: ["atas0", "bawah0", "bawah1", "atas0", "atas1", "bawah0", "atas0", "bawah1", "bawah0", "atas2",
    "atas0", "atas1", "bawah0", "bawah2", "bawah1", "atas0", "bawah0", "atas1", "bawah0", "atas0"],
  intro: ["", "", "", "Dalam sebuah keluarga ada {n} saudara sepupu. ", "{N} anggota karang taruna dibandingkan umurnya. ",
    "{N} sahabat membandingkan umur mereka. ", "Ada {n} pegawai baru di sebuah kantor. "],
  arti: "lebih tua",
  up: (a, b) => `${a} lebih tua dari ${b}.`,
  down: (b, a) => `${b} lebih muda dari ${a}.`,
  merge: (x, atas, bawah, rng) => rng() < 0.5
    ? `${x} lebih muda dari ${atas} tetapi lebih tua dari ${bawah}.`
    : `${x} lebih tua dari ${bawah} tetapi lebih muda dari ${atas}.`,
  tanya: (arah, r) => {
    const kata = arah === "atas" ? "tua" : "muda";
    const label = r === 0 ? `Paling ${kata}` : `Ter${kata} ${U.ORDINAL[r]}`;
    return { teks: `Siapa yang ${label.toLowerCase()}?`, label };
  },
});
