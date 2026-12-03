// Mesin bersama untuk soal urutan/peringkat satu garis (ana-1, ana-4, ana-5, ana-9, ana-10).
// Konvensi: urutan = array indeks entitas; posisi 0 = "atas" (tertinggi / tertua / nilai tertinggi /
// paling barat atau utara / finis pertama).
// Batasan:
//   { t: "gt",    a, b, dir }  a berada di atas b (posisi a < posisi b); dir = "up" (kalimat bersubjek a)
//                               atau "down" (kalimat bersubjek b, mis. "b lebih pendek dari a").
//   { t: "next",  a, b, dir }  b tepat setelah a (posisi b = posisi a + 1); dir "up" = "a tepat sebelum b",
//                               "down" = "b tepat setelah a".
//   { t: "first", a }  /  { t: "last", a }
// Kunci dihitung oleh pemecah brute force (`solve`) yang terpisah dari generator acak.
"use strict";

const mulberry32 = seed => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const NAMA = [
  "Bayu", "Citra", "Rina", "Sari", "Joko", "Wulan", "Agus", "Putri", "Rizky", "Nadia", "Hendra", "Lestari",
  "Yoga", "Intan", "Bima", "Ratna", "Dimas", "Ayu", "Fikri", "Maya", "Gilang", "Tika", "Hasan", "Wati",
  "Irfan", "Laras", "Ujang", "Made", "Siti", "Teguh", "Yusuf", "Novi", "Arif", "Rahma", "Galih", "Indah",
  "Taufik", "Melati", "Bagus", "Dian", "Pandu", "Yuni", "Raka", "Nurul", "Satria", "Zahra", "Danu", "Vina",
];
const ORDINAL = ["pertama", "kedua", "ketiga", "keempat", "kelima", "keenam"];
const BILANGAN = { 3: "Tiga", 4: "Empat", 5: "Lima", 6: "Enam" };
const TDD = "Tidak dapat ditentukan";

function permutations(n) {
  const out = [], a = [...Array(n).keys()];
  const rec = k => {
    if (k === n) { out.push(a.slice()); return; }
    for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; rec(k + 1); [a[k], a[i]] = [a[i], a[k]]; }
  };
  rec(0);
  return out;
}
const PERM = {};
const perms = n => PERM[n] || (PERM[n] = permutations(n));

function memenuhi(order, cons) {
  const pos = [];
  order.forEach((e, i) => { pos[e] = i; });
  const n = order.length;
  return cons.every(c => {
    if (c.t === "gt") return pos[c.a] < pos[c.b];
    if (c.t === "next") return pos[c.b] === pos[c.a] + 1;
    if (c.t === "first") return pos[c.a] === 0;
    if (c.t === "last") return pos[c.a] === n - 1;
    throw new Error("Batasan tidak dikenal: " + c.t);
  });
}

// Pemecah: semua susunan valid.
const solve = (n, cons) => perms(n).filter(o => memenuhi(o, cons));

function analisis(n, cons, k) {
  const orders = solve(n, cons);
  const jawab = new Set(orders.map(o => o[k]));
  return { orders, jawab };
}

const disebut = (n, cons) => {
  const s = new Set();
  cons.forEach(c => { s.add(c.a); if (c.b !== undefined) s.add(c.b); });
  return s.size === n;
};

