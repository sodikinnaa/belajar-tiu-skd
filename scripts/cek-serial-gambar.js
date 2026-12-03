// Cek kunci jawaban INDEPENDEN untuk soal Serial Gambar (topik "fig-serial").
// Kunci dihitung ulang hanya dari yang dilihat peserta: kode gambar di teks + opsi.
// Tidak memakai logika generator mana pun.
//
//   node scripts/cek-serial-gambar.js              cek bank-soal.json (exit 1 kalau ada masalah)
//   node scripts/cek-serial-gambar.js --self-test  buktikan pengecek menangkap soal yang salah
//
// Dipakai juga oleh scripts/validasi-soal.js: require(...).cekSerialGambar(data) → array string error.
//
// ---------------------------------------------------------------------------------------------
// MODEL & AMBIGUITAS
// Tiap gambar dipecah menjadi atribut:
//   arrow D      → sudut (melingkar, satuan 45°, mod 8)
//   corner P     → posisi titik (melingkar, mod 4) + isian (penuh/garis)
//   poly N       → jumlah sisi (linear) + isian
//   dots N       → jumlah titik (linear)
//   kotak        → tidak punya atribut (deret kotak hanya bisa diteruskan kotak)
// Untuk atribut angka dicoba 3 model pada selisih d_i = x_{i+1} - x_i (mod m untuk atribut melingkar):
//   konstan   : semua d_i sama                      parameter: x0, d        (2)
//   selang-2  : d_i berganti a, b, a, b, ...         parameter: x0, a, b     (3)
//   naik-AP   : d_i deret aritmetika (beda ke-2 tetap) parameter: x0, d0, dd (3)
// Untuk isian: tetap (1 parameter) atau selang-seling periode 2 (2 parameter).
//
// Identifikasi: deret n gambar memberi n nilai; model dengan p parameter "menghabiskan" p nilai untuk
// menentukan dirinya, sisanya (n - p) adalah PEMERIKSAAN. Model tanpa pemeriksaan (n - p = 0) selalu
// cocok dengan data apa pun, jadi tidak membuktikan apa-apa → model hanya dipakai bila n - p >= MIN_CEK.
// MIN_CEK = 1: konstan butuh n >= 3, selang-2 / naik-AP butuh n >= 4.
// Ambang 2 (selang-2/naik-AP butuh n >= 5) sempat dipertimbangkan, tetapi itu menolak format TIU baku
// "4 gambar, selisih bertambah" (fs-10: +45, +90, +135 → +180) yang tidak ambigu dalam keluarga model
// ini. Jadi ambang 1 dipakai, dan soal yang aturannya hanya didukung SATU pemeriksaan ditandai "lemah"
// di ringkasan (informasi, bukan kegagalan).
//
// Semua model yang cocok dikumpulkan prediksinya. Bila prediksinya berbeda → soal AMBIGU (gagal).
// Catatan penting: tiga model di atas BERSARANG — konstan adalah kasus khusus selang-2 dan naik-AP,
// dan selang-2 ∩ naik-AP hanya terjadi bila beda kedua h memenuhi 2h ≡ 0, yang memberi prediksi sama.
// Jadi di antara ketiganya saja ketidaksepakatan mustahil secara matematis. Agar cek ambiguitas
// benar-benar menggigit, untuk atribut LINEAR (jumlah sisi/titik) ditambah dua aturan deret TIU baku
// yang bisa bersaing (masing-masing 2 parameter, butuh n >= 3):
//   kali-r    : rasio tetap (1, 2, 4 → 8); prediksi harus bilangan bulat
//   fibonacci : suku = jumlah dua suku sebelumnya (1, 2, 3 → 5)
// Contoh ambigu: titik 1, 2, 3 → konstan bilang 4, fibonacci bilang 5. Peserta tidak bisa memastikan,
// jadi soal seperti itu harus diberi gambar ke-4 (1, 2, 3, 4 menggugurkan fibonacci).
// Prediksi atribut linear yang di luar rentang gambar (mis. dots 10) dibuang dari perbandingan karena
// gambar itu tidak mungkin muncul (2, 4, 6 → konstan 8 vs fibonacci 10: tetap 8). Bila SEMUA prediksi
// di luar rentang → gagal. Tidak ada model cocok → gagal.
// ---------------------------------------------------------------------------------------------
"use strict";
const fs = require("fs");
const path = require("path");

