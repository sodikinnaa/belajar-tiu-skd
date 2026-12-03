#!/usr/bin/env node
// Membuat "soal lain" (variasi) untuk 10 soal topik Serial Gambar (fs-1 … fs-10).
// Setiap variasi memakai aturan yang sama dengan soal induknya. Kunci dihitung ulang
// oleh pemecah terpisah lalu dicek. Jalankan: node scripts/buat-soal-lain-serial-gambar.js
// File JSON diubah dengan menyisipkan teks (variasi lama diganti), supaya format soal lain tidak berubah.
const fs = require("fs");
const path = require("path");
const FILE = path.join(__dirname, "..", "latihan-tiu", "data", "bank-soal.json");
const src = fs.readFileSync(FILE, "utf8");
const D = JSON.parse(src);

// ---------- utilitas ----------
let seed = 20261203;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // mulberry32
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
const norm = a => ((a % 360) + 360) % 360;

const ARAH = { 0: "atas", 45: "kanan-atas", 90: "kanan", 135: "kanan-bawah", 180: "bawah", 225: "kiri-bawah", 270: "kiri", 315: "kiri-atas" };
const SUDUT = ["kiri-atas", "kanan-atas", "kanan-bawah", "kiri-bawah"];
const SEGI = { 3: "segitiga", 4: "segi empat", 5: "segi lima", 6: "segi enam", 7: "segi tujuh", 8: "segi delapan", 9: "segi sembilan", 10: "segi sepuluh" };
const isian = f => (f ? "penuh" : "garis");

const arrow = a => `arrow ${norm(a)}`;
const poly = (n, f) => `poly ${n}${f ? " penuh" : ""}`;
const dots = n => `dots ${n}`;
const corner = (p, f) => `corner ${((p % 4) + 4) % 4}${f ? " penuh" : ""}`;
const teksDari = seq => `Gambar berikutnya adalah ...[[seq ${seq.join("|")}]]`;

const arahList = angs => angs.map(a => `${ARAH[norm(a)]} (${norm(a)}°)`).join(" → ");
const panah = a => `panah menunjuk ke <b>${ARAH[norm(a)]}</b>`;
// Hitung sudut berikutnya beserta penjelasan bila melewati 360° atau di bawah 0°.
function hitung(last, d) {
  const s = last + d, ans = norm(s);
  if (d >= 0) return s >= 360 ? `${last}° + ${d}° = ${s}°. Kurangi satu putaran penuh: ${s}° − 360° = ${ans}°` : `${last}° + ${d}° = ${s}°`;
  return s < 0 ? `${last}° − ${-d}° = −${-s}°. Tambah satu putaran penuh: −${-s}° + 360° = ${ans}°` : `${last}° − ${-d}° = ${s}°`;
}
const putar = cw => (cw ? "searah jarum jam" : "berlawanan arah jarum jam");
const tanda = (d, cw) => (cw ? "+" : "−") + d + "°";
const sigs = d => (d >= 0 ? "+" + d : "−" + -d);

// ---------- generator: setiap fungsi mengembalikan daftar kandidat { seq, ans, traps, langkah } ----------
const G = {};

// fs-1 / fs-7: putaran tetap (cw = +, ccw = −)
const putarTetap = cw => {
  const out = [];
  for (const step of [45, 90, 135]) for (const s of range(0, 7).map(x => x * 45)) {
    const d = cw ? step : -step;
    const angs = range(0, 3).map(k => s + k * d), last = norm(angs[3]), ans = norm(last + d);
    out.push({
      seq: angs.map(arrow), ans: arrow(ans),
      traps: [arrow(last - d), arrow(last), arrow(ans + 45), arrow(ans - 45), arrow(ans + 180), arrow(last + 2 * d)],
      langkah: [`Arah panah: ${arahList(angs)}.`, `Setiap langkah berputar <b>${cw ? "+" : ""}${step}° ${putar(cw)}</b>.`,
        `Berikutnya ${hitung(last, d)} → ${panah(ans)}.`]
    });
  }
  return out;
};
G["fs-1"] = () => putarTetap(true);
G["fs-7"] = () => putarTetap(false);