// Generator batasan acak dari susunan tersembunyi; diterima hanya bila pemecah memberi hasil yang diminta.
function buatBatasan(rng, { n, k, tdd, maxOrders, types = {}, hindariJawabPasti = false }) {
  const pick = a => a[Math.floor(rng() * a.length)];
  for (let coba = 0; coba < 5000; coba++) {
    const hidden = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [hidden[i], hidden[j]] = [hidden[j], hidden[i]]; }
    const cand = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const w = j - i === 1 ? 6 : j - i === 2 ? 2 : 1;
      for (let r = 0; r < w; r++) cand.push({ t: "gt", a: hidden[i], b: hidden[j] });
    }
    if (types.next) for (let i = 0; i + 1 < n; i++) for (let r = 0; r < 3; r++) cand.push({ t: "next", a: hidden[i], b: hidden[i + 1] });
    if (types.first) cand.push({ t: "first", a: hidden[0] });
    if (types.last) cand.push({ t: "last", a: hidden[n - 1] }, { t: "last", a: hidden[n - 1] });

    const ok = cs => {
      if (!disebut(n, cs)) return false;
      const { orders, jawab } = analisis(n, cs, k);
      if (orders.length === 0 || orders.length > maxOrders) return false;
      if (tdd ? jawab.size < 2 : jawab.size !== 1) return false;
      // jawaban jangan langsung disebut oleh "pertama"/"terakhir"
      if (hindariJawabPasti && !tdd) {
        const ans = [...jawab][0];
        if (cs.some(c => (c.t === "first" || c.t === "last") && c.a === ans)) return false;
      }
      return true;
    };

    let cons = [], count = perms(n).length, gagal = false;
    for (let step = 0; step < 60; step++) {
      if (ok(cons)) break;
      const c = pick(cand);
      if (cons.some(d => d.t === c.t && d.a === c.a && d.b === c.b)) continue;
      const next = cons.concat([c]);
      const nc = solve(n, next).length;
      if (nc >= count) continue; // batasan berlebihan
      if (tdd && analisis(n, next, k).jawab.size < 2) { gagal = true; break; }
      cons = next; count = nc;
    }
    if (gagal || !ok(cons)) continue;
    // pangkas batasan yang tidak perlu (tetap memenuhi syarat)
    for (let i = cons.length - 1; i >= 0; i--) {
      if (rng() < 0.25) continue; // sisakan sedikit info tambahan sesekali
      const lebih = cons.slice(0, i).concat(cons.slice(i + 1));
      if (ok(lebih)) cons = lebih;
    }
    return cons.map(c => ({ ...c, dir: rng() < 0.5 ? "up" : "down" }));
  }
  throw new Error("Gagal membuat batasan untuk n=" + n + " k=" + k + (tdd ? " (TDD)" : ""));
}

