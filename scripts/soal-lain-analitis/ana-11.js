// Soal lain untuk ana-11 (pemilihan bersyarat).
// Ekspor: () => 20 variasi { teks, opsi[5], jawab, langkah[] }.
// Alur: spesifikasi terstruktur (calon + k + batasan + pertanyaan) -> teks dirender dari spesifikasi;
// kunci dihitung oleh pemecah brute force (enumerasi semua kombinasi k orang). Langkah dirender dari
// penalaran maju (termasuk kontraposisi) yang dicek ulang terhadap hasil pemecah.
// Opsi E selalu "Tidak dapat ditentukan" (seperti induk); 3 dari 20 variasi memang tidak dapat ditentukan.
// Modul melempar error bila ada variasi yang gagal cek.
"use strict";

module.exports = function buatAna11() {
  let seed = 11112026;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // mulberry32
  const pick = a => a[Math.floor(rnd() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const NAMA = ["Arif", "Bunga", "Cahya", "Dodi", "Erna", "Feri", "Galuh", "Hendra", "Irma", "Jaka", "Kiki", "Lukman",
    "Mega", "Nurul", "Opik", "Puspa", "Ratna", "Slamet", "Tika", "Udin", "Vivi", "Wawan", "Yanti", "Zaki"];
  const ANGKA = { 2: "dua", 3: "tiga", 4: "empat", 5: "lima", 6: "enam" };
  const TUJUAN = ["untuk mewakili kantor dalam pelatihan", "sebagai panitia lomba 17 Agustus", "untuk berangkat tugas ke Makassar",
    "untuk mengikuti seleksi duta baca", "sebagai pengurus koperasi", "untuk tim cerdas cermat", "sebagai petugas upacara",
    "untuk mengikuti studi banding"];
  const TDD = "Tidak dapat ditentukan";

  // ---------- pemecah brute force ----------
  function combos(n, k) {
    const out = [];
    const rec = (start, acc) => {
      if (acc.length === k) { out.push(acc.slice()); return; }
      for (let i = start; i < n; i++) { acc.push(i); rec(i + 1, acc); acc.pop(); }
    };
    rec(0, []);
    return out;
  }
  function holds(c, sel) {
    const A = sel.includes(c.a), B = sel.includes(c.b);
    switch (c.t) {
      case "if": return !A || B;
      case "not": return !(A && B);
      case "tog": return A === B;
      case "min": return A || B;
    }
    throw new Error("batasan tak dikenal " + c.t);
  }
  const validSel = (n, k, cons) => combos(n, k).filter(s => cons.every(c => holds(c, s)));

  // jawaban pemecah untuk tiap jenis pertanyaan
  function solve(sp) {
    const { n, k, cons, q } = sp;
    const valid = validSel(n, k, cons);
    const res = { valid };
    if (q.t === "cond") {
      const v = valid.filter(s => s.includes(q.x) === q.in);
      res.condValid = v;
      res.answers = new Set(v.map(s => s.filter(p => !(q.in && p === q.x)).join(",")));
    } else if (q.t === "never") {
      res.answers = new Set([...Array(n).keys()].filter(p => !valid.some(s => s.includes(p))).map(String));
    } else if (q.t === "always") {
      res.answers = new Set([...Array(n).keys()].filter(p => valid.every(s => s.includes(p))).map(String));
    } else if (q.t === "which") {
      res.answers = new Set(valid.map(s => s.join(",")));
    } else if (q.t === "count") {
      res.answers = new Set([String(valid.length)]);
    }
    return res;
  }

  // ---------- teks ----------
  function consText(c, nm) {
    switch (c.t) {
      case "if": return `Jika ${nm[c.a]} dipilih, ${nm[c.b]} juga dipilih.`;
      case "not": return `${nm[c.a]} tidak boleh dipilih bersama ${nm[c.b]}.`;
      case "tog": return `${nm[c.a]} dan ${nm[c.b]} harus dipilih bersama (keduanya dipilih atau keduanya tidak).`;
      case "min": return `Minimal satu dari ${nm[c.a]} dan ${nm[c.b]} harus dipilih.`;
    }
  }
  const pendek = (c, nm) => {
    switch (c.t) {
      case "if": return `"jika ${nm[c.a]} maka ${nm[c.b]}"`;
      case "not": return `"${nm[c.a]} tidak bersama ${nm[c.b]}"`;
      case "tog": return `"${nm[c.a]} dan ${nm[c.b]} harus bersama"`;
      case "min": return `"minimal satu dari ${nm[c.a]} dan ${nm[c.b]}"`;
    }
  };
  function qText(q, nm, k) {
    switch (q.t) {
      case "cond":
        if (q.in && k === 2) return `Jika ${nm[q.x]} dipilih, siapa orang lain yang dipilih?`;
        if (q.in) return `Jika ${nm[q.x]} dipilih, siapa ${ANGKA[k - 1]} orang lain yang dipilih?`;
        return `Jika ${nm[q.x]} tidak dipilih, siapa saja yang dipilih?`;
      case "never": return "Siapa yang pasti tidak dipilih?";
      case "always": return "Siapa yang pasti dipilih?";
      case "which": return k === 2 ? "Pasangan mana yang memenuhi semua syarat?" : "Susunan tim mana yang memenuhi semua syarat?";
      case "count": return "Ada berapa susunan pilihan berbeda yang memenuhi semua syarat?";
    }
  }
  const dan = a => (a.length < 2 ? String(a[0]) : a.length === 2 ? a.join(" dan ") : a.slice(0, -1).join(", ") + ", dan " + a[a.length - 1]);
  const atau = a => (a.length === 2 ? a.join(" atau ") : a.slice(0, -1).join(", ") + ", atau " + a[a.length - 1]);
  const selName = (s, nm) => dan(s.map(p => nm[p]).sort());

  // ---------- penalaran maju untuk langkah ----------
  // known: Map orang -> true/false. Mengembalikan { lines, known, contra }.
  function propagate(sp, nm, known0) {
    const { n, k, cons } = sp;
    const known = new Map(known0);
    const lines = [];
    const set = (p, v, why) => { known.set(p, v); lines.push(why); };
    let contra = null;
    for (let guard = 0; guard < 50 && !contra; guard++) {
      let changed = false;
      for (const c of cons) {
        const A = known.get(c.a), B = known.get(c.b);
        const ok = () => { changed = true; };
        if (c.t === "if") {
          if (A === true && B === false) { contra = `${nm[c.a]} dipilih padahal ${nm[c.b]} tidak — melanggar ${pendek(c, nm)}`; break; }
          if (A === true && B === undefined) { set(c.b, true, `${nm[c.a]} dipilih → ${nm[c.b]} juga dipilih (syarat ${pendek(c, nm)}).`); ok(); }
          else if (B === false && A === undefined) { set(c.a, false, `Kontraposisi ${pendek(c, nm)}: ${nm[c.b]} tidak dipilih → ${nm[c.a]} tidak dipilih.`); ok(); }
        } else if (c.t === "not") {
          if (A === true && B === true) { contra = `${nm[c.a]} dan ${nm[c.b]} terpilih bersama — melanggar ${pendek(c, nm)}`; break; }
          if (A === true && B === undefined) { set(c.b, false, `${nm[c.a]} dipilih → ${nm[c.b]} tidak boleh dipilih.`); ok(); }
          else if (B === true && A === undefined) { set(c.a, false, `${nm[c.b]} dipilih → ${nm[c.a]} tidak boleh dipilih.`); ok(); }
        } else if (c.t === "tog") {
          if (A !== undefined && B !== undefined && A !== B) { contra = `hanya satu dari ${nm[c.a]} dan ${nm[c.b]} yang dipilih — melanggar ${pendek(c, nm)}`; break; }
          if (A !== undefined && B === undefined) { set(c.b, A, `${nm[c.a]} ${A ? "dipilih" : "tidak dipilih"} → ${nm[c.b]} juga ${A ? "dipilih" : "tidak dipilih"} (harus bersama).`); ok(); }
          else if (B !== undefined && A === undefined) { set(c.a, B, `${nm[c.b]} ${B ? "dipilih" : "tidak dipilih"} → ${nm[c.a]} juga ${B ? "dipilih" : "tidak dipilih"} (harus bersama).`); ok(); }
        } else if (c.t === "min") {
          if (A === false && B === false) { contra = `${nm[c.a]} dan ${nm[c.b]} sama-sama tidak dipilih — melanggar ${pendek(c, nm)}`; break; }
          if (A === false && B === undefined) { set(c.b, true, `${nm[c.a]} tidak dipilih → ${nm[c.b]} harus dipilih (minimal satu dari keduanya).`); ok(); }
          else if (B === false && A === undefined) { set(c.a, true, `${nm[c.b]} tidak dipilih → ${nm[c.a]} harus dipilih (minimal satu dari keduanya).`); ok(); }
        }
        if (changed) break;
      }
      if (contra) break;
      if (changed) continue;
      // kuota tepat k
      const ya = [...Array(n).keys()].filter(p => known.get(p) === true);
      const tak = [...Array(n).keys()].filter(p => known.get(p) === undefined);
      if (ya.length > k) { contra = `terpilih ${ya.length} orang (${dan(ya.map(p => nm[p]))}), padahal hanya boleh ${k}`; break; }
      if (ya.length + tak.length < k) { contra = `yang masih mungkin dipilih kurang dari ${k} orang`; break; }
      if (tak.length && ya.length === k) {
        tak.forEach(p => known.set(p, false));
        lines.push(`Sudah ${k} orang (${dan(ya.map(p => nm[p]))}) → ${dan(tak.map(p => nm[p]))} tidak dipilih.`);
        continue;
      }
      if (tak.length && ya.length + tak.length === k) {
        tak.forEach(p => known.set(p, true));
        lines.push(`Harus tepat ${k} orang → ${dan(tak.map(p => nm[p]))} juga dipilih.`);
        continue;
      }
      break;
    }
    return { lines, known, contra };
  }
  const violation = (sp, s, nm) => sp.cons.find(c => !holds(c, s));

  // ---------- pembuatan spesifikasi ----------
  const TYPES = ["if", "not", "tog", "min"];
  function randomCons(n, m) {
    const cons = [];
    const used = new Set();
    for (let t = 0; cons.length < m && t < 100; t++) {
      const a = Math.floor(rnd() * n); let b = Math.floor(rnd() * n);
      if (a === b) continue;
      const ty = pick(["if", "if", "if", "not", "not", "tog", "min"]);
      const key = [Math.min(a, b), Math.max(a, b)].join("-");
      if (used.has(key)) continue;
      used.add(key);
      cons.push(ty === "if" ? { t: ty, a, b } : { t: ty, a: Math.min(a, b), b: Math.max(a, b) });
    }
    return cons;
  }

  // [jenis, n, k, tidakDapatDitentukan]
  const SPEC = [
    ["cond1", 4, 2, false], ["cond1", 5, 2, false], ["never", 5, 2, false], ["which", 5, 2, false], ["cond1", 5, 2, true],
    ["condP", 5, 3, false], ["always", 5, 3, false], ["cond1", 6, 2, false], ["condOut", 5, 2, false], ["never", 6, 3, false],
    ["which", 6, 3, false], ["cond1", 6, 2, true], ["count", 5, 2, false], ["cond1", 5, 2, false], ["always", 6, 2, false],
    ["condP", 6, 3, false], ["never", 5, 3, false], ["condOut", 6, 2, false], ["which", 4, 2, false], ["condP", 6, 3, true],
  ];
  const nonE = SPEC.filter(s => !s[3]).length;
  const posPool = shuffle([...Array(nonE).keys()].map(i => i % 4));
  let posIdx = 0;

  function makeOne(i, [jenis, n, k, wantE], pos) {
    for (let attempt = 0; attempt < 20000; attempt++) {
      const m = 2 + Math.floor(rnd() * (n >= 5 ? 3 : 2)); // 2–4 batasan (2–3 untuk 4 calon)
      const cons = randomCons(n, m);
      if (cons.length < 2) continue;
      const q = { t: jenis.startsWith("cond") ? "cond" : jenis };
      if (q.t === "cond") { q.x = Math.floor(rnd() * n); q.in = jenis !== "condOut"; }
      const sp = { n, k, cons, q };
      const r = solve(sp);
      if (r.valid.length < 1) continue;
      // tiap batasan harus berpengaruh
      if (cons.some(c => validSel(n, k, cons.filter(d => d !== c)).length === r.valid.length)) continue;
      // syarat harus memakai x pada pertanyaan bersyarat (supaya tidak sepele) & kondisi mungkin terjadi
      if (q.t === "cond") {
        if (r.condValid.length < 1) continue;
        if (!cons.some(c => c.a === q.x || c.b === q.x)) continue;
        if (wantE ? r.answers.size < 2 : r.answers.size !== 1) continue;
        if (!wantE && r.condValid.length === r.valid.length) continue; // kondisi harus menyaring
      } else if (q.t === "never" || q.t === "always") {
        if (r.answers.size !== 1 || r.valid.length < 2) continue;
        // orang lain harus bisa dipilih (never) / bisa tidak dipilih (always): otomatis karena answers.size === 1
      } else if (q.t === "which") {
        if (r.valid.length < 1 || r.valid.length > 2) continue;
      } else if (q.t === "count") {
        if (r.valid.length < pos + 1 || r.valid.length < 2) continue;
      }
      const v = render(i, sp, r, pos, wantE);
      if (v) return v;
    }
    throw new Error(`ana-11 #${i + 1}: gagal membuat soal ${jenis}`);
  }

  const teksDipakai = new Set();
  function render(i, sp, r, pos, wantE) {
    const { n, k, cons, q } = sp;
    const nm = shuffle(NAMA).slice(0, n).sort();
    const isPair = q.t === "cond" && (k === 3 || !q.in);
    const teks = `Dari ${ANGKA[n]} calon, yaitu ${dan(nm)}, akan dipilih tepat ${ANGKA[k]} orang ${TUJUAN[i % TUJUAN.length]}. ` +
      `${cons.map(c => consText(c, nm)).join(" ")}<br>${qText(q, nm, k)}`;
    if (teksDipakai.has(teks)) return null;

    // ----- opsi -----
    let kunci, pengecoh = [], langkah = [];
    const all = [...Array(n).keys()];
    if (q.t === "cond") {
      const possible = [...r.answers].map(s => s.split(",").map(Number));
      const posNames = possible.map(s => selName(s, nm));
      kunci = wantE ? TDD : posNames[0];
      if (!isPair) {
        const posP = possible.map(s => s[0]);
        const imp = shuffle(all.filter(p => p !== q.x && !posP.includes(p)));
        const singles = imp.map(p => nm[p]);
        const gabung = [];
        const lainX = shuffle(all.filter(p => p !== q.x));
        for (let a = 0; a < lainX.length; a++) for (let b = a + 1; b < lainX.length; b++) {
          const pair = [lainX[a], lainX[b]];
          const nPos = pair.filter(p => posP.includes(p)).length;
          if (nPos === 2) continue; // bisa sama dengan himpunan jawaban → tidak dipakai
          const str = pair.map(p => nm[p]).sort().join(" atau ");
          if (nPos === 1) gabung.unshift(str); else gabung.push(str); // utamakan gabungan yang memuat jawaban mungkin
        }
        const nSingle = Math.min(singles.length, 3);
        pengecoh = [...singles.slice(0, nSingle), ...gabung].slice(0, 4);
        if (pengecoh.length < 4) return null;
        // gabungan diletakkan di posisi terakhir sebelum E, seperti induk
      } else {
        const pool = combos(n, q.in ? k : k).filter(s => q.in ? s.includes(q.x) : !s.includes(q.x))
          .map(s => s.filter(p => !(q.in && p === q.x))).filter(s => !r.answers.has(s.join(",")));
        pengecoh = shuffle(pool).slice(0, 4).map(s => selName(s, nm));
        if (pengecoh.length < 4) return null;
      }
    } else if (q.t === "never" || q.t === "always") {
      const t = Number([...r.answers][0]);
      kunci = nm[t];
      pengecoh = shuffle(all.filter(p => p !== t)).slice(0, 4).map(p => nm[p]);
      if (pengecoh.length < 4) return null;
    } else if (q.t === "which") {
      const v = pick(r.valid);
      kunci = selName(v, nm);
      const bad = shuffle(combos(n, k).filter(s => !r.answers.has(s.join(","))));
      if (bad.length < 4) return null;
      pengecoh = bad.slice(0, 4).map(s => selName(s, nm));
      sp._which = { v, peta: new Map(bad.slice(0, 4).map(s => [selName(s, nm), s])) };
    } else if (q.t === "count") {
      kunci = String(r.valid.length);
      pengecoh = [];
    }

    let opsi;
    if (wantE) {
      opsi = [...pengecoh.slice(0, 4), TDD];
      // gabungan "atau" di posisi D seperti induk
      opsi = [...opsi.slice(0, 4).filter(o => !o.includes(" atau ")), ...opsi.slice(0, 4).filter(o => o.includes(" atau ")), TDD];
    } else {
      let d4 = pengecoh.slice(0, 3);
      if (q.t !== "count") {
        // ambil 3 pengecoh; utamakan satu gabungan "atau" bila ada
        const gab = pengecoh.filter(o => o.includes(" atau "));
        const tung = pengecoh.filter(o => !o.includes(" atau "));
        d4 = gab.length ? [...tung.slice(0, 2), gab[0]] : tung.slice(0, 3);
        if (d4.length < 3) d4 = pengecoh.slice(0, 3);
      }
      if (q.t === "count") {
        const mm = Number(kunci);
        const nums = [];
        for (let d = pos; d >= 1; d--) nums.push(String(mm - d));
        nums.push(kunci);
        for (let d = 1; d <= 3 - pos; d++) nums.push(String(mm + d));
        if (Number(nums[0]) < 1) return null;
        opsi = [...nums, TDD];
      } else {
        const gab = d4.filter(o => o.includes(" atau ")), tung = shuffle(d4.filter(o => !o.includes(" atau ")));
        opsi = [...tung, ...gab];
        opsi.splice(pos, 0, kunci);
        opsi.push(TDD);
      }
    }
    if (opsi.length !== 5 || new Set(opsi).size !== 5) return null;
    const jawab = opsi.indexOf(kunci);
    if (opsi[4] !== TDD) return null;

    // ----- cek semua opsi terhadap pemecah -----
    const benar = o => {
      if (o === TDD) {
        if (q.t === "cond") return r.answers.size > 1;
        return false; // jenis lain selalu tertentu (dicek di bawah)
      }
      if (q.t === "cond") {
        const parts = o.split(" atau ");
        if (parts.length > 1) { // "P atau Q" benar hanya bila himpunan jawaban persis {P, Q}
          const ps = [...r.answers].map(s => selName(s.split(",").map(Number), nm)).sort();
          return ps.length === parts.length && ps.every((x, j) => x === parts.slice().sort()[j]);
        }
        return r.answers.size === 1 && selName([...r.answers][0].split(",").map(Number), nm) === o;
      }
      if (q.t === "never" || q.t === "always") return r.answers.has(String(nm.indexOf(o)));
      if (q.t === "which") return r.valid.some(s => selName(s, nm) === o);
      if (q.t === "count") return String(r.valid.length) === o;
    };
    const benarSemua = opsi.map(benar);
    if (benarSemua.filter(Boolean).length !== 1 || !benarSemua[jawab]) throw new Error(`ana-11 #${i + 1}: kunci tidak tunggal/benar: ${opsi.join(" | ")}`);
    // pengecoh tunggal pada soal bersyarat tidak boleh menjadi jawaban di susunan valid mana pun
    if (q.t === "cond") {
      const mungkin = new Set();
      [...r.answers].forEach(s => s.split(",").forEach(p => mungkin.add(nm[Number(p)])));
      opsi.forEach((o, j) => {
        if (j === jawab || o === TDD) return;
        if (o.includes(" atau ")) { if (o.split(" atau ").every(x => mungkin.has(x))) throw new Error(`ana-11 #${i + 1}: gabungan ${o} bisa benar`); }
        else if (!isPair && mungkin.has(o)) throw new Error(`ana-11 #${i + 1}: pengecoh ${o} mungkin benar`);
        else if (isPair && r.answers.has(o.split(" dan ").map(x => nm.indexOf(x)).sort((a, b) => a - b).join(","))) throw new Error(`ana-11 #${i + 1}: pengecoh ${o} mungkin benar`);
      });
    }
    if (wantE && r.answers.size < 2) throw new Error(`ana-11 #${i + 1}: seharusnya tidak dapat ditentukan`);

    // ----- langkah -----
    const cekKonsisten = (known, pool) => { // klaim penalaran harus cocok dengan pemecah
      for (const [p, val] of known) if (!pool.every(s => s.includes(p) === val)) throw new Error(`ana-11 #${i + 1}: penalaran tidak cocok dengan pemecah`);
    };
    const susun = s => `{${selName(s, nm)}}`;
    if (q.t === "cond") {
      const start = new Map([[q.x, q.in]]);
      const pr = propagate(sp, nm, start);
      if (pr.contra) throw new Error(`ana-11 #${i + 1}: kontradiksi tak terduga`);
      cekKonsisten(pr.known, r.condValid);
      if (!pr.lines.length) return null;
      // terlalu mudah bila cukup satu syarat langsung (+ kuota); minimal dua langkah penalaran atau cek kasus
      const inti = pr.lines.filter(l => !l.startsWith("Sudah ") && !l.startsWith("Harus tepat"));
      const masihTerbuka = all.some(p => pr.known.get(p) === undefined);
      if (!wantE && inti.length < 2 && !masihTerbuka) return null;
      langkah.push(`${nm[q.x]} ${q.in ? "dipilih" : "tidak dipilih"}. ` + pr.lines[0]);
      langkah.push(...pr.lines.slice(1));
      const undecided = all.filter(p => pr.known.get(p) === undefined);
      if (undecided.length) {
        // cek sisa kemungkinan secara langsung
        const cand = combos(n, k).filter(s => [...pr.known].every(([p, val]) => s.includes(p) === val));
        const bad = cand.filter(s => !r.condValid.some(v => v.join() === s.join()));
        let kal = bad.length ? `Cek sisa kemungkinan: ${bad.map(s => `${susun(s)} melanggar ${pendek(violation(sp, s, nm), nm)}`).join("; ")}. ` : "Cek sisa kemungkinan: ";
        kal += `${dan(r.condValid.map(susun))} memenuhi semua syarat.`;
        langkah.push(kal);
      } else {
        langkah.push(`Cek: ${susun(r.condValid[0])} memenuhi semua syarat ✓.`);
      }
      if (wantE) langkah.push(`Ada lebih dari satu kemungkinan (${atau(r.condValid.map(susun))}) → <b>${TDD}</b>.`);
      else langkah.push(`Jadi ${q.in ? "orang lain yang dipilih" : "yang dipilih"}: <b>${kunci}</b>.`);
    } else if (q.t === "never" || q.t === "always") {
      const t = Number([...r.answers][0]);
      const pr = propagate(sp, nm, new Map([[t, q.t === "always" ? false : true]]));
      if (!pr.contra) return null; // harus terbukti lewat pengandaian
      langkah.push(`Andaikan ${nm[t]} ${q.t === "always" ? "tidak dipilih" : "dipilih"}.` + (pr.lines.length ? " " + pr.lines[0] : ""));
      langkah.push(...pr.lines.slice(1));
      langkah.push(`Akibatnya ${pr.contra}. Jadi ${nm[t]} ${q.t === "always" ? "pasti dipilih" : "tidak mungkin dipilih"}.`);
      const lain = all.filter(p => p !== t);
      // bukti bahwa orang lain tidak "pasti"
      const saksi = [];
      for (const p of lain) {
        const s = r.valid.find(v => q.t === "never" ? v.includes(p) : !v.includes(p));
        if (!s) throw new Error(`ana-11 #${i + 1}: ${nm[p]} juga pasti`);
        if (!saksi.some(x => x.join() === s.join())) saksi.push(s);
      }
      langkah.push(`Pilihan ${dan(saksi.map(susun))} memenuhi semua syarat, jadi ${dan(lain.map(p => nm[p]))} ${q.t === "never" ? "masih mungkin dipilih" : "tidak selalu dipilih"} → <b>${kunci}</b>.`);
    } else if (q.t === "which") {
      const { v } = sp._which;
      const salah = opsi.filter((o, j) => j !== jawab && o !== TDD);
      const viol = o => pendek(violation(sp, sp._which.peta.get(o), nm), nm);
      langkah.push(`Uji tiap pilihan ke semua syarat.`);
      langkah.push(salah.slice(0, 2).map(o => `${o}: melanggar ${viol(o)}`).join("; ") + ".");
      langkah.push(salah.slice(2).map(o => `${o}: melanggar ${viol(o)}`).join("; ") + ".");
      langkah.push(`${kunci}: memenuhi semua syarat → <b>${kunci}</b>.`);
      if (!r.valid.some(s => s.join() === v.join())) throw new Error("which");
    } else if (q.t === "count") {
      const semua = combos(n, k);
      const bad = semua.filter(s => !r.valid.some(v => v.join() === s.join()));
      langkah.push(`Dari ${n} orang ada ${semua.length} cara memilih ${k} orang. Coret yang melanggar syarat.`);
      const kel = {};
      bad.forEach(s => { const c = pendek(violation(sp, s, nm), nm); (kel[c] = kel[c] || []).push(susun(s)); });
      const ks = Object.keys(kel);
      const bar = ks.map(c => `${c} mencoret ${kel[c].join(", ")}`);
      if (bar.length <= 2) langkah.push(...bar.map(b => "Syarat " + b + "."));
      else { langkah.push("Syarat " + bar.slice(0, 2).join("; syarat ") + "."); langkah.push("Syarat " + bar.slice(2).join("; syarat ") + "."); }
      langkah.push(`Sisa: ${r.valid.map(susun).join(", ")} → <b>${kunci}</b> susunan.`);
    }
    while (langkah.length > 5) { const a = langkah.splice(1, 2); langkah.splice(1, 0, a.join(" ")); }
    if (langkah.length < 3) {
      if (q.t === "cond") langkah.splice(0, 0, `Harus tepat ${ANGKA[k]} orang; uji syarat yang menyebut ${nm[q.x]}.`);
      else return null;
    }
    if (langkah.length < 3 || langkah.length > 5) return null;
    teksDipakai.add(teks);
    return { teks, opsi, jawab, langkah };
  }

  const hasil = SPEC.map((s, i) => {
    const pos = s[3] ? 4 : posPool[posIdx++];
    const v = makeOne(i, s, pos);
    if (v.jawab !== pos) throw new Error(`ana-11 #${i + 1}: posisi kunci meleset`);
    return v;
  });
  const INDUK = "Dari X, Y, Z, dan W dipilih tepat dua orang";
  if (hasil.some(v => v.teks.startsWith(INDUK))) throw new Error("ana-11: sama dengan induk");
  if (new Set(hasil.map(v => v.teks)).size !== 20) throw new Error("ana-11: teks kembar");
  if (hasil.length !== 20) throw new Error("ana-11: jumlah variasi bukan 20");
  return hasil;
};