// fs-2: jumlah sisi ±1, isian seragam
G["fs-2"] = () => {
  const out = [];
  for (const up of [true, false]) for (const L of [4, 5]) for (const f of [false, true]) {
    const starts = up ? range(3, 10 - L) : range(3 + L, 10);
    for (const s of starts) {
      const d = up ? 1 : -1, n = range(0, L - 1).map(k => s + k * d), last = n[L - 1], ans = last + d;
      out.push({
        seq: n.map(x => poly(x, f)), ans: poly(ans, f),
        traps: [poly(last, f), poly(ans, !f), poly(ans + d, f), poly(ans - 2 * d, f), poly(ans + 2 * d, f), poly(last, !f)],
        langkah: [`Hitung sisi: ${n.join(", ")}.`, `Pola ${sigs(d)} → berikutnya <b>${ans} sisi</b>.`,
          `Isian semuanya ${isian(f)} → pilih <b>${SEGI[ans]} ${isian(f)}</b>.`]
      });
    }
  }
  return out;
};

// fs-3: putaran berselang dua besar sudut
G["fs-3"] = () => {
  const out = [];
  for (const cw of [true, false]) for (const a of [45, 90, 135]) for (const b of [45, 90, 135]) {
    if (a === b) continue;
    for (const s of range(0, 7).map(x => x * 45)) {
      const sg = cw ? 1 : -1, ds = [a, b, a, b].map(x => x * sg);
      const angs = [s]; for (const d of ds) angs.push(angs[angs.length - 1] + d);
      const last = norm(angs[4]), ans = norm(last + sg * a);
      out.push({
        seq: angs.map(arrow), ans: arrow(ans),
        traps: [arrow(last + sg * b), arrow(last), arrow(last - sg * a), arrow(ans + 45), arrow(ans - 45), arrow(ans + 180)],
        langkah: [`Arah: ${arahList(angs)}.`, `Putaran berselang (${putar(cw)}): ${[a, b, a, b].map(x => tanda(x, cw)).join(", ")}.`,
          `Berikutnya giliran <b>${tanda(a, cw)}</b>: ${hitung(last, sg * a)} → ${panah(ans)}.`]
      });
    }
  }
  return out;
};

// fs-4: titik berkeliling sudut
G["fs-4"] = () => {
  const out = [];
  for (const cw of [true, false]) for (const L of [3, 4, 5]) for (const s of range(0, 3)) {
    const d = cw ? 1 : -1, p = range(0, L - 1).map(k => s + k * d), ans = s + L * d;
    out.push({
      seq: p.map(x => corner(x)), ans: corner(ans),
      traps: shuffle([0, 1, 2, 3].map(x => corner(x)).concat(["kotak"])),
      langkah: [`Posisi titik: ${p.map(x => SUDUT[((x % 4) + 4) % 4]).join(" → ")}.`, `Titik berjalan <b>${putar(cw)}</b> mengelilingi sudut.`,
        `Berikutnya titik di <b>${SUDUT[((ans % 4) + 4) % 4]}</b>.`]
    });
  }
  return out;
};

// fs-5: jumlah titik ±1
G["fs-5"] = () => {
  const out = [];
  for (const up of [true, false]) for (const L of [3, 4, 5]) {
    const starts = up ? range(1, 9 - L) : range(1 + L, 9);
    for (const s of starts) {
      const d = up ? 1 : -1, n = range(0, L - 1).map(k => s + k * d), last = n[L - 1], ans = last + d;
      out.push({
        seq: n.map(dots), ans: dots(ans),
        traps: [dots(last), dots(ans + d), dots(ans - 2 * d), dots(ans + 2 * d), dots(ans - 3 * d), dots(ans + 3 * d)],
        langkah: [`Hitung titik: ${n.join(", ")}.`, `Pola ${sigs(d)} → berikutnya <b>${ans} titik</b>.`]
      });
    }
  }
  return out;
};