// Kelompokkan batasan "gt" menjadi kalimat; sebagian digabung "x di bawah z tetapi di atas y".
function kelompokKalimat(rng, cons, peluangGabung = 0.5) {
  const sisa = cons.slice();
  const out = [];
  for (let guard = 0; guard < 20; guard++) {
    if (rng() >= peluangGabung) break;
    const pas = [];
    for (const hi of sisa) for (const lo of sisa)
      if (hi.t === "gt" && lo.t === "gt" && hi.b === lo.a && hi !== lo) pas.push([hi, lo]);
    if (!pas.length) break;
    const [hi, lo] = pas[Math.floor(rng() * pas.length)];
    out.push({ kind: "merge", x: hi.b, atas: hi.a, bawah: lo.b, cons: [hi, lo] });
    sisa.splice(sisa.indexOf(hi), 1);
    sisa.splice(sisa.indexOf(lo), 1);
  }
  sisa.forEach(c => out.push({ kind: "single", c, cons: [c] }));
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

// Opsi + posisi kunci.
// tddOpsi: opsi E = "Tidak dapat ditentukan"; nama di A–D. slot = posisi kunci (0..3 atau 4 bila TDD).
function susunOpsi(rng, { names, ansIdx, mungkin, n, tddOpsi, slot }) {
  const nNama = tddOpsi ? 4 : 5;
  const acak = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let pilih;
  if (ansIdx === null) {
    // jawaban TDD: semua kandidat yang mungkin ikut muncul, sisanya nama lain
    const lain = acak([...Array(n).keys()].filter(e => !mungkin.has(e)));
    pilih = acak([...mungkin].concat(lain).slice(0, nNama));
    if ([...mungkin].some(e => !pilih.includes(e))) pilih = acak([...mungkin].slice(0, nNama));
    return { opsi: pilih.map(e => names[e]).concat([TDD]), jawab: 4 };
  }
  const lain = acak([...Array(n).keys()].filter(e => e !== ansIdx)).slice(0, nNama - 1);
  const urut = lain.slice();
  urut.splice(slot, 0, ansIdx);
  const opsi = urut.map(e => names[e]);
  if (tddOpsi) opsi.push(TDD);
  return { opsi, jawab: slot };
}

// Pemeriksaan akhir yang independen dari generator: dipanggil oleh setiap modul.
function periksa(id, variasi, { indukTeks = [], tddOpsi, jumlahTdd = [0, 0] }) {
  if (variasi.length !== 20) throw new Error(`${id}: jumlah variasi ${variasi.length}, harus 20`);
  const teksSet = new Set();
  let nTdd = 0;
  variasi.forEach((v, i) => {
    const tag = `${id} #${i + 1}`;
    const { spec } = v;
    if (!Array.isArray(v.opsi) || v.opsi.length !== 5) throw new Error(`${tag}: opsi harus 5`);
    if (new Set(v.opsi).size !== 5) throw new Error(`${tag}: opsi duplikat`);
    if (!(v.jawab >= 0 && v.jawab <= 4)) throw new Error(`${tag}: jawab di luar 0..4`);
    if (teksSet.has(v.teks)) throw new Error(`${tag}: teks kembar`);
    if (indukTeks.includes(v.teks)) throw new Error(`${tag}: sama dengan teks induk`);
    teksSet.add(v.teks);
    if (v.langkah.length < 3 || v.langkah.length > 5) throw new Error(`${tag}: langkah harus 3–5`);
    if (!/<b>.+<\/b>/.test(v.langkah[v.langkah.length - 1])) throw new Error(`${tag}: langkah terakhir tanpa <b>`);
    if (tddOpsi && v.opsi[4] !== TDD) throw new Error(`${tag}: opsi E harus "${TDD}"`);
    if (!tddOpsi && v.opsi.includes(TDD)) throw new Error(`${tag}: induk tidak punya opsi TDD`);
    // pemecah ulang
    const n = spec.names.length;
    const { orders, jawab } = analisis(n, spec.cons, spec.k);
    if (!orders.length) throw new Error(`${tag}: tidak ada susunan valid`);
    const muncul = new Set([...jawab].map(e => spec.names[e]));
    if (v.opsi[v.jawab] === TDD) {
      nTdd++;
      if (jawab.size < 2) throw new Error(`${tag}: kunci TDD padahal jawaban tunggal`);
    } else {
      if (jawab.size !== 1) throw new Error(`${tag}: jawaban tidak tunggal`);
      if (!muncul.has(v.opsi[v.jawab])) throw new Error(`${tag}: kunci salah`);
      v.opsi.forEach((o, j) => {
        if (j !== v.jawab && muncul.has(o)) throw new Error(`${tag}: pengecoh ${o} bisa benar`);
        if (o !== TDD && !spec.names.includes(o)) throw new Error(`${tag}: opsi ${o} bukan peserta`);
      });
    }
    if (!v.langkah[v.langkah.length - 1].includes(`<b>${v.opsi[v.jawab]}</b>`))
      throw new Error(`${tag}: langkah akhir tidak menyebut kunci`);
  });
  if (nTdd < jumlahTdd[0] || nTdd > jumlahTdd[1]) throw new Error(`${id}: jumlah kunci TDD ${nTdd} di luar ${jumlahTdd}`);
  return variasi.map(({ teks, opsi, jawab, langkah }) => ({ teks, opsi, jawab, langkah }));
}

// Jadwal posisi kunci: 20 slot tersebar merata; untuk TDD, `tddIdx` diberi slot 4 (E).
function jadwalSlot(rng, tddIdx = []) {
  const huruf = tddIdx.length ? 4 : 5;
  const isi = [];
  for (let i = 0; isi.length < 20 - tddIdx.length; i++) isi.push(i % huruf);
  for (let i = isi.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [isi[i], isi[j]] = [isi[j], isi[i]]; }
  const out = [];
  for (let i = 0, p = 0; i < 20; i++) out.push(tddIdx.includes(i) ? 4 : isi[p++]);
  return out;
}

function ambilNama(rng, n, pakai) {
  const pool = NAMA.slice();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  // pilih nama yang jarang dipakai sebelumnya agar variasi beragam
  pool.sort((x, y) => (pakai[x] || 0) - (pakai[y] || 0));
  const out = [];
  for (const nm of pool) {
    if (out.length === n) break;
    if (out.some(o => o[0] === nm[0])) continue; // huruf awal berbeda: mudah dibaca
    out.push(nm);
  }
  out.forEach(nm => { pakai[nm] = (pakai[nm] || 0) + 1; });
  return out;
}

// Teks susunan untuk langkah: daftar susunan valid (maks 3).
function teksSusunan(orders, names, sep) {
  return orders.map(o => o.map(e => names[e]).join(sep));
}

// Pembangun umum: cfg = { id, seed, tddOpsi, tddIdx, indukTeks, peluangGabung,
//   plan(i, rng) -> { n, k, maxOrders, types, hindariJawabPasti },
//   render(ctx) -> { teks, langkah } }
function bangun(cfg) {
  const rng = mulberry32(cfg.seed);
  const tddIdx = cfg.tddIdx || [];
  const slots = jadwalSlot(rng, tddIdx);
  const pakai = {};
  const teksAda = new Set();
  const out = [];
  for (let i = 0; i < 20; i++) {
    const tdd = tddIdx.includes(i);
    let v = null;
    for (let coba = 0; coba < 50 && !v; coba++) {
      const p = cfg.plan(i, rng);
      const names = ambilNama(rng, p.n, pakai);
      const cons = buatBatasan(rng, { ...p, tdd });
      const groups = kelompokKalimat(rng, cons, cfg.peluangGabung === undefined ? 0.5 : cfg.peluangGabung);
      const { orders, jawab } = analisis(p.n, cons, p.k);
      const ansIdx = tdd ? null : [...jawab][0];
      const ctx = { rng, i, names, cons, groups, k: p.k, n: p.n, orders, jawab, tdd, plan: p,
        ansName: tdd ? TDD : names[ansIdx] };
      const { teks, langkah } = cfg.render(ctx);
      if (teksAda.has(teks) || (cfg.indukTeks || []).includes(teks)) continue;
      teksAda.add(teks);
      const o = susunOpsi(rng, { names, ansIdx, mungkin: jawab, n: p.n, tddOpsi: cfg.tddOpsi, slot: slots[i] });
      v = { teks, ...o, langkah, spec: { names, cons, k: p.k } };
    }
    if (!v) throw new Error(`${cfg.id} #${i + 1}: gagal membuat variasi unik`);
    out.push(v);
  }
  return periksa(cfg.id, out, { indukTeks: cfg.indukTeks, tddOpsi: cfg.tddOpsi,
    jumlahTdd: cfg.tddOpsi ? [2, 3] : [0, 0] });
}

// Langkah "susunan" + jawaban yang dirender dari hasil pemecah.
// fmtUrut(order) -> string; label: mis. "Paling pendek"; namaPosisi: mis. "yang paling pendek".
function langkahSusunan(ctx, fmtUrut, label, prefixSambung = "Sambungkan: ") {
  const { orders, names, k, tdd, ansName, n } = ctx;
  const L = [];
  if (orders.length === 1) {
    L.push(prefixSambung + fmtUrut(orders[0]) + ".");
  } else {
    const belum = [...Array(n).keys()].filter(e => new Set(orders.map(o => o.indexOf(e))).size > 1);
    L.push(`Posisi ${gabungNama(belum.map(e => names[e]))} belum pasti. Susunan yang mungkin: ` +
      orders.map(o => fmtUrut(o)).join(" <i>atau</i> ") + ".");
  }
  if (tdd) {
    const calon = [...new Set(orders.map(o => o[k]))].map(e => names[e]);
    L.push(`${label} bisa ${gabungNama(calon, "atau")}, jadi <b>${ansName}</b>.`);
  } else if (orders.length > 1) {
    L.push(`${label}: <b>${ansName}</b> (sama di semua susunan).`);
  } else {
    L.push(`${label}: <b>${ansName}</b>.`);
  }
  return L;
}

function gabungNama(a, kata = "dan") {
  if (a.length <= 1) return a.join("");
  return a.slice(0, -1).join(", ") + (a.length > 2 ? "," : "") + " " + kata + " " + a[a.length - 1];
}

// Pabrik modul perbandingan "lebih X / lebih Y" (ana-1, ana-4, ana-5).
// o = { id, seed, induk, N[20], Q[20] ("atas0","bawah1",...), tddIdx, tddOpsi, intro[], arti,
//       up(a,b), down(b,a), merge(x,atas,bawah,rng), tanya(arah, r, n) -> { teks, label } }
function modulBanding(o) {
  const tanya = (q, n, i) => {
    const arah = q.slice(0, 4), r = +q.slice(-1);
    return { k: arah === "atas" ? r : n - 1 - r, ...o.tanya(arah, r, n, i) };
  };
  const tddIdx = o.tddIdx || [];
  return () => bangun({
    id: o.id, seed: o.seed, tddOpsi: !!o.tddOpsi, tddIdx, indukTeks: [o.induk.teks, o.induk.contoh.teks],
    plan: (i, rng) => {
      const n = o.N[i];
      const q = tddIdx.includes(i) ? (i % 2 ? "atas0" : "bawah0") : o.Q[i];
      return { n, q, k: tanya(q, n, i).k, maxOrders: tddIdx.includes(i) || rng() < 0.4 ? 3 : 1 };
    },
    render: ctx => {
      const { names: nm, groups, rng, n, plan, i } = ctx;
      const t = tanya(plan.q, n, i);
      const kal = [], satu = [];
      for (const g of groups) {
        if (g.kind === "merge") {
          kal.push(o.merge(nm[g.x], nm[g.atas], nm[g.bawah], rng, i));
          satu.push(`${nm[g.atas]} &gt; ${nm[g.x]} &gt; ${nm[g.bawah]}`);
        } else {
          const c = g.c;
          if (c.dir === "up") { kal.push(o.up(nm[c.a], nm[c.b], i)); satu.push(`${nm[c.a]} &gt; ${nm[c.b]}`); }
          else { kal.push(o.down(nm[c.b], nm[c.a], i)); satu.push(`${nm[c.b]} &lt; ${nm[c.a]} → ${nm[c.a]} &gt; ${nm[c.b]}`); }
        }
      }
      const daftar = typeof o.intro === "function" ? o.intro(i) : o.intro;
      const intro = daftar[Math.floor(rng() * daftar.length)]
        .replace("{N}", BILANGAN[n]).replace("{n}", BILANGAN[n].toLowerCase());
      return {
        teks: intro + kal.join(" ") + "<br>" + t.teks,
        langkah: [`Ubah ke satu arah (&gt; = ${o.arti}): ` + satu.join(". ") + ".",
          ...langkahSusunan(ctx, ord => ord.map(e => nm[e]).join(" &gt; "), t.label)],
      };
    },
  });
}

module.exports = {
  bangun, modulBanding, langkahSusunan, gabungNama,
  mulberry32, NAMA, ORDINAL, BILANGAN, TDD, solve, analisis, buatBatasan, kelompokKalimat, susunOpsi,
  periksa, jadwalSlot, ambilNama, teksSusunan,
};