const MIN_CEK = 1;
const RENTANG = { poly: [3, 10], dots: [1, 9], corner: [0, 3] };

// ---------- parsing kode gambar ----------
function parseKode(raw) {
  const t = String(raw).trim().split(/\s+/);
  const [kind, arg, opt, ...lebih] = t;
  if (lebih.length) throw new Error(`kode "${raw}" kelebihan bagian`);
  const isi = opt === "penuh";
  if (opt !== undefined && !isi) throw new Error(`kode "${raw}": opsi hanya boleh "penuh"`);
  const angka = () => {
    if (arg === undefined || !/^-?\d+$/.test(arg)) throw new Error(`kode "${raw}" butuh bilangan bulat`);
    return +arg;
  };
  switch (kind) {
    case "arrow": {
      if (isi) throw new Error(`kode "${raw}": panah tidak punya isian`);
      const d = angka();
      if (d % 45 !== 0 || d < 0 || d > 315) throw new Error(`kode "${raw}": sudut harus kelipatan 45 dalam 0–315`);
      return { kind, val: d / 45, fill: null };
    }
    case "poly": {
      const n = angka();
      if (n < 3 || n > 10) throw new Error(`kode "${raw}": jumlah sisi harus 3–10`);
      return { kind, val: n, fill: isi };
    }
    case "dots": {
      if (isi) throw new Error(`kode "${raw}": titik tidak punya isian`);
      const n = angka();
      if (n < 1 || n > 9) throw new Error(`kode "${raw}": jumlah titik harus 1–9`);
      return { kind, val: n, fill: null };
    }
    case "corner": {
      const p = angka();
      if (p < 0 || p > 3) throw new Error(`kode "${raw}": posisi sudut harus 0–3`);
      return { kind, val: p, fill: isi };
    }
    case "kotak":
      if (arg !== undefined) throw new Error(`kode "${raw}": kotak tidak punya argumen`);
      return { kind, val: null, fill: null };
    default:
      throw new Error(`kode gambar tidak dikenal "${raw}"`);
  }
}

const MOD = { arrow: 8, corner: 4 };
function kanon(f) {
  if (f.kind === "kotak") return "kotak";
  const v = f.kind === "arrow" ? f.val * 45 : f.val;
  return `${f.kind} ${v}${f.fill ? " penuh" : ""}`;
}

function parseTeks(teks) {
  const m = [...String(teks).matchAll(/\[\[(\w+)([^\]]*)\]\]/g)];
  if (m.length !== 1 || m[0][1] !== "seq") throw new Error("teks harus berisi tepat satu [[seq ...]]");
  const items = m[0][2].split("|").map(s => s.trim()).filter(Boolean);
  if (items.length < 3) throw new Error(`deret hanya ${items.length} gambar (minimal 3)`);
  const seq = items.map(parseKode);
  const kinds = new Set(seq.map(f => f.kind));
  if (kinds.size > 1) throw new Error(`deret mencampur jenis gambar: ${[...kinds].join(", ")}`);
  return seq;
}

function parseOpsi(o) {
  const m = String(o).trim().match(/^\[\[([^\]]+)\]\]$/);
  if (!m) throw new Error(`opsi "${o}" harus tepat satu kode [[...]]`);
  if (/^(seq|pair)\b/.test(m[1].trim())) throw new Error(`opsi "${o}" tidak boleh berupa deret`);
  return parseKode(m[1]);
}

// ---------- model ----------
const md = (x, m) => (m ? ((x % m) + m) % m : x);