// fs-6: sisi ±1 dan isian berselang
G["fs-6"] = () => {
  const out = [];
  for (const up of [true, false]) for (const L of [4, 5]) for (const f0 of [false, true]) {
    const starts = up ? range(3, 10 - L) : range(3 + L, 10);
    for (const s of starts) {
      const d = up ? 1 : -1, n = range(0, L - 1).map(k => s + k * d), fl = n.map((_, k) => (k % 2 === 0) === f0);
      const last = n[L - 1], ans = last + d, fa = (L % 2 === 0) === f0;
      out.push({
        seq: n.map((x, k) => poly(x, fl[k])), ans: poly(ans, fa),
        traps: [poly(ans, !fa), poly(last, fa), poly(last, fl[L - 1]), poly(ans + d, fa), poly(ans + d, !fa), poly(ans - 2 * d, fa)],
        langkah: [`Ciri 1, jumlah sisi: ${n.join(", ")} → berikutnya ${ans}.`, `Ciri 2, isian: ${fl.map(isian).join(", ")} → berikutnya <b>${isian(fa)}</b>.`,
          `Gabungkan: <b>${SEGI[ans]} ${isian(fa)}</b>.`]
      });
    }
  }
  return out;
};

// fs-8: titik berkeliling dan persegi berselang kosong/penuh
G["fs-8"] = () => {
  const out = [];
  for (const cw of [true, false]) for (const L of [3, 4, 5]) for (const f0 of [false, true]) for (const s of range(0, 3)) {
    const d = cw ? 1 : -1, p = range(0, L - 1).map(k => s + k * d), fl = p.map((_, k) => (k % 2 === 0) === f0);
    const ans = s + L * d, fa = (L % 2 === 0) === f0, last = p[L - 1];
    const kata = f => (f ? "penuh" : "kosong");
    out.push({
      seq: p.map((x, k) => corner(x, fl[k])), ans: corner(ans, fa),
      traps: [corner(ans, !fa), corner(last, fa), corner(last, fl[L - 1]), corner(ans + 2 * d, fa), corner(last - d, fa), corner(ans + 2 * d, !fa)],
      langkah: [`Ciri 1, posisi titik: ${p.map(x => SUDUT[((x % 4) + 4) % 4]).join(", ")} (${putar(cw)}) → berikutnya <b>${SUDUT[((ans % 4) + 4) % 4]}</b>.`,
        `Ciri 2, persegi: ${fl.map(kata).join(", ")} → berikutnya <b>${kata(fa)}</b>.`,
        `Gabungkan: titik ${SUDUT[((ans % 4) + 4) % 4]} dengan persegi ${kata(fa)}.`]
    });
  }
  return out;
};

// fs-9: lompat ±2 (bilangan ganjil/genap), titik dan sisi
G["fs-9"] = () => {
  const out = [];
  const jenis = n => (n % 2 ? "ganjil" : "genap");
  for (const up of [true, false]) for (const L of [3, 4]) {
    const d = up ? 2 : -2;
    for (const s of range(1, 9)) {
      const n = range(0, L - 1).map(k => s + k * d), ans = n[L - 1] + d;
      if (Math.min(ans, ...n) < 1 || Math.max(ans, ...n) > 9) continue;
      const last = n[L - 1];
      out.push({
        seq: n.map(dots), ans: dots(ans),
        traps: [dots(ans - d / 2), dots(ans + d / 2), dots(last), dots(ans + d), dots(last - d / 2), dots(ans + 2 * d)],
        langkah: [`Hitung titik: ${n.join(", ")}.`, `Pola ${sigs(d)} (bilangan ${jenis(ans)}) → berikutnya <b>${ans} titik</b>.`]
      });
    }
    for (const f of [false, true]) for (const s of range(3, 10)) {
      const n = range(0, L - 1).map(k => s + k * d), ans = n[L - 1] + d;
      if (Math.min(ans, ...n) < 3 || Math.max(ans, ...n) > 10) continue;
      const last = n[L - 1];
      out.push({
        seq: n.map(x => poly(x, f)), ans: poly(ans, f),
        traps: [poly(ans - d / 2, f), poly(ans, !f), poly(last, f), poly(ans + d / 2, f), poly(ans + d, f), poly(last - d / 2, f)],
        langkah: [`Hitung sisi: ${n.join(", ")}.`, `Pola ${sigs(d)} (bilangan ${jenis(ans)}) → berikutnya <b>${ans} sisi</b>.`,
          `Isian tetap ${isian(f)} → pilih <b>${SEGI[ans]} ${isian(f)}</b>.`]
      });
    }
  }
  return out;
};

