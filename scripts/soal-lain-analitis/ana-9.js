// Soal lain ana-9: arah bangunan dalam satu garis (timur–barat atau utara–selatan).
// Posisi 0 = paling barat (sumbu "tb") atau paling utara (sumbu "us").
"use strict";
const U = require("./_urutan");
const induk = require("./_induk.js")("ana-9");

const N = [4, 4, 5, 4, 5, 4, 4, 5, 4, 5, 4, 6, 4, 5, 4, 5, 4, 5, 4, 5];
const Q = ["atas0", "bawah0", "atas1", "bawah0", "atas0", "bawah1", "bawah0", "atas0", "atas1", "bawah0",
  "atas0", "bawah1", "bawah0", "atas1", "atas0", "bawah0", "bawah1", "atas0", "bawah0", "atas1"];
const SUMBU = ["tb", "us", "tb", "tb", "us", "tb", "us", "tb", "us", "tb", "us", "tb", "tb", "us", "tb", "us", "tb", "us", "tb", "us"];
const BANGUNAN = ["Rumah", "Toko", "Warung", "Rumah", "Kios"];
const TDD_IDX = [4, 9, 15];
const KATA = { tb: ["barat", "timur"], us: ["utara", "selatan"] };

function tanya(q, n, sumbu, bangunan) {
  const arah = q.slice(0, 4), r = +q.slice(-1);
  const kata = KATA[sumbu][arah === "atas" ? 0 : 1];
  const k = arah === "atas" ? r : n - 1 - r;
  if (r === 0) return { k, teks: `${bangunan} siapa yang letaknya paling ${kata}?`, label: `Paling ${kata}` };
  return { k, teks: `${bangunan} siapa yang berada di urutan ${U.ORDINAL[r]} dari ${kata}?`, label: `Urutan ${U.ORDINAL[r]} dari ${kata}` };
}

module.exports = () => U.bangun({
  id: "ana-9", seed: 909, tddOpsi: true, tddIdx: TDD_IDX, indukTeks: [induk.teks, induk.contoh.teks],
  plan: (i, rng) => {
    const n = N[i], q = TDD_IDX.includes(i) ? (i % 2 ? "atas0" : "bawah0") : Q[i];
    const b = BANGUNAN[i % BANGUNAN.length];
    return { n, q, k: tanya(q, n, SUMBU[i], b).k, maxOrders: TDD_IDX.includes(i) || rng() < 0.35 ? 3 : 1 };
  },
  render: ctx => {
    const { names: nm, groups, rng, n, plan, i } = ctx;
    const sumbu = SUMBU[i], [A, B] = KATA[sumbu], bg = BANGUNAN[i % BANGUNAN.length], bk = bg.toLowerCase();
    const t = tanya(plan.q, n, sumbu, bg);
    const kal = [], satu = [];
    for (const g of groups) {
      if (g.kind === "merge") {
        const x = nm[g.x], at = nm[g.atas], bw = nm[g.bawah];
        kal.push(rng() < 0.5
          ? `${bg} ${x} berada di sebelah ${B} ${bk} ${at} dan di sebelah ${A} ${bk} ${bw}.`
          : `${bg} ${x} berada di sebelah ${A} ${bk} ${bw} dan di sebelah ${B} ${bk} ${at}.`);
        satu.push(`${x} di ${B} ${at} dan di ${A} ${bw}: ${at} – ${x} – ${bw}`);
      } else {
        const a = nm[g.c.a], b = nm[g.c.b];
        if (g.c.dir === "up") { kal.push(`${bg} ${a} berada di sebelah ${A} ${bk} ${b}.`); satu.push(`${a} di ${A} ${b}: ${a} – ${b}`); }
        else { kal.push(`${bg} ${b} berada di sebelah ${B} ${bk} ${a}.`); satu.push(`${b} di ${B} ${a}: ${a} – ${b}`); }
      }
    }
    const intro = rng() < 0.4
      ? `${U.BILANGAN[n]} ${bk} berjajar di tepi jalan lurus yang membentang dari ${A} ke ${B}. ` : "";
    const garis = sumbu === "tb" ? "Gambar garis: barat di kiri, timur di kanan." : "Gambar garis: utara di atas, selatan di bawah (tulis dari utara ke selatan).";
    return {
      teks: intro + kal.join(" ") + "<br>" + t.teks,
      langkah: [garis, satu.join(". ") + ".",
        ...U.langkahSusunan(ctx, o => o.map(e => nm[e]).join(" – "), t.label, `Gabungkan (${A} → ${B}): `)],
    };
  },
});
