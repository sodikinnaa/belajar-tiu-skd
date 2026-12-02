// Generator soal persen tanpa batas, dibangun dari "Tabel persen lengkap" di bank-soal.json.
// Dipakai di browser (window.GenPersen) dan di Node (scripts/validasi-soal.js menguji ribuan soal).
//
// Cara kerja:
// 1. Kunci dihitung dengan pecahan eksak dari kolom "Pecahan" (12,5% = 1/8), angka dipilih agar hasilnya bulat.
// 2. Sebelum soal ditampilkan, cek() menghitung ulang dengan cara kedua: desimal dari label persen
//    (12,5 / 100). Opsi juga dicek: 5 pilihan, unik, positif, dan hanya satu yang benar.
// 3. Soal yang gagal dicek dibuang dan dibuat ulang.
(function (root) {
  "use strict";
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  // angka gaya Indonesia: 1.234,5
  const fmt = x => { let [i, d] = (Math.round(x * 1e6) / 1e6).toString().split("."); i = i.replace(/\B(?=(\d{3})+(?!\d))/g, "."); return i + (d ? "," + d : ""); };
  const rp = x => "Rp" + fmt(x);
  // "12,5%" → 12.5, "33⅓%" → 33.333…
  const nilaiPersen = lab => {
    const m = /^(\d+)(?:,(\d+))?(⅓|⅔)?%$/.exec(lab);
    if (!m) return NaN;
    return +(m[1] + "." + (m[2] || "0")) + (m[3] === "⅓" ? 1 / 3 : m[3] === "⅔" ? 2 / 3 : 0);
  };
  // pecahan n/d → label persen ("7/40" → "17,5%")
  const labelPersen = (n, d) => {
    const p = 100 * n / d;
    if (Number.isInteger(Math.round(p * 1e6) / 1e6 * 1000)) return fmt(p) + "%";
    const w = Math.floor(p), r = Math.round((p - w) * 3);
    return w + (r === 1 ? "⅓" : "⅔") + "%";
  };
  const sama = (a, b) => Math.abs(a - b) < 1e-6;

  // Baris tabel → { lab, n, d, cara, p } (100% dilewati karena terlalu mudah).
  function baris(rows) {
    return rows.map(r => {
      const [n, d] = r[1].includes("/") ? r[1].split("/").map(Number) : [+r[1], 1];
      return { lab: r[0], n, d, cara: r[3], p: nilaiPersen(r[0]) };
    }).filter(x => x.d > 1 && Number.isInteger(x.n) && sama(x.p, 100 * x.n / x.d));
  }

  // 4 pengecoh, opsi diurutkan naik. Posisi kunci diundi dulu (A–E rata), lalu diisi pengecoh
  // di bawah dan di atas jawaban: jebakan dulu (urut prioritas), sisanya jawaban ± langkah.
  function susunOpsi(ans, jebakan, rnd, show) {
    const satuan = ans >= 10000 ? 1000 : 1, step = Math.max(1, Math.round(ans / 10 / satuan)) * satuan;
    const ok = (v, a) => Number.isInteger(v) && v > 0 && v !== ans && !a.includes(v);
    for (let t = 0; t < 10; t++) {
      const pos = Math.floor(rnd() * 5), lo = [], hi = [];
      for (const v of jebakan) { if (v < ans && lo.length < pos && ok(v, lo)) lo.push(v); if (v > ans && hi.length < 4 - pos && ok(v, hi)) hi.push(v); }
      for (let k = 1; k < 60 && (lo.length < pos || hi.length < 4 - pos); k++) {
        if (lo.length < pos && ok(ans - k * step, lo)) lo.push(ans - k * step);
        if (hi.length < 4 - pos && ok(ans + k * step, hi)) hi.push(ans + k * step);
      }
      if (lo.length !== pos || hi.length !== 4 - pos) continue; // jawaban terlalu kecil untuk posisi ini
      const nilai = [...lo, ans, ...hi].sort((a, b) => a - b);
      return { opsi: nilai.map(show), nilai, jawab: nilai.indexOf(ans) };
    }
    return null;
  }
  const acak = (rnd, a) => a[Math.floor(rnd() * a.length)];
  const antara = (rnd, lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
  const tetangga = (R, x, m) => R.filter(y => y !== x).sort((a, b) => Math.abs(a.p - x.p) - Math.abs(b.p - x.p)).slice(0, m);

  const JENIS = {
    // P% × N = ?
    bagian(R, rnd) {
      const x = acak(rnd, R), k = antara(rnd, Math.max(1, Math.ceil(20 / x.d)), Math.max(1, Math.floor(1000 / x.d)));
      const N = x.d * k, ans = x.n * k;
      const q = susunOpsi(ans, [...tetangga(R, x, 4).map(y => N * y.n / y.d), ans * 10, ans / 10, k, N - ans], rnd, fmt);
      if (!q) return null;
      return { ...q, jenis: "Mencari bagian", teks: rnd() < 0.5 ? `${x.lab} × ${fmt(N)} = ...` : `${x.lab} dari ${fmt(N)} adalah ...`,
        uji: { ans, ulang: N * x.p / 100 },
        langkah: [`${x.lab} = <b>${x.n}/${x.d}</b> (cara cepat: ${x.cara}).`, `${fmt(N)} : ${x.d} = ${fmt(k)}.`,
          ...(x.n > 1 ? [`${fmt(k)} × ${x.n} = <b>${fmt(ans)}</b>.`] : [`Hasilnya <b>${fmt(ans)}</b>.`]),
          `Cek: ${fmt(ans)} : ${fmt(N)} × 100% = ${x.lab} ✓`] };
    },
    // B dari N = …%
    persentase(R, rnd) {
      const x = acak(rnd, R), k = antara(rnd, Math.max(1, Math.ceil(20 / x.d)), Math.max(1, Math.floor(600 / x.d)));
      const N = x.d * k, B = x.n * k, g = gcd(B, N);
      // 5 baris tabel berurutan, posisi kunci di dalam jendela diundi.
      const S = R.slice().sort((a, b) => a.p - b.p), i = S.indexOf(x);
      const awal = Math.min(Math.max(0, i - Math.floor(rnd() * 5)), S.length - 5), pil = S.slice(awal, awal + 5);
      return { jenis: "Mencari persentase", teks: `${fmt(B)} dari ${fmt(N)} adalah ...`, opsi: pil.map(y => y.lab), nilai: pil.map(y => y.p), jawab: pil.indexOf(x),
        uji: { ans: x.p, ulang: B / N * 100 },
        langkah: [`Persentase = bagian : keseluruhan × 100%.`, `${fmt(B)}/${fmt(N)}${g > 1 ? ` = ${fmt(B / g)}/${fmt(N / g)} (sederhanakan, bagi ${fmt(g)})` : ""}.`,
          `${x.n}/${x.d} = <b>${x.lab}</b> (lihat tabel).`, `Cek: ${x.lab} × ${fmt(N)} = ${fmt(B)} ✓`] };
    },
    // P% dari suatu bilangan = B → bilangan?
    keseluruhan(R, rnd) {
      const x = acak(rnd, R), k = antara(rnd, Math.max(1, Math.ceil(20 / x.d)), Math.max(1, Math.floor(1000 / x.d)));
      const N = x.d * k, B = x.n * k;
      const q = susunOpsi(N, [B * x.n / x.d, B * x.d, ...tetangga(R, x, 3).map(y => B * y.d / y.n), N + x.d, N - x.d], rnd, fmt);
      if (!q) return null;
      return { ...q, jenis: "Mencari keseluruhan", teks: `${x.lab} dari suatu bilangan adalah ${fmt(B)}. Bilangan itu adalah ...`,
        uji: { ans: N, ulang: B / (x.p / 100) },
        langkah: [`${x.lab} = ${x.n}/${x.d}, jadi bilangan = ${fmt(B)}${x.n > 1 ? ` : ${x.n}` : ""} × ${x.d}.`, ...(x.n > 1 ? [`${fmt(B)} : ${x.n} = ${fmt(k)}.`] : []),
          `${fmt(k)} × ${x.d} = <b>${fmt(N)}</b>.`, `Cek: ${x.lab} × ${fmt(N)} = ${fmt(B)} ✓`] };
    },
    // Persen yang tidak ada di tabel: pecah jadi dua persen tabel (35% = 25% + 10%).
    gabungan(R, rnd) {
      const dasar = R.filter(y => y.p < 100 && y.d % 3 !== 0);
      let a, b, n, d;
      for (let t = 0; t < 100; t++) {
        [a, b] = [acak(rnd, dasar), acak(rnd, dasar)];
        if (a.p <= b.p) continue;
        n = a.n * b.d + b.n * a.d; d = a.d * b.d; const g = gcd(n, d); n /= g; d /= g;
        if (n < d && !R.some(y => sama(y.p, 100 * n / d))) break;
        a = null;
      }
      if (!a) return null;
      const L = lcm(a.d, b.d), k = antara(rnd, Math.max(1, Math.ceil(40 / L)), Math.max(1, Math.floor(2000 / L)));
      const N = L * k, x = N * a.n / a.d, y = N * b.n / b.d, ans = x + y, lab = labelPersen(n, d);
      const q = susunOpsi(ans, [x, y, x - y, ans * 10, ans + y, ans - y + x], rnd, fmt);
      if (!q) return null;
      return { ...q, jenis: "Persen gabungan", teks: `${lab} × ${fmt(N)} = ...`,
        uji: { ans, ulang: N * nilaiPersen(lab) / 100 },
        langkah: [`${lab} tidak ada di tabel, pecah jadi <b>${a.lab} + ${b.lab}</b>.`, `${a.lab} × ${fmt(N)} = ${fmt(x)}.`, `${b.lab} × ${fmt(N)} = ${fmt(y)}.`,
          `${fmt(x)} + ${fmt(y)} = <b>${fmt(ans)}</b>.`, `Cek: ${fmt(ans)} : ${fmt(N)} × 100% = ${lab} ✓`] };
    },
    // Harga naik / turun P%
    naikTurun(R, rnd) {
      const x = acak(rnd, R.filter(y => y.p <= 50)), naik = rnd() < 0.5;
      const k = antara(rnd, Math.max(1, Math.ceil(20 / x.d)), Math.max(1, Math.floor(800 / x.d)));
      const N = x.d * k * 1000, ubah = x.n * k * 1000, ans = naik ? N + ubah : N - ubah;
      const lain = tetangga(R, x, 2).map(y => N * y.n / y.d);
      const q = susunOpsi(ans, [ubah, naik ? N - ubah : N + ubah, ...lain.map(v => naik ? N + v : N - v), N], rnd, rp);
      if (!q) return null;
      return { ...q, jenis: naik ? "Kenaikan harga" : "Diskon / penurunan", teks: `Harga sebuah barang ${rp(N)}, lalu ${naik ? "naik" : "turun (diskon)"} ${x.lab}. Harga sekarang adalah ...`,
        uji: { ans, ulang: N * (1 + (naik ? 1 : -1) * x.p / 100) },
        langkah: [`${x.lab} × ${rp(N)} = ${rp(ubah)} (cara cepat: ${x.cara}).`, `${rp(N)} ${naik ? "+" : "−"} ${rp(ubah)} = <b>${rp(ans)}</b>.`,
          `Jebakan: ${rp(ubah)} hanya besar ${naik ? "kenaikannya" : "diskonnya"}, bukan harga sekarang.`] };
    }
  };

  // Validasi soal dengan cara kedua. Mengembalikan daftar masalah (kosong = lolos).
  function cek(q) {
    const e = [];
    if (!q.teks || !Array.isArray(q.opsi) || q.opsi.length !== 5) e.push("harus 5 opsi");
    if (new Set(q.opsi).size !== q.opsi.length) e.push("opsi kembar");
    if (!Number.isInteger(q.jawab) || q.jawab < 0 || q.jawab >= q.opsi.length) e.push("indeks jawab salah");
    if (!sama(q.uji.ans, q.uji.ulang)) e.push(`kunci ${q.uji.ans} ≠ hitung ulang ${q.uji.ulang}`);
    if (!sama(q.nilai[q.jawab], q.uji.ans)) e.push("opsi kunci tidak sama dengan jawaban");
    if (q.nilai.filter(v => sama(v, q.uji.ulang)).length !== 1) e.push("jawaban benar tidak tepat satu");
    if (q.nilai.some(v => !(v > 0))) e.push("ada opsi tidak positif");
    if (!Array.isArray(q.langkah) || !q.langkah.length) e.push("langkah kosong");
    return e;
  }

  // Buat satu soal acak yang lolos cek(). rnd opsional (untuk uji dengan seed).
  function buat(R, rnd = Math.random, jenis) {
    const daftar = Object.keys(JENIS);
    for (let t = 0; t < 50; t++) {
      const j = jenis || acak(rnd, daftar), q = JENIS[j](R, rnd);
      if (q && !cek(q).length) return q;
    }
    throw new Error("GenPersen: gagal membuat soal yang lolos validasi");
  }

  const api = { baris, buat, cek, JENIS: Object.keys(JENIS), nilaiPersen, labelPersen };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.GenPersen = api;
})(typeof window !== "undefined" ? window : globalThis);