// fs-10: besar putaran bertambah 45° tiap langkah
G["fs-10"] = () => {
  const out = [];
  for (const cw of [true, false]) for (const L of [4, 5]) for (const s of range(0, 7).map(x => x * 45)) {
    const sg = cw ? 1 : -1, steps = range(1, L - 1).map(k => 45 * k);
    const angs = [s]; for (const st of steps) angs.push(angs[angs.length - 1] + sg * st);
    const last = norm(angs[L - 1]), nx = 45 * L, ans = norm(last + sg * nx);
    out.push({
      seq: angs.map(arrow), ans: arrow(ans),
      traps: [arrow(last + sg * (nx - 45)), arrow(last + sg * (nx + 45)), arrow(last - sg * nx), arrow(last), arrow(ans + 45), arrow(ans - 45), arrow(ans + 90)],
      langkah: [`Arah: ${arahList(angs)}.`, `Putaran ${putar(cw)}: ${steps.map(x => tanda(x, cw)).join(", ")} → besar putaran bertambah 45° setiap langkah.`,
        `Berikutnya <b>${tanda(nx, cw)}</b>: ${hitung(last, sg * nx)} → ${panah(ans)}.`]
    });
  }
  return out;
};

// ---------- validasi kode gambar ----------
function parse(code) {
  const t = code.trim().split(/\s+/), [n, a, b] = t;
  const bad = () => { throw new Error("kode tidak valid: " + code); };
  if (t.length > 3 || (b !== undefined && b !== "penuh")) bad();
  const v = +a;
  if (n === "arrow") { if (t.length !== 2 || !Number.isInteger(v) || v < 0 || v > 315 || v % 45) bad(); return { n, v }; }
  if (n === "poly") { if (!Number.isInteger(v) || v < 3 || v > 10) bad(); return { n, v, f: b === "penuh" }; }
  if (n === "dots") { if (t.length !== 2 || !Number.isInteger(v) || v < 1 || v > 9) bad(); return { n, v }; }
  if (n === "corner") { if (!Number.isInteger(v) || v < 0 || v > 3) bad(); return { n, v, f: b === "penuh" }; }
  if (n === "kotak") { if (t.length !== 1) bad(); return { n }; }
  bad();
}
const fmtCode = o => (o.n === "kotak" ? "kotak" : `${o.n} ${o.v}${o.f ? " penuh" : ""}`);