// Kembalikan daftar {model, cek, pred} untuk model yang cocok.
function modelAngka(xs, m) {
  const n = xs.length, d = [];
  for (let i = 1; i < n; i++) d.push(md(xs[i] - xs[i - 1], m));
  const last = xs[n - 1], out = [];
  const coba = (nama, p, cocok, nextD) => {
    if (n - p < MIN_CEK) return;
    if (cocok()) out.push({ model: nama, cek: n - p, pred: md(last + nextD(), m) });
  };
  coba("konstan", 2, () => d.every(x => x === d[0]), () => d[0]);
  coba("selang-2", 3, () => d.every((x, i) => x === d[i % 2]), () => d[(n - 1) % 2]);
  const dd = d.length >= 2 ? md(d[1] - d[0], m) : 0;
  coba("naik-AP", 3, () => d.every((x, i) => i === 0 || md(x - d[i - 1], m) === dd), () => d[d.length - 1] + dd);
  if (!m) {
    // Hanya untuk atribut linear (lihat catatan di atas).
    const rasioOk = xs[0] > 0 && xs.every((x, i) => i === 0 || x * xs[0] === xs[i - 1] * xs[1]) && (last * xs[1]) % xs[0] === 0;
    coba("kali-r", 2, () => rasioOk, () => (last * xs[1]) / xs[0] - last);
    coba("fibonacci", 2, () => xs.every((x, i) => i < 2 || x === xs[i - 1] + xs[i - 2]), () => xs[n - 2]);
  }
  return out;
}

function modelIsian(fs_) {
  const n = fs_.length, out = [];
  if (n - 1 >= MIN_CEK && fs_.every(f => f === fs_[0])) out.push({ model: "tetap", cek: n - 1, pred: fs_[0] });
  if (n - 2 >= MIN_CEK && fs_.every((f, i) => f === fs_[i % 2])) out.push({ model: "selang-2", cek: n - 2, pred: fs_[n % 2] });
  return out;
}

// Hitung gambar berikutnya. Lempar Error bila tidak ada model / ambigu.
function prediksi(seq) {
  const kind = seq[0].kind;
  if (kind === "kotak") return { fig: { kind, val: null, fill: null }, lemah: false, catatan: "kotak tetap" };
  const atribut = [["val", modelAngka(seq.map(f => f.val), MOD[kind])]];
  if (seq[0].fill !== null) atribut.push(["fill", modelIsian(seq.map(f => f.fill))]);
  const hasil = { kind, val: null, fill: null };
  let lemah = false;
  const catatan = [];
  const r = RENTANG[kind];
  for (let [nama, fits] of atribut) {
    // Prediksi yang tidak bisa digambar (mis. dots 10) bukan kandidat nyata bagi peserta → buang,
    // asalkan masih ada prediksi lain yang bisa digambar.
    if (nama === "val" && r && fits.length) {
      const dalam = fits.filter(f => f.pred >= r[0] && f.pred <= r[1]);
      if (!dalam.length) throw new Error(`prediksi ${kind} ${fits.map(f => `${f.model}→${f.pred}`).join(", ")} di luar rentang gambar ${r[0]}–${r[1]}`);
      fits = dalam;
    }
    const label = nama === "fill" ? "isian" : kind === "arrow" ? "sudut" : kind === "corner" ? "posisi" : "jumlah";
    if (!fits.length) throw new Error(`tidak ada model yang cocok untuk ${label}`);
    const preds = new Set(fits.map(f => f.pred));
    if (preds.size > 1) {
      const tampil = v => (nama === "fill" ? (v ? "penuh" : "garis") : kind === "arrow" ? v * 45 : v);
      throw new Error(`deret ambigu pada ${label}: ${fits.map(f => `${f.model}→${tampil(f.pred)}`).join(", ")}`);
    }
    hasil[nama] = fits[0].pred;
    if (Math.max(...fits.map(f => f.cek)) < 2) lemah = true;
    catatan.push(`${label}:${fits.map(f => f.model).join("/")}`);
  }
  return { fig: hasil, lemah, catatan: catatan.join(" ") };
}

