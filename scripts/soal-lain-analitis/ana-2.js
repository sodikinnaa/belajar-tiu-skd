// Soal lain untuk ana-2 (duduk berjajar 5 orang, kiri → kanan).
"use strict";
const S = require("./_slot");
const induk = require("./_induk.js")("ana-2");

const NAMA = ["Fajar", "Gita", "Hendra", "Intan", "Joko", "Kartika", "Lukman", "Maya", "Nanda", "Oki", "Putri", "Rizky",
  "Sari", "Taufik", "Wulan", "Yusuf", "Zahra", "Bayu", "Citra", "Dimas", "Laras", "Raka", "Tegar", "Vina"];
const TEMPAT = ["", " di ruang tunggu", " di bangku taman", " di barisan depan aula", " di sebuah bangku panjang", " untuk berfoto bersama"];
const POS = ["paling kiri", "di kursi kedua dari kiri", "tepat di tengah", "di kursi kedua dari kanan", "paling kanan"];
const cap = s => s[0].toUpperCase() + s.slice(1);

function makeTheme(r) {
  const E = S.shuffle(r, NAMA).slice(0, 5).sort();
  const tempat = S.pick(r, TEMPAT);
  const siapa = S.pick(r, ["Lima orang", "Lima siswa", "Lima pegawai", "Lima peserta"]);
  const T = {
    intro: E => `${siapa}, yaitu ${S.daftar(E)}, duduk berjajar dari kiri ke kanan${tempat}.`,
    sent(c, E) {
      const A = E[c.a], B = E[c.b];
      switch (c.t) {
        case "fix": return `${A} duduk ${POS[c.k]}.`;
        case "not": return `${A} tidak duduk ${POS[c.k]}.`;
        case "next": return c.f ? `${B} duduk tepat di sebelah kiri ${A}.` : `${A} duduk tepat di sebelah kanan ${B}.`;
        case "notNext": return c.f ? `${B} tidak duduk tepat di sebelah kiri ${A}.` : `${A} tidak duduk tepat di sebelah kanan ${B}.`;
        case "adj": return `${A} duduk bersebelahan dengan ${B}.`;
        case "notAdj": return c.f ? `${A} tidak duduk di sebelah ${B}.` : `${A} tidak duduk bersebelahan dengan ${B}.`;
        case "before": return c.f ? `${B} duduk di sebelah kanan ${A}, tetapi tidak harus bersebelahan.` : `${A} duduk di sebelah kiri ${B}, tetapi tidak harus bersebelahan.`;
      }
    },
    q(q, E) {
      if (q.t === "whoAt") return `Siapa yang duduk ${POS[q.k]}?`;
      if (q.t === "prev") return `Siapa yang duduk tepat di sebelah kiri ${E[q.a]}?`;
      if (q.t === "next") return `Siapa yang duduk tepat di sebelah kanan ${E[q.a]}?`;
      if (q.t === "between") return `Siapa yang duduk di antara ${E[q.a]} dan ${E[q.b]}?`;
    },
    qShort(q, E) {
      if (q.t === "whoAt") return cap(POS[q.k].replace(/^di |^tepat /, ""));
      if (q.t === "prev") return `Tepat di kiri ${E[q.a]}`;
      if (q.t === "next") return `Tepat di kanan ${E[q.a]}`;
      if (q.t === "between") return `Di antara ${E[q.a]} dan ${E[q.b]}`;
    },
    setup: "Buat 5 kotak, nomor 1–5 dari kiri ke kanan.",
    slotName: k => `kotak ${k + 1}`,
    slotOpt: k => String(k + 1),
    assign: (e, k, E) => `${E[e]} = ${k + 1}`,
    order: (inv, E) => `Urutan kiri → kanan: ${inv.map(e => E[e]).join(", ")}.`,
    orderShort: (inv, E) => inv.map(e => E[e]).join("–"),
  };
  return { T, E };
}

module.exports = () => S.buildVariants({
  id: "ana-2", seed: 202, n: 5, kinds: ["whoAt", "whoAt", "prev", "whoAt", "next", "between"],
  minC: 4, maxC: 6, maxFix: 2, fixFirst: true, makeTheme, indukTeks: [induk.teks, induk.contoh.teks],
});

if (require.main === module) console.log(JSON.stringify(module.exports(), null, 1));