// ---------- pemecah terpisah: dari urutan gambar, tentukan gambar berikutnya menurut aturan induk ----------
const same = arr => arr.every(x => x === arr[0]);
const alt = fl => fl.every((f, k) => k < 2 || f === fl[k - 2]) && fl[0] !== fl[1];
function solve(id, items) {
  const P = items.map(parse), n0 = P[0].n, v = P.map(p => p.v), fl = P.map(p => !!p.f);
  if (!P.every(p => p.n === n0)) throw new Error("jenis gambar campur");
  const L = P.length, dif = v.slice(1).map((x, k) => x - v[k]);
  const need = c => { if (!c) throw new Error(`${id}: urutan tidak sesuai aturan: ${items.join("|")}`); };
  const cwd = dif.map(norm), ccwd = dif.map(x => norm(-x));
  switch (id) {
    case "fs-1": need(n0 === "arrow" && L === 4 && same(cwd) && [45, 90, 135].includes(cwd[0])); return arrow(v[L - 1] + cwd[0]);
    case "fs-7": need(n0 === "arrow" && L === 4 && same(ccwd) && [45, 90, 135].includes(ccwd[0])); return arrow(v[L - 1] - ccwd[0]);
    case "fs-3": {
      need(n0 === "arrow" && L === 5);
      const cw = cwd[0] <= 135 && cwd[1] <= 135, d = cw ? cwd : ccwd;
      need(d[0] !== d[1] && d[2] === d[0] && d[3] === d[1] && d.every(x => [45, 90, 135].includes(x)));
      return arrow(v[L - 1] + (cw ? d[0] : -d[0]));
    }
    case "fs-10": {
      need(n0 === "arrow" && (L === 4 || L === 5));
      const cw = cwd[0] === 45, d = cw ? cwd : ccwd;
      need(d.every((x, k) => x === 45 * (k + 1)));
      return arrow(v[L - 1] + (cw ? 1 : -1) * 45 * L);
    }
    case "fs-2": need(n0 === "poly" && (L === 4 || L === 5) && same(dif) && Math.abs(dif[0]) === 1 && same(fl)); return fmtCode({ n: "poly", v: v[L - 1] + dif[0], f: fl[0] });
    case "fs-5": need(n0 === "dots" && L >= 3 && L <= 5 && same(dif) && Math.abs(dif[0]) === 1); return dots(v[L - 1] + dif[0]);
    case "fs-9": need((n0 === "dots" || n0 === "poly") && L >= 3 && same(dif) && Math.abs(dif[0]) === 2 && same(fl)); return fmtCode({ n: n0, v: v[L - 1] + dif[0], f: fl[0] });
    case "fs-6": need(n0 === "poly" && (L === 4 || L === 5) && same(dif) && Math.abs(dif[0]) === 1 && alt(fl)); return poly(v[L - 1] + dif[0], !fl[L - 1]);
    case "fs-4": {
      need(n0 === "corner" && L >= 3 && L <= 5 && !fl.some(Boolean));
      const d = dif.map(x => ((x % 4) + 4) % 4); need(same(d) && (d[0] === 1 || d[0] === 3));
      return corner(v[L - 1] + d[0]);
    }
    case "fs-8": {
      need(n0 === "corner" && L >= 3 && L <= 5 && alt(fl));
      const d = dif.map(x => ((x % 4) + 4) % 4); need(same(d) && (d[0] === 1 || d[0] === 3));
      return corner(v[L - 1] + d[0], !fl[L - 1]);
    }
  }
  throw new Error("tidak ada pemecah untuk " + id);
}
const seqDari = teks => { const m = teks.match(/^Gambar berikutnya adalah \.\.\.\[\[seq ([^\]]+)\]\]$/); if (!m) throw new Error("format teks: " + teks); return m[1].split("|"); };

// Deret jumlah 3 suku yang juga cocok dengan pola Fibonacci (a + b = c, mis. 1, 2, 3 atau 2, 4, 6) punya dua jawaban masuk akal → dibuang.
const ambigu = seq => {
  const P = seq.map(parse);
  if (P.length !== 3 || !["dots", "poly"].includes(P[0].n)) return false;
  return P[0].v + P[1].v === P[2].v;
};