// ---------- cek satu butir ----------
function cekButir(item) {
  const err = [];
  let seq, opsi = [];
  try { seq = parseTeks(item.teks); } catch (e) { err.push(e.message); }
  if (!Array.isArray(item.opsi) || item.opsi.length !== 5) err.push("opsi harus berisi 5 pilihan");
  else {
    item.opsi.forEach((o, i) => { try { opsi.push(kanon(parseOpsi(o))); } catch (e) { err.push(`opsi[${i}]: ${e.message}`); opsi.push(null); } });
    const lihat = new Map();
    opsi.forEach((k, i) => { if (k === null) return; if (lihat.has(k)) err.push(`opsi[${lihat.get(k)}] dan opsi[${i}] sama ("${k}")`); else lihat.set(k, i); });
  }
  if (!Number.isInteger(item.jawab) || item.jawab < 0 || item.jawab > 4) err.push(`jawab ${item.jawab} bukan indeks 0–4`);
  let lemah = false;
  if (seq && !err.length) {
    try {
      const p = prediksi(seq);
      lemah = p.lemah;
      const k = kanon(p.fig);
      const idx = opsi.map((o, i) => (o === k ? i : -1)).filter(i => i >= 0);
      if (idx.length !== 1) err.push(`prediksi "${k}" muncul ${idx.length}× di opsi`);
      else if (idx[0] !== item.jawab) err.push(`kunci salah: prediksi "${k}" ada di opsi[${idx[0]}], jawab = ${item.jawab}`);
    } catch (e) { err.push(e.message); }
  }
  return { err, lemah, seqKey: seq ? seq.map(kanon).join("|") : null };
}

// ---------- cek seluruh bank ----------
function periksa(data) {
  const errors = [], ringkasan = [];
  for (const s of (data.soal || []).filter(s => s.topik === "fig-serial")) {
    const butir = [["induk", s]];
    if (s.contoh) butir.push(["contoh", s.contoh]);
    if (Array.isArray(s.variasi)) s.variasi.forEach((v, i) => butir.push([`variasi[${i}]`, v]));
    const r = { id: s.id, total: 0, ok: 0, posisi: [0, 0, 0, 0, 0], lemah: [] };
    const seqSeen = new Map();
    for (const [label, it] of butir) {
      r.total++;
      const h = cekButir(it || {});
      if (Number.isInteger(it && it.jawab) && it.jawab >= 0 && it.jawab < 5) r.posisi[it.jawab]++;
      const tKey = h.seqKey || String(it && it.teks);
      if (seqSeen.has(tKey)) h.err.push(`teks/deret sama dengan ${seqSeen.get(tKey)}`);
      else seqSeen.set(tKey, label);
      if (h.lemah) r.lemah.push(label);
      if (h.err.length) h.err.forEach(e => errors.push(`fig-serial ${s.id} ${label}: ${e}`));
      else r.ok++;
    }
    ringkasan.push(r);
  }
  return { errors, ringkasan };
}

function cekSerialGambar(data) {
  return periksa(data).errors;
}

