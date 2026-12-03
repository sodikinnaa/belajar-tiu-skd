// Soal lain ana-10: urutan finis dengan "sebelum / setelah / tepat setelah / tepat sebelum / pertama / terakhir".
// Posisi 0 = finis pertama.
"use strict";
const U = require("./_urutan");
const induk = require("./_induk.js")("ana-10");

const N = [5, 5, 5, 6, 5, 5, 6, 5, 5, 5, 6, 5, 5, 6, 5, 5, 5, 6, 5, 5];
// posisi yang ditanyakan (0-based); -1 = terakhir
const K = [2, 3, 1, 3, 2, 3, 2, -1, 1, 2, 4, 3, 0, 2, 1, 2, 3, 3, -1, 2];
const LOMBA = [
  ["pelari", "Lima pelari finis berurutan."],
  ["perenang", "{N} perenang mencapai finis secara berurutan."],
  ["pesepeda", "{N} pesepeda finis berurutan dalam sebuah balapan."],
  ["peserta balap karung", "{N} peserta balap karung finis berurutan, tidak ada yang bersamaan."],
  ["pelari maraton", "{N} pelari maraton finis berurutan, tidak ada yang bersamaan."],
  ["peserta lomba jalan cepat", "{N} peserta lomba jalan cepat finis berurutan."],
];

module.exports = () => U.bangun({
  id: "ana-10", seed: 1010, tddOpsi: false, peluangGabung: 0.45, indukTeks: [induk.teks, induk.contoh.teks],
  plan: (i, rng) => {
    const n = N[i], k = K[i] < 0 ? n - 1 : K[i];
    return { n, k, maxOrders: rng() < 0.35 ? 3 : 1, hindariJawabPasti: true,
      types: { next: true, first: k !== 0, last: K[i] >= 0 } };
  },
  render: ctx => {
    const { names: nm, groups, rng, n, k, i } = ctx;
    const intro = LOMBA[i % LOMBA.length][1].replace("Lima", U.BILANGAN[n]).replace("{N}", U.BILANGAN[n]);
    const kal = [], pasti = [], rantai = [];
    for (const g of groups) {
      if (g.kind === "merge") {
        const x = nm[g.x], at = nm[g.atas], bw = nm[g.bawah];
        kal.push(rng() < 0.5 ? `${x} finis sebelum ${bw} tetapi setelah ${at}.` : `${x} finis setelah ${at} tetapi sebelum ${bw}.`);
        rantai.push(`${at} → ${x} → ${bw}`);
        continue;
      }
      const c = g.c, a = nm[c.a], b = nm[c.b];
      if (c.t === "gt") {
        kal.push(c.dir === "up" ? `${a} finis sebelum ${b}.` : `${b} finis setelah ${a}.`);
        rantai.push(`${a} → ${b}`);
      } else if (c.t === "next") {
        kal.push(c.dir === "up" ? `${a} finis tepat sebelum ${b}.` : `${b} finis tepat setelah ${a}.`);
        rantai.push(`blok ${a}–${b}`);
      } else if (c.t === "first") { kal.push(`${a} finis pertama.`); pasti.push(`${a} di urutan 1`); }
      else if (c.t === "last") { kal.push(`${a} finis terakhir.`); pasti.push(`${a} di urutan ${n}`); }
    }
    const label = k === n - 1 ? "Finis terakhir" : `Urutan ${U.ORDINAL[k]}`;
    const tanya = k === n - 1 ? "Siapa yang finis terakhir?" : `Siapa yang finis di urutan ${U.ORDINAL[k]}?`;
    const L = [];
    if (pasti.length) L.push("Pasang yang pasti dulu: " + pasti.join(", ") + ".");
    if (rantai.length) L.push("Rantai (→ = lebih dulu) dan blok berdempetan: " + rantai.join("; ") + ".");
    L.push(...U.langkahSusunan(ctx, o => o.map((e, j) => `${j + 1}. ${nm[e]}`).join(", "), label, "Susun urutan finis: "));
    return { teks: intro + " " + kal.join(" ") + "<br>" + tanya, langkah: L };
  },
});
