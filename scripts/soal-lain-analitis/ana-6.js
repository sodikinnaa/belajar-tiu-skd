// Soal lain untuk ana-6 (tumpukan 5 benda, posisi 1 = paling bawah).
"use strict";
const S = require("./_slot");
const induk = require("./_induk.js")("ana-6");

// benda: kata benda + daftar nama; `ref` = cara menyebut dalam kalimat, `nm` = nama pendek (opsi & langkah)
const TEMA = [
  { kumpulan: "Lima buku pelajaran", tempat: "di atas meja", benda: "buku", sebut: x => `buku ${x}`,
    nama: ["Matematika", "Fisika", "Kimia", "Biologi", "Sejarah", "Geografi", "Ekonomi", "Sosiologi"] },
  { kumpulan: "Lima kardus", tempat: "di sudut gudang", benda: "kardus", sebut: x => `kardus ${x.toLowerCase()}`,
    nama: ["Merah", "Biru", "Hijau", "Kuning", "Putih", "Hitam", "Cokelat", "Ungu"] },
  { kumpulan: "Lima buku", tempat: "di rak", benda: "buku", sebut: x => `buku ${x}`,
    nama: ["F", "G", "H", "J", "K", "L", "M", "N", "R"] },
  { kumpulan: "Lima map berkas", tempat: "di meja kantor", benda: "map", sebut: x => `map ${x.toLowerCase()}`,
    nama: ["Merah", "Biru", "Hijau", "Kuning", "Oranye", "Abu-abu"] },
  { kumpulan: "Lima kamus", tempat: "di meja perpustakaan", benda: "kamus", sebut: x => `kamus ${x}`,
    nama: ["Inggris", "Arab", "Jepang", "Jerman", "Mandarin", "Prancis", "Belanda"] },
];
const POS = ["paling bawah", "di posisi ke-2 dari bawah", "tepat di tengah tumpukan", "di posisi ke-2 dari atas", "paling atas"];
const cap = s => s[0].toUpperCase() + s.slice(1);

function makeTheme(r, i) {
  const th = TEMA[(i + Math.floor(r() * 2)) % TEMA.length];
  const E = S.shuffle(r, th.nama).slice(0, 5).sort((a, b) => th.nama.indexOf(a) - th.nama.indexOf(b));
  const R = e => th.sebut(E[e]);
  const fromTop = r() < 0.4;
  const T = {
    intro: E => `${th.kumpulan}, yaitu ${S.daftar(E.map(th.sebut))}, ditumpuk ${th.tempat}.`,
    sent(c) {
      const A = cap(R(c.a)), Ab = R(c.a), B = c.b === undefined ? "" : R(c.b), Bc = cap(B || " ");
      switch (c.t) {
        case "fix": return `${A} berada ${POS[c.k]}.`;
        case "not": return `${A} tidak berada ${POS[c.k]}.`;
        case "next": return c.f ? `${Bc} tepat di bawah ${Ab}.` : `${A} tepat di atas ${B}.`;
        case "notNext": return c.f ? `${Bc} tidak tepat di bawah ${Ab}.` : `${A} tidak tepat di atas ${B}.`;
        case "adj": return `${A} berada tepat di atas atau tepat di bawah ${B}.`;
        case "notAdj": return `${A} tidak berada tepat di atas maupun tepat di bawah ${B}.`;
        case "before": return c.f ? `${Bc} berada di atas ${Ab}, tetapi tidak harus tepat di atasnya.` : `${A} berada di bawah ${B}, tetapi tidak harus tepat di bawahnya.`;
      }
    },
    q(q) {
      const Bd = cap(th.benda);
      if (q.t === "whoAt") {
        if (q.k === 0 || q.k === 4) return `${Bd} yang berada ${POS[q.k]} adalah ...`;
        return fromTop ? `${Bd} pada posisi ke-${5 - q.k} dari atas adalah ...` : `${Bd} pada posisi ke-${q.k + 1} dari bawah adalah ...`;
      }
      if (q.t === "prev") return `${Bd} yang tepat di bawah ${R(q.a)} adalah ...`;
      if (q.t === "next") return `${Bd} yang tepat di atas ${R(q.a)} adalah ...`;
      if (q.t === "between") return `${Bd} yang berada di antara ${R(q.a)} dan ${R(q.b)} adalah ...`;
    },
    qShort(q) {
      if (q.t === "whoAt") {
        if (q.k === 0 || q.k === 4) return cap(POS[q.k]);
        return fromTop ? `Posisi ke-${5 - q.k} dari atas = posisi ${q.k + 1} dari bawah` : `Posisi ke-${q.k + 1} dari bawah`;
      }
      if (q.t === "prev") return `Tepat di bawah ${R(q.a)}`;
      if (q.t === "next") return `Tepat di atas ${R(q.a)}`;
      if (q.t === "between") return `Di antara ${R(q.a)} dan ${R(q.b)}`;
    },
    setup: "Gambar tumpukan bernomor 1 (paling bawah) sampai 5 (paling atas).",
    slotName: k => `posisi ${k + 1}`,
    slotOpt: k => String(k + 1),
    assign: (e, k, E) => `${E[e]} = ${k + 1}`,
    order: (inv, E) => `Urutan bawah → atas: ${inv.map(e => E[e]).join(", ")}.`,
    orderShort: (inv, E) => inv.map(e => E[e]).join("–"),
  };
  return { T, E };
}

module.exports = () => S.buildVariants({
  id: "ana-6", seed: 606, n: 5, kinds: ["whoAt", "whoAt", "next", "whoAt", "prev", "between"],
  minC: 4, maxC: 6, maxFix: 2, fixFirst: true, makeTheme, indukTeks: [induk.teks, induk.contoh.teks],
});

if (require.main === module) console.log(JSON.stringify(module.exports(), null, 1));