// ---------- self-test ----------
function selfTest() {
  const q = (seq, opsi, jawab) => ({ teks: `Gambar berikutnya adalah ...[[seq ${seq.join("|")}]]`, opsi: opsi.map(o => `[[${o}]]`), jawab });
  const kasus = [
    { nama: "benar: panah +45", it: q(["arrow 0", "arrow 45", "arrow 90"], ["arrow 90", "arrow 135", "arrow 180", "arrow 0", "arrow 45"], 1), harus: null },
    { nama: "benar: selang-2 + isian", it: q(["poly 3", "poly 4 penuh", "poly 5", "poly 6 penuh"], ["poly 7 penuh", "poly 7", "poly 6", "poly 8", "poly 5"], 1), harus: null },
    { nama: "kunci salah", it: q(["dots 1", "dots 2", "dots 3", "dots 4"], ["dots 4", "dots 5", "dots 6", "dots 3", "dots 7"], 2), harus: /kunci salah/ },
    { nama: "ambigu (konstan 4 vs fibonacci 5)", it: q(["dots 1", "dots 2", "dots 3"], ["dots 4", "dots 5", "dots 6", "dots 3", "dots 7"], 0), harus: /ambigu/ },
    { nama: "benar: 2,4,6 → 8 (fibonacci→10 tak bisa digambar)", it: q(["dots 2", "dots 4", "dots 6"], ["dots 8", "dots 6", "dots 9", "dots 7", "dots 5"], 0), harus: null },
    { nama: "benar: kali-r", it: q(["dots 1", "dots 2", "dots 4"], ["dots 7", "dots 6", "dots 8", "dots 5", "dots 9"], 2), harus: null },
    { nama: "opsi ganda", it: q(["corner 0", "corner 1", "corner 2"], ["corner 3", "corner 3", "corner 0", "corner 1", "kotak"], 0), harus: /sama/ },
    { nama: "tidak ada model", it: q(["dots 1", "dots 5", "dots 2", "dots 9"], ["dots 1", "dots 2", "dots 3", "dots 4", "dots 5"], 0), harus: /tidak ada model/ },
    { nama: "jenis campur", it: q(["dots 1", "poly 3", "dots 3"], ["dots 4", "dots 5", "dots 6", "dots 7", "dots 8"], 0), harus: /mencampur/ },
    { nama: "sudut bukan kelipatan 45", it: q(["arrow 0", "arrow 30", "arrow 60"], ["arrow 90", "arrow 45", "arrow 0", "arrow 135", "arrow 180"], 0), harus: /kelipatan 45/ },
    { nama: "deret terlalu pendek", it: q(["dots 1", "dots 2"], ["dots 3", "dots 4", "dots 5", "dots 6", "dots 7"], 0), harus: /minimal 3/ },
    { nama: "prediksi tidak ada di opsi", it: q(["dots 1", "dots 3", "dots 5"], ["dots 6", "dots 9", "dots 4", "dots 3", "dots 1"], 0), harus: /muncul 0×/ },
  ];
  let gagal = 0;
  for (const k of kasus) {
    const e = cekButir(k.it).err;
    const lolos = k.harus ? e.some(x => k.harus.test(x)) : e.length === 0;
    console.log(`${lolos ? "✓" : "✗"} ${k.nama}${e.length ? "  → " + e.join("; ") : ""}`);
    if (!lolos) gagal++;
  }
  // duplikat teks antar variasi
  const base = q(["dots 1", "dots 3", "dots 5"], ["dots 7", "dots 4", "dots 6", "dots 8", "dots 9"], 0);
  const dup = periksa({ soal: [{ id: "uji", topik: "fig-serial", ...base, contoh: q(["dots 3", "dots 5", "dots 7"], ["dots 4", "dots 9", "dots 6", "dots 7", "dots 8"], 1), variasi: [{ ...base }] }] }).errors;
  const okDup = dup.length === 1 && /variasi\[0\].*sama dengan induk/.test(dup[0]);
  console.log(`${okDup ? "✓" : "✗"} variasi menduplikasi induk${dup.length ? "  → " + dup.join("; ") : ""}`);
  if (!okDup) gagal++;
  console.log(gagal ? `✗ self-test: ${gagal} kasus tidak sesuai harapan` : "✓ self-test lulus");
  return gagal === 0;
}

module.exports = { cekSerialGambar, periksa, cekButir, prediksi };

if (require.main === module) {
  if (process.argv.includes("--self-test")) process.exit(selfTest() ? 0 : 1);
  const file = path.join(__dirname, "..", "latihan-tiu", "data", "bank-soal.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const { errors, ringkasan } = periksa(data);
  for (const r of ringkasan) {
    console.log(`${r.id}: ${r.ok}/${r.total} ok, posisi jawab A-E = [${r.posisi.join(", ")}]${r.lemah.length ? `, lemah (1 pemeriksaan): ${r.lemah.join(", ")}` : ""}`);
  }
  if (errors.length) {
    console.error(`✗ ${errors.length} masalah serial gambar:`);
    errors.forEach(e => console.error("  - " + e));
    process.exit(1);
  }
  console.log(`✓ semua ${ringkasan.reduce((a, r) => a + r.total, 0)} butir serial gambar lolos`);
}
