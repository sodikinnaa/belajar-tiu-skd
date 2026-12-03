// Soal induk (ana-*) diambil langsung dari bank soal, tanpa field variasi.
const path = require("path");
const D = require(path.join(__dirname, "..", "..", "latihan-tiu", "data", "bank-soal.json"));
module.exports = id => {
  const s = D.soal.find(x => x.id === id);
  if (!s) throw new Error("soal induk tidak ditemukan: " + id);
  const { variasi, ...induk } = s;
  return induk;
};