// ---------- bangun variasi ----------
const valid = c => { try { parse(c); return true; } catch (e) { return false; } };
const hasil = {};
let total = 0;
for (const id of Object.keys(G)) {
  const s = D.soal.find(x => x.id === id);
  if (!s) throw new Error(id + " tidak ditemukan");
  const larang = new Set([s.teks, s.contoh && s.contoh.teks]);
  // pastikan pemecah juga cocok untuk soal induk & contohnya
  if (`[[${solve(id, seqDari(s.teks))}]]` !== s.opsi[s.jawab]) throw new Error(id + ": pemecah tidak cocok dengan soal induk");
  if (s.contoh && `[[${solve(id, seqDari(s.contoh.teks))}]]` !== s.contoh.opsi[s.contoh.jawab]) throw new Error(id + ": pemecah tidak cocok dengan contoh");

  const lihat = new Set();
  const kand = shuffle(G[id]()).filter(k => { const t = teksDari(k.seq); if (larang.has(t) || lihat.has(t) || ambigu(k.seq)) return false; lihat.add(t); return true; });
  const N = Math.min(20, kand.length);
  if (N < (id === "fs-9" ? 12 : 20)) throw new Error(`${id}: hanya ${kand.length} kandidat`);
  const posisi = shuffle(range(0, N - 1).map(i => i % 5));
  const vars = kand.slice(0, N).map((k, i) => {
    // pengecoh: urutan prioritas, valid, unik, bukan jawaban; cadangan = kode sejenis terdekat
    const P = parse(k.ans), pool = [];
    if (P.n === "arrow") for (const d of [45, 315, 90, 270, 135, 225, 180]) pool.push(arrow(P.v + d));
    if (P.n === "poly") for (const d of [1, -1, 2, -2, 3, -3]) pool.push(poly(P.v + d, P.f), poly(P.v + d, !P.f));
    if (P.n === "dots") for (const d of [1, -1, 2, -2, 3, -3, 4, -4]) pool.push(dots(P.v + d));
    if (P.n === "corner") for (const d of [1, 2, 3]) pool.push(corner(P.v + d, P.f), corner(P.v + d, !P.f));
    const peng = [];
    for (const c of [...k.traps, ...pool]) if (peng.length < 4 && c !== k.ans && valid(c) && !peng.includes(c)) peng.push(c);
    const lain = shuffle(peng), pos = posisi[i];
    const opsi = [...lain.slice(0, pos), k.ans, ...lain.slice(pos)].map(c => `[[${c}]]`);
    return { teks: teksDari(k.seq), opsi, jawab: pos, langkah: k.langkah };
  });

  // ---------- pemeriksaan ----------
  vars.forEach((v, i) => {
    const tag = `${id} #${i}`;
    const items = seqDari(v.teks);
    items.forEach(parse);
    if (v.opsi.length !== 5 || new Set(v.opsi).size !== 5) throw new Error(`${tag}: opsi tidak unik ${v.opsi}`);
    v.opsi.forEach(o => { const m = o.match(/^\[\[([^\]|]+)\]\]$/); if (!m) throw new Error(`${tag}: opsi ${o}`); parse(m[1]); });
    const kunci = `[[${solve(id, items)}]]`;
    if (v.opsi[v.jawab] !== kunci || v.opsi.filter(o => o === kunci).length !== 1) throw new Error(`${tag}: kunci salah (${kunci})`);
    if (v.langkah.length < 2 || v.langkah.length > 3) throw new Error(`${tag}: jumlah langkah`);
    if (/undefined|NaN/.test(JSON.stringify(v))) throw new Error(`${tag}: teks rusak`);
  });
  if (new Set(vars.map(v => v.teks)).size !== vars.length || vars.some(v => larang.has(v.teks))) throw new Error(id + ": ada soal kembar");
  const cnt = [0, 0, 0, 0, 0]; vars.forEach(v => cnt[v.jawab]++);
  if (Math.max(...cnt) - Math.min(...cnt) > 1) throw new Error(`${id}: posisi jawaban tidak seimbang ${cnt}`);
  hasil[id] = vars;
  total += vars.length;
}

// ---------- sisipkan sebagai teks sebelum baris "skd" (variasi lama diganti) ----------
let out = src;
const ind = "      ";
for (const id of Object.keys(hasil)) {
  const start = out.indexOf(`"id": "${id}"`);
  const end = out.indexOf(`\n    }`, start);
  if (start < 0 || end < 0) throw new Error(id + ": blok tidak ditemukan");
  let block = out.slice(start, end);
  block = block.replace(/\n {6}"variasi": \[[\s\S]*?\n {6}\],/, "");
  if (/"variasi":/.test(block)) throw new Error(id + ": variasi lama tidak bisa dihapus");
  const m = block.match(/\n {6}"skd": /) || block.match(/\n {6}"teks": /);
  if (!m) throw new Error(id + ": baris skd/teks tidak ditemukan");
  const ins = `\n${ind}"variasi": [\n` + hasil[id].map(v => `${ind}  ${JSON.stringify(v)}`).join(",\n") + `\n${ind}],`;
  block = block.slice(0, m.index) + ins + block.slice(m.index);
  out = out.slice(0, start) + block + out.slice(end);
}
const cek = JSON.parse(out);
for (const id of Object.keys(hasil)) if (JSON.stringify(cek.soal.find(x => x.id === id).variasi) !== JSON.stringify(hasil[id])) throw new Error("sisip gagal " + id);
fs.writeFileSync(FILE, out);
console.log(`OK: ${total} soal lain Serial Gambar (${Object.keys(hasil).map(id => `${id}: ${hasil[id].length}`).join(", ")}), kunci sudah dicek.`);
