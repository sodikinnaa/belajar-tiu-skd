// Soal lain untuk ana-7 (duduk melingkar / meja bundar).
// Ekspor: () => 20 variasi { teks, opsi[5], jawab, langkah[] }.
// Alur: spesifikasi terstruktur (orang + batasan + pertanyaan) -> teks & langkah dirender dari spesifikasi;
// kunci dihitung oleh pemecah brute force (orang pertama di kursi 1, permutasi sisanya) yang tidak memakai
// susunan tersembunyi pembuat soal. Modul melempar error bila ada variasi yang gagal cek.
"use strict";

module.exports = function buatAna7() {
  let seed = 7072026;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // mulberry32
  const pick = a => a[Math.floor(rnd() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Nama-nama dengan huruf awal berbeda supaya mudah dibaca.
  const NAMA = ["Agus", "Bayu", "Citra", "Dimas", "Eka", "Fitri", "Gilang", "Hana", "Indra", "Joko", "Kartika", "Lestari",
    "Made", "Nanda", "Oki", "Putu", "Rahmat", "Sinta", "Taufik", "Utari", "Vina", "Wulan", "Yusuf", "Zahra"];
  const ANGKA = { 5: "Lima", 6: "Enam", 8: "Delapan" };
  const TEMPAT = ["duduk mengelilingi meja bundar dengan jarak sama", "duduk melingkar mengelilingi api unggun dengan jarak sama",
    "duduk mengelilingi meja makan bundar dengan jarak antarkursi sama", "duduk mengelilingi meja rapat bundar dengan jarak sama"];

  // ---------- geometri & pemecah (independen dari pembuat soal) ----------
  const perms = {};
  function allSeatings(n) { // seat[p] untuk p = 0..n-1, orang 0 selalu di kursi 0
    if (perms[n]) return perms[n];
    const out = [];
    const rest = [];
    for (let s = 1; s < n; s++) rest.push(s);
    const rec = (arr, used, acc) => {
      if (acc.length === n - 1) { out.push([0, ...acc]); return; }
      for (let i = 0; i < arr.length; i++) if (!used[i]) { used[i] = true; acc.push(arr[i]); rec(arr, used, acc); acc.pop(); used[i] = false; }
    };
    rec(rest, [], []);
    return (perms[n] = out);
  }
  const dist = (n, a, b) => (b - a + n) % n;
  const isAdj = (n, a, b) => { const d = dist(n, a, b); return d === 1 || d === n - 1; };
  function holds(c, seat, n) {
    switch (c.t) {
      case "opp": return n % 2 === 0 && dist(n, seat[c.a], seat[c.b]) === n / 2;
      case "nopp": return !(n % 2 === 0 && dist(n, seat[c.a], seat[c.b]) === n / 2);
      case "adj": return isAdj(n, seat[c.a], seat[c.b]);
      case "nadj": return !isAdj(n, seat[c.a], seat[c.b]);
      case "btw": return c.a !== c.b && isAdj(n, seat[c.m], seat[c.a]) && isAdj(n, seat[c.m], seat[c.b]);
      case "cw": return dist(n, seat[c.a], seat[c.b]) === 1; // b tepat sesudah a searah jarum jam
    }
    throw new Error("batasan tak dikenal " + c.t);
  }
  // Jawaban pertanyaan pada satu susunan; null bila praanggapan pertanyaan tidak terpenuhi.
  function answerOf(q, seat, n) {
    const who = new Array(n);
    seat.forEach((s, p) => { who[s] = p; });
    const sx = seat[q.x];
    switch (q.t) {
      case "opp": return n % 2 === 0 ? [who[(sx + n / 2) % n]] : null;
      case "btw": {
        const d = dist(n, sx, seat[q.y]);
        if (d === 2) return [who[(sx + 1) % n]];
        if (d === n - 2) return [who[(sx - 1 + n) % n]];
        return null;
      }
      case "nbr": {
        const l = who[(sx - 1 + n) % n], r = who[(sx + 1) % n];
        if (l === q.y) return [r];
        if (r === q.y) return [l];
        return null;
      }
      case "cw": return [who[(sx + 1) % n]];
      case "pair": return [who[(sx - 1 + n) % n], who[(sx + 1) % n]].sort((a, b) => a - b);
    }
    throw new Error("pertanyaan tak dikenal " + q.t);
  }
  function solve(n, cons, q) {
    const valid = allSeatings(n).filter(seat => cons.every(c => holds(c, seat, n)));
    const answers = new Set();
    let bad = false;
    for (const seat of valid) {
      const a = answerOf(q, seat, n);
      if (!a) { bad = true; break; }
      answers.add(a.join(","));
    }
    return { valid, answers, bad };
  }

  // ---------- render teks ----------
  function consText(c, nm) {
    switch (c.t) {
      case "opp": return `${nm[c.a]} berhadapan dengan ${nm[c.b]}.`;
      case "nopp": return `${nm[c.a]} tidak berhadapan dengan ${nm[c.b]}.`;
      case "adj": return `${nm[c.a]} duduk bersebelahan dengan ${nm[c.b]}.`;
      case "nadj": return `${nm[c.a]} tidak bersebelahan dengan ${nm[c.b]}.`;
      case "btw": return `${nm[c.m]} duduk tepat di antara ${nm[c.a]} dan ${nm[c.b]}.`;
      case "cw": return `Jika dihitung searah jarum jam, ${nm[c.b]} duduk tepat sesudah ${nm[c.a]}.`;
    }
  }
  function qText(q, nm) {
    switch (q.t) {
      case "opp": return `Siapa yang berhadapan dengan ${nm[q.x]}?`;
      case "btw": return `Siapa yang duduk tepat di antara ${nm[q.x]} dan ${nm[q.y]}?`;
      case "nbr": return `Selain ${nm[q.y]}, siapa yang duduk bersebelahan dengan ${nm[q.x]}?`;
      case "cw": return `Jika dihitung searah jarum jam, siapa yang duduk tepat sesudah ${nm[q.x]}?`;
      case "pair": return `Siapa saja yang duduk tepat di kiri dan kanan ${nm[q.x]}?`;
    }
  }
  const people = c => (c.t === "btw" ? [c.m, c.a, c.b] : [c.a, c.b]);
  const POS = new Set(["opp", "adj", "btw", "cw"]);

  // Semua batasan yang benar pada susunan tersembunyi (hanya dipakai pembuat soal).
  function pool(n, seat, dir) {
    const out = [];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      if (a === b) continue;
      if (a < b) {
        if (n % 2 === 0 && holds({ t: "opp", a, b }, seat, n)) out.push({ t: "opp", a, b });
        if (holds({ t: "adj", a, b }, seat, n)) out.push({ t: "adj", a, b });
        else { out.push({ t: "nadj", a, b }); if (n % 2 === 0 && !holds({ t: "opp", a, b }, seat, n) && rnd() < 0.3) out.push({ t: "nopp", a, b }); }
      }
      if (dir && holds({ t: "cw", a, b }, seat, n)) out.push({ t: "cw", a, b });
      for (let m = 0; m < n; m++) if (m !== a && m !== b && a < b && holds({ t: "btw", m, a, b }, seat, n)) out.push({ t: "btw", m, a, b });
    }
    return out;
  }

  const SPEC = [
    [6, "opp", false], [6, "btw", false], [6, "nbr", false], [6, "opp", false], [6, "cw", true],
    [6, "pair", false], [5, "pair", false], [6, "opp", true], [6, "nbr", true], [8, "opp", false],
    [6, "btw", false], [6, "cw", true], [6, "nbr", false], [6, "pair", true], [8, "btw", false],
    [6, "opp", false], [5, "pair", true], [6, "nbr", false], [8, "cw", true], [6, "opp", false],
  ];
  // posisi kunci: 4 per huruf A–E, diacak
  const POSISI = shuffle([0, 1, 2, 3, 4, 0, 1, 2, 3, 4, 0, 1, 2, 3, 4, 0, 1, 2, 3, 4]);

  function build(n, qt, dir) {
    const minC = n === 8 ? 4 : 3, maxC = n === 8 ? 6 : n === 5 ? 4 : 5;
    for (let attempt = 0; attempt < 5000; attempt++) {
      // susunan tersembunyi
      const order = shuffle([...Array(n).keys()]);
      const seat = new Array(n); order.forEach((p, s) => { seat[p] = s; });
      const who = order;
      const x = Math.floor(rnd() * n);
      const sx = seat[x];
      const q = { t: qt, x };
      if (qt === "btw") q.y = who[(sx + (rnd() < 0.5 ? 2 : n - 2)) % n];
      if (qt === "nbr") q.y = who[(sx + (rnd() < 0.5 ? 1 : n - 1)) % n];
      const hid = answerOf(q, seat, n);
      // batasan yang langsung membocorkan jawaban tidak dipakai
      const key = new Set([q.x, ...(q.y !== undefined && qt === "btw" ? [q.y] : [])]);
      const leaks = c => {
        if (!POS.has(c.t)) return false;
        const ps = people(c);
        if (qt === "pair" && c.t === "btw" && c.m === q.x) return true;
        return hid.some(h => ps.includes(h)) && ps.some(p => key.has(p));
      };
      let pl = shuffle(pool(n, seat, dir)).filter(c => !leaks(c));
      if (qt === "cw" && !pl.some(c => c.t === "cw")) continue;
      // mulai dari satu batasan positif (berhadapan / di antara bila ada)
      const firstIdx = pl.findIndex(c => c.t === "btw" || c.t === "opp" || (n === 5 && c.t === "adj"));
      if (firstIdx < 0) continue;
      const cons = [pl[firstIdx]];
      pl.splice(firstIdx, 1);
      if (dir) { const ci = pl.findIndex(c => c.t === "cw"); if (ci >= 0) { cons.push(pl[ci]); pl.splice(ci, 1); } }
      let r = solve(n, cons, q);
      while ((r.bad || r.answers.size > 1) && pl.length) {
        cons.push(pl.shift());
        r = solve(n, cons, q);
      }
      if (r.bad || r.answers.size !== 1) continue;
      // buang batasan yang tidak perlu (urutan acak), batasan pertama dipertahankan
      for (const c of shuffle(cons.slice(1))) {
        const tryC = cons.filter(d => d !== c);
        const t = solve(n, tryC, q);
        if (!t.bad && t.answers.size === 1 && tryC.length >= minC) cons.splice(cons.indexOf(c), 1);
      }
      if (cons.length < minC || cons.length > maxC) continue;
      if (dir && !cons.some(c => c.t === "cw")) continue;
      if (!dir && cons.some(c => c.t === "cw")) continue;
      // tiap batasan harus menyempitkan kemungkinan (tidak tersirat dari batasan lain)
      const nAll = solve(n, cons, q).valid.length;
      if (cons.some(c => solve(n, cons.filter(d => d !== c), q).valid.length === nAll)) continue;
      // terlalu mudah bila jawaban sudah langsung tertulis
      return { q, cons: [cons[0], ...shuffle(cons.slice(1))] };
    }
    throw new Error(`ana-7: gagal membuat soal ${n}/${qt}`);
  }

  const daftarKata = a => (a.length < 2 ? String(a[0]) : a.length === 2 ? a.join(" dan ") : a.slice(0, -1).join(", ") + ", dan " + a[a.length - 1]);
  const kursi = (n, s) => ((s % n) + n) % n + 1;
  const hasil = [];
  const teksDipakai = new Set();
  const INDUK = "Enam orang A, B, C, D, E, dan F duduk mengelilingi meja bundar";

  SPEC.forEach(([n, qt, dir], i) => {
    let spec, nm, teks;
    for (let t = 0; ; t++) {
      if (t > 50) throw new Error("ana-7: teks kembar terus");
      spec = build(n, qt, dir);
      nm = shuffle(NAMA).slice(0, n);
      const daftar = nm.slice().sort();
      const kalimat = spec.cons.map(c => consText(c, nm));
      teks = `${ANGKA[n]} orang, yaitu ${daftar.slice(0, -1).join(", ")}, dan ${daftar[n - 1]}, ${TEMPAT[i % TEMPAT.length]}. ${kalimat.join(" ")}<br>${qText(spec.q, nm)}`;
      if (!teksDipakai.has(teks) && !teks.startsWith(INDUK)) break;
    }
    teksDipakai.add(teks);
    const { q, cons } = spec;

    // ---------- cek dengan pemecah ----------
    const r = solve(n, cons, q);
    if (r.valid.length < 1) throw new Error(`ana-7 #${i + 1}: tidak ada susunan valid`);
    if (r.bad) throw new Error(`ana-7 #${i + 1}: praanggapan pertanyaan tidak selalu terpenuhi`);
    if (r.answers.size !== 1) throw new Error(`ana-7 #${i + 1}: jawaban tidak tunggal`);
    const ansIdx = [...r.answers][0].split(",").map(Number);
    const fmtAns = ids => ids.map(p => nm[p]).sort().join(" dan ");
    const kunci = fmtAns(ansIdx);

    // ---------- opsi ----------
    let pengecoh;
    if (qt === "pair") {
      const lain = [...Array(n).keys()].filter(p => p !== q.x);
      const pasangan = [];
      for (let a = 0; a < lain.length; a++) for (let b = a + 1; b < lain.length; b++) pasangan.push(fmtAns([lain[a], lain[b]]));
      // utamakan pasangan yang berbagi satu orang dengan kunci (lebih mengecoh)
      const kN = kunci.split(" dan ");
      const dekat = shuffle(pasangan.filter(s => s !== kunci && s.split(" dan ").some(z => kN.includes(z))));
      const jauh = shuffle(pasangan.filter(s => s !== kunci && !s.split(" dan ").some(z => kN.includes(z))));
      pengecoh = [...dekat.slice(0, 3), ...jauh].slice(0, 4);
    } else {
      // orang yang disebut di pertanyaan hanya dipakai sebagai pengecoh bila orang lain tidak cukup
      const disebut = [q.x, ...(q.y !== undefined ? [q.y] : [])];
      const calon = [...Array(n).keys()].filter(p => p !== ansIdx[0]);
      pengecoh = [...shuffle(calon.filter(p => !disebut.includes(p))), ...calon.filter(p => p === q.x), ...calon.filter(p => p === q.y)]
        .slice(0, 4).map(p => nm[p]);
      pengecoh = shuffle(pengecoh);
    }
    const pos = POSISI[i];
    const opsi = pengecoh.slice(0, 4);
    opsi.splice(pos, 0, kunci);
    if (new Set(opsi).size !== 5) throw new Error(`ana-7 #${i + 1}: opsi kembar`);
    // tiap pengecoh harus salah di semua susunan valid
    for (const s of r.valid) {
      const a = fmtAns(answerOf(q, s, n));
      opsi.forEach((o, k) => { if (k !== pos && o === a) throw new Error(`ana-7 #${i + 1}: pengecoh ${o} bisa benar`); });
      if (a !== kunci) throw new Error(`ana-7 #${i + 1}: kunci tidak konsisten`);
    }

    // ---------- langkah (dari susunan hasil pemecah) ----------
    const anchor = people(cons[0])[0];
    const base = r.valid[0];
    const seat = base.map(s => (s - base[anchor] + n) % n); // putar: anchor di kursi 1
    const langkah = [];
    langkah.push(`Tetapkan ${nm[anchor]} di kursi 1, lalu beri nomor kursi 1–${n} searah jarum jam (memutar susunan tidak mengubah apa pun).` +
      (n % 2 === 0 ? ` Berhadapan berarti selisih ${n / 2} kursi.` : ` Pada ${n} kursi tidak ada yang tepat berhadapan.`));
    const posC = cons.filter(c => POS.has(c.t)), negC = cons.filter(c => !POS.has(c.t));
    const diPos = [];
    posC.forEach(c => people(c).forEach(p => { if (p !== anchor && !diPos.includes(p)) diPos.push(p); }));
    const mirror = !cons.some(c => c.t === "cw");
    const kecil = c => { const t = consText(c, nm).replace(/\.$/, ""); return t.startsWith("Jika") ? "j" + t.slice(1) : t; };
    langkah.push(`${posC.map(kecil).join("; ")} → ambil ${diPos.map(p => `${nm[p]} = ${seat[p] + 1}`).join(", ")}` +
      (mirror ? " (susunan cerminnya juga boleh)." : "."));
    const sisa = [...Array(n).keys()].filter(p => p !== anchor && !diPos.includes(p));
    if (sisa.length) {
      const ks = sisa.map(p => seat[p] + 1).sort((a, b) => a - b);
      // apakah kursi sisa sudah pasti bila orang lain diletakkan seperti di atas?
      const tetap = [...Array(n).keys()].filter(p => !sisa.includes(p));
      const cocok = r.valid.filter(v => tetap.every(p => (v[p] - v[anchor] + n) % n === seat[p])).length;
      const isi = sisa.slice().sort((a, b) => seat[a] - seat[b]).map(p => `${nm[p]} = ${seat[p] + 1}`).join(", ");
      let kal = `Sisa kursi ${daftarKata(ks)} untuk ${daftarKata(sisa.map(p => nm[p]))}.`;
      if (sisa.length > 1 || negC.length) {
        if (negC.length) kal += ` Syarat "${negC.map(kecil).join("; ")}" → `;
        else kal += " ";
        kal += cocok > 1 ? `mis. ${isi} (urutan lain di kursi ini tidak mengubah jawaban).` : `${isi}.`;
      }
      langkah.push(kal);
    } else if (negC.length) {
      langkah.push(`Cek: ${negC.map(kecil).join("; ")} ✓.`);
    }
    if (r.valid.length > 1) langkah.push(`Susunan lain yang memenuhi semua syarat${mirror ? " (termasuk cerminannya)" : ""} memberi jawaban yang sama.`);
    const sx = seat[q.x] + 1;
    const ax = ansIdx.map(p => seat[p] + 1);
    let akhir;
    if (qt === "opp") akhir = `Berhadapan dengan ${nm[q.x]} (kursi ${sx}) adalah kursi ${ax[0]} → <b>${kunci}</b>.`;
    if (qt === "btw") akhir = `Di antara ${nm[q.x]} (kursi ${sx}) dan ${nm[q.y]} (kursi ${seat[q.y] + 1}) ada kursi ${ax[0]} → <b>${kunci}</b>.`;
    if (qt === "nbr") akhir = `Sebelah ${nm[q.x]} (kursi ${sx}) adalah kursi ${seat[q.y] + 1} (${nm[q.y]}) dan kursi ${ax[0]} → <b>${kunci}</b>.`;
    if (qt === "cw") akhir = `Searah jarum jam, sesudah kursi ${sx} (${nm[q.x]}) adalah kursi ${kursi(n, sx)} → <b>${kunci}</b>.`;
    if (qt === "pair") akhir = `Kiri-kanan ${nm[q.x]} (kursi ${sx}) adalah kursi ${kursi(n, sx - 2)} dan ${kursi(n, sx)} → <b>${kunci}</b>.`;
    langkah.push(akhir);
    // gabungkan bila lebih dari 5 langkah
    while (langkah.length > 5) { const a = langkah.splice(2, 2); langkah.splice(2, 0, a.join(" ")); }
    if (langkah.length < 3) throw new Error(`ana-7 #${i + 1}: langkah terlalu sedikit`);
    hasil.push({ teks, opsi, jawab: pos, langkah });
  });

  if (hasil.length !== 20) throw new Error("ana-7: jumlah variasi bukan 20");
  return hasil;
};
