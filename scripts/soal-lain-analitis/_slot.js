// Mesin bersama untuk soal penempatan slot (duduk berjajar, tumpukan, jadwal hari).
// Alur per variasi: susunan kunci acak → pertanyaan → batasan (benar untuk kunci) ditambah satu per satu
// sampai pemecah brute force menyisakan 1 susunan → batasan berlebih dibuang → deduksi "manusiawi"
// (pasti dulu, lalu eliminasi, lalu coba-coba) harus menghasilkan susunan yang sama → teks & langkah dirender.
// Pemecah brute force (`solveAll`) memeriksa SEMUA permutasi langsung dari spesifikasi batasan.
"use strict";

const mulberry32 = seed => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = n => Array.from({ length: n }, (_, i) => i);
const capF = s => s[0].toUpperCase() + s.slice(1);
const daftar = xs => xs.length <= 2 ? xs.join(" dan ") : xs.slice(0, -1).join(", ") + ", dan " + xs[xs.length - 1];

// ---------- batasan ----------
// p[e] = slot entitas e (0 = kiri / bawah / hari pertama).
// fix(a,k) · not(a,k) · next(a,b): a tepat setelah b · notNext · adj · notAdj · before(a,b): a lebih awal dari b
function holds(c, p) {
  const A = p[c.a], B = c.b === undefined ? 0 : p[c.b];
  switch (c.t) {
    case "fix": return A === c.k;
    case "not": return A !== c.k;
    case "next": return A === B + 1;
    case "notNext": return A !== B + 1;
    case "adj": return Math.abs(A - B) === 1;
    case "notAdj": return Math.abs(A - B) !== 1;
    case "before": return A < B;
  }
  throw new Error("jenis batasan tak dikenal: " + c.t);
}
const entsOf = c => c.b === undefined ? [c.a] : [c.a, c.b];
const NEG = new Set(["not", "notNext", "notAdj"]);
const REL = new Set(["next", "adj", "before"]);

function permutations(n) {
  const out = [];
  const rec = (p, used) => {
    if (p.length === n) { out.push(p.slice()); return; }
    for (let s = 0; s < n; s++) if (!used[s]) { used[s] = true; p.push(s); rec(p, used); p.pop(); used[s] = false; }
  };
  rec([], []);
  return out;
}
const PERMS = {};
// Pemecah brute force: semua permutasi yang memenuhi semua batasan.
function solveAll(n, cons) {
  PERMS[n] = PERMS[n] || permutations(n);
  return PERMS[n].filter(p => cons.every(c => holds(c, p)));
}
const inverse = p => { const inv = []; p.forEach((s, e) => { inv[s] = e; }); return inv; };

// ---------- pertanyaan ----------
// whoAt(k) · whereIs(a) · prev(a): tepat sebelum/kiri/bawah a · next(a) · between(a,b)
// Mengembalikan indeks entitas (atau slot untuk whereIs), null bila tak terdefinisi.
function answerOf(q, p) {
  const inv = inverse(p);
  switch (q.t) {
    case "whoAt": return inv[q.k];
    case "whereIs": return p[q.a];
    case "prev": return p[q.a] > 0 ? inv[p[q.a] - 1] : null;
    case "next": return p[q.a] < p.length - 1 ? inv[p[q.a] + 1] : null;
    case "between": return Math.abs(p[q.a] - p[q.b]) === 2 ? inv[(p[q.a] + p[q.b]) / 2] : null;
  }
  throw new Error("jenis pertanyaan tak dikenal: " + q.t);
}

// ---------- deduksi ala manusia ----------
function makeDeducer(n, cons, T, E) {
  const unary = (e, s) => cons.every(c => c.b !== undefined || c.a !== e || holds(c, Object.assign([], { [e]: s })));
  const say = c => T.sent(c, E).replace(/\.$/, "");
  // Kenapa e tidak bisa di slot s (null = bisa).
  function why(A, e, s) {
    if (A.includes(s)) return { occupied: true };
    const B = A.slice(); B[e] = s;
    const free = range(n).filter(t => !B.includes(t));
    for (const c of cons) {
      const es = entsOf(c);
      if (!es.includes(e)) continue;
      const y = es.find(x => x !== e);
      if (y === undefined || B[y] >= 0) { if (!holds(c, B)) return { c }; continue; }
      let ok = false;
      for (const t of free) { B[y] = t; if (holds(c, B) && unary(y, t)) { ok = true; break; } }
      B[y] = -1;
      if (!ok) return { c, y };
    }
    return null;
  }
  const reasonTxt = (f) => f.y === undefined ? say(f.c) : `${E[f.y]} jadi tidak punya tempat yang memenuhi "${say(f.c)}"`;
  const state = A => {
    const un = range(n).filter(e => A[e] < 0);
    const free = range(n).filter(s => !A.includes(s));
    const cand = {}, fail = {};
    for (const e of un) { cand[e] = []; fail[e] = {}; for (const s of free) { const w = why(A, e, s); if (w) fail[e][s] = w; else cand[e].push(s); } }
    return { un, free, cand, fail };
  };
  // Langkah tunggal (tanpa coba-coba). Mengembalikan {e,s,txt} | {contra,txt} | null
  function single(A) {
    const { un, free, cand, fail } = state(A);
    if (!un.length) return null;
    const grouped = (e, slots) => {
      const g = new Map();
      for (const t of slots) { const k = reasonTxt(fail[e][t]); if (!g.has(k)) g.set(k, []); g.get(k).push(T.slotName(t)); }
      return [...g].map(([k, sl]) => `${daftar(sl)}: ${k}`).join("; ");
    };
    for (const e of un) if (!cand[e].length) return { contra: true, txt: `${E[e]} tidak punya tempat (${grouped(e, free)})` };
    for (const s of free) if (!un.some(e => cand[e].includes(s))) return { contra: true, txt: `${T.slotName(s)} tidak bisa diisi siapa pun (${un.map(e => `${E[e]}: ${reasonTxt(fail[e][s])}`).join("; ")})` };
    if (un.length === 1) { const e = un[0]; return { e, s: cand[e][0], txt: `Sisa ${T.slotName(cand[e][0])} → ${T.assign(e, cand[e][0], E)}.` }; }
    // paksa entitas: urutkan dari yang alasannya paling sederhana
    const forced = un.filter(e => cand[e].length === 1).map(e => {
      const fs = free.filter(s => s !== cand[e][0]).map(s => fail[e][s]);
      const same = fs.every(f => f.c === fs[0].c && f.y === undefined) && !NEG.has(fs[0].c.t);
      return { e, s: cand[e][0], fs, same };
    }).sort((x, y) => (y.same - x.same) || (x.fs.length - y.fs.length));
    if (forced.length) {
      const { e, s, fs, same } = forced[0];
      if (same) return { e, s, txt: `Dari syarat "${say(fs[0].c)}" → ${T.assign(e, s, E)}.` };
      const groups = new Map();
      for (const t of free.filter(t => t !== s)) { const k = reasonTxt(fail[e][t]); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(T.slotName(t)); }
      const parts = [...groups].map(([k, sl]) => `${daftar(sl)} (${k})`);
      return { e, s, txt: `${E[e]} tidak bisa di ${daftar(parts)} → ${T.assign(e, s, E)}.`, free };
    }
    for (const s of free) {
      const who = un.filter(e => cand[e].includes(s));
      if (who.length === 1) {
        const e = who[0];
        const parts = un.filter(x => x !== e).map(x => `${E[x]}: ${reasonTxt(fail[x][s])}`);
        return { e, s, txt: `${T.slotName(s)} hanya cocok untuk ${E[e]} (${parts.join("; ")}) → ${T.assign(e, s, E)}.`, free };
      }
    }
    return null;
  }
  function propagate(A0) {
    const A = A0.slice(), chain = [];
    for (;;) {
      const st = single(A);
      if (!st) return { A, chain, contra: false };
      if (st.contra) return { A, chain, contra: true, txt: st.txt };
      A[st.e] = st.s; chain.push(T.assign(st.e, st.s, E));
    }
  }
  // Deduksi penuh. Hasil: {A, mids, fixes, stuck}
  function run() {
    const A = new Array(n).fill(-1);
    const fixes = [];
    for (const c of cons) if (c.t === "fix") { A[c.a] = c.k; fixes.push(T.assign(c.a, c.k, E)); }
    const mids = [];
    let lastSisa = "", splits = 0;
    for (;;) {
      const st = single(A);
      if (st && st.contra) return { A, mids, fixes, contra: true };
      if (st) {
        const free = range(n).filter(s => !A.includes(s));
        const un = range(n).filter(e => A[e] < 0);
        const key = free.join(",");
        if (st.free && free.length >= 2 && free.length <= 3 && key !== lastSisa) {
          mids.push(`Sisa ${daftar(free.map(T.slotName))} untuk ${daftar(un.map(e => E[e]))}.`);
          lastSisa = key;
        }
        A[st.e] = st.s; mids.push(capF(st.txt));
        continue;
      }
      if (!A.includes(-1)) return { A, mids, fixes, stuck: false };
      // coba-coba pada entitas dengan kandidat paling sedikit
      const { un, cand } = state(A);
      const order = un.filter(e => cand[e].length >= 2).sort((x, y) => cand[x].length - cand[y].length);
      let done = false;
      for (const e of order) {
        const tries = cand[e].map(s => { const B = A.slice(); B[e] = s; return { s, r: propagate(B) }; });
        const bad = tries.filter(t => t.r.contra), good = tries.filter(t => !t.r.contra);
        if (bad.length && good.length === 1 && splits < 2) {
          const txt = bad.map(t => `Jika ${T.assign(e, t.s, E)}` + (t.r.chain.length ? `, maka ${t.r.chain.join(", ")}, lalu ` : `, maka `) + `${t.r.txt} ✗.`).join(" ");
          mids.push(`${txt} Jadi ${T.assign(e, good[0].s, E)}.`);
          A[e] = good[0].s; splits++; done = true; break;
        }
      }
      if (!done) return { A, mids, fixes, stuck: true };
    }
  }
  return { run };
}

// ---------- pembuat variasi ----------
const TDD = "Tidak dapat ditentukan";

function buildPool(r, n, key, q, cfg) {
  const pool = [];
  const E = range(n);
  const ans = q.ansEnt;
  const banPair = (a, b) => (q.t === "prev" || q.t === "next") && ((a === q.a && b === ans) || (a === ans && b === q.a));
  const fixes = shuffle(r, E.filter(e => !(q.t === "whoAt" && key[e] === q.k) && !(q.t === "whereIs" && e === q.a)));
  for (const e of fixes.slice(0, cfg.maxFix + 1)) if (!cfg.fixSlots || cfg.fixSlots.includes(key[e])) pool.push({ t: "fix", a: e, k: key[e] });
  const nots = [];
  for (const e of E) for (let k = 0; k < n; k++) if (k !== key[e] && (!cfg.notSlots || cfg.notSlots.includes(k))) nots.push({ t: "not", a: e, k });
  pool.push(...shuffle(r, nots).slice(0, 5));
  const rel = [], neg = [];
  for (const a of E) for (const b of E) if (a !== b) {
    if (key[a] === key[b] + 1 && !banPair(a, b)) rel.push({ t: "next", a, b });
    else if (key[a] !== key[b] + 1) neg.push({ t: "notNext", a, b });
    if (a < b) {
      if (Math.abs(key[a] - key[b]) === 1) { if (!banPair(a, b)) rel.push({ t: "adj", a, b }); }
      else neg.push({ t: "notAdj", a, b });
    }
    if (key[a] < key[b] && key[b] - key[a] >= 2) rel.push({ t: "before", a, b });
  }
  pool.push(...shuffle(r, rel).slice(0, 6), ...shuffle(r, neg).slice(0, 5));
  return shuffle(r, pool).map(c => ({ ...c, f: r() < 0.5 ? 0 : 1 }));
}

function criteria(cons, cfg) {
  const nFix = cons.filter(c => c.t === "fix").length;
  const types = new Set(cons.map(c => c.t));
  return cons.length >= cfg.minC && cons.length <= cfg.maxC && nFix <= cfg.maxFix && nFix >= (cfg.minFix || 0) &&
    cons.some(c => NEG.has(c.t)) && cons.some(c => REL.has(c.t)) && types.size >= 3;
}

function makeQuestion(r, kind, key, L, n, tdd) {
  const inv = inverse(key);
  if (kind === "whereIs") return { t: "whereIs", a: inv[L], ansSlot: L };
  if (kind === "whoAt") { const k = r() < 0.5 ? L % n : Math.floor(r() * n); return { t: "whoAt", k, ansEnt: inv[k] }; }
  if (kind === "prev" || kind === "next") {
    const ok = range(n).filter(e => kind === "prev" ? key[e] > 0 : key[e] < n - 1);
    const a = pick(r, ok);
    return { t: kind, a, ansEnt: inv[key[a] + (kind === "prev" ? -1 : 1)] };
  }
  if (kind === "between") {
    const m = 1 + Math.floor(r() * (n - 2));
    const [a, b] = r() < 0.5 ? [inv[m - 1], inv[m + 1]] : [inv[m + 1], inv[m - 1]];
    return { t: "between", a, b, ansEnt: inv[m] };
  }
  throw new Error(kind);
}

// cfg: { id, seed, n, kinds, minC, maxC, maxFix, notSlots?, fixSlots?, tddCount, makeTheme(r,i) → {T,E}, indukTeks[] }
function buildVariants(cfg) {
  const r = mulberry32(cfg.seed);
  const n = cfg.n, COUNT = 20;
  const tddCount = cfg.tddCount || 0;
  const nLet = cfg.tdd ? 4 : 5;
  // huruf kunci: merata
  let letters = [];
  for (let i = 0; letters.length < COUNT - tddCount; i++) letters.push(i % nLet);
  letters = shuffle(r, letters);
  const tddAt = new Set(shuffle(r, range(COUNT)).slice(0, tddCount));
  const out = [], texts = new Set(cfg.indukTeks);
  let li = 0;
  for (let i = 0; i < COUNT; i++) {
    const isTdd = tddAt.has(i);
    const L = isTdd ? null : letters[li++];
    let v = null;
    for (let trial = 0; trial < 4000 && !v; trial++) {
      const { T, E } = cfg.makeTheme(r, i);
      const kind = cfg.kinds[(i + Math.floor(trial / 200)) % cfg.kinds.length];
      const key = shuffle(r, range(n));
      const q = makeQuestion(r, kind, key, isTdd ? Math.floor(r() * nLet) : L, n, cfg.tdd);
      const pool = buildPool(r, n, key, q, cfg);
      let cons = [];
      let uniq = false;
      for (const c of pool) { cons.push(c); if (solveAll(n, cons).length === 1) { uniq = true; break; } }
      if (!uniq) continue;
      for (const c of shuffle(r, cons)) { const rest = cons.filter(x => x !== c); if (solveAll(n, rest).length === 1) cons = rest; }
      if (isTdd) {
        // buang satu batasan → 2–3 susunan dengan jawaban berbeda
        const opts = shuffle(r, cons).map(c => cons.filter(x => x !== c)).filter(cs => {
          const sols = solveAll(n, cs);
          return sols.length >= 2 && sols.length <= 3 && new Set(sols.map(p => answerOf(q, p))).size >= 2;
        });
        if (!opts.length) continue;
        cons = opts[0];
      }
      if (!criteria(cons, cfg)) continue;
      cons = shuffle(r, cons);
      if (cfg.fixFirst) cons.sort((x, y) => (y.t === "fix") - (x.t === "fix"));
      const ded = makeDeducer(n, cons, T, E).run();
      if (ded.contra) continue;
      if (!isTdd && (ded.stuck || ded.A.join() !== key.join())) continue;
      if (isTdd && !ded.stuck) continue;
      const cand = render(r, cfg, T, E, cons, q, key, L, isTdd, ded);
      if (!cand || texts.has(cand.teks)) continue;
      if (cand.langkah.some(s => s.length > 330)) continue;
      check(cfg, cand, n);
      texts.add(cand.teks);
      v = cand;
    }
    if (!v) throw new Error(`${cfg.id}: gagal membuat variasi ke-${i + 1}`);
    out.push(v);
  }
  return out;
}

function render(r, cfg, T, E, cons, q, key, L, isTdd, ded) {
  const n = cfg.n;
  // teks: gabungkan "tidak pada hari X maupun Y" bila tema mendukung
  const lines = [];
  const used = new Set();
  for (const c of cons) {
    if (used.has(c)) continue;
    if (c.t === "not" && T.notGroup) {
      const grp = cons.filter(x => x.t === "not" && x.a === c.a);
      if (grp.length >= 2) { grp.forEach(x => used.add(x)); lines.push(T.notGroup(c.a, grp.map(x => x.k).sort((a, b) => a - b), E)); continue; }
    }
    used.add(c); lines.push(T.sent(c, E));
  }
  const teks = `${T.intro(E)} ${lines.join(" ")}<br>${T.q(q, E)}`;
  // opsi
  let opsi, jawab;
  if (q.t === "whereIs") {
    opsi = range(n).map(T.slotOpt);
    if (cfg.tdd) opsi.push(TDD);
    jawab = isTdd ? n : q.ansSlot;
  } else {
    const ans = q.ansEnt;
    if (isTdd) { opsi = shuffle(r, range(n)).map(e => E[e]); opsi.push(TDD); jawab = n; }
    else {
      const others = shuffle(r, range(n).filter(e => e !== ans)).map(e => E[e]);
      others.splice(L, 0, E[ans]);
      opsi = others.slice(0, 5);
      if (cfg.tdd) opsi.push(TDD);
      jawab = L;
    }
  }
  // langkah
  const head = T.setup + (ded.fixes.length ? ` Pasti: ${ded.fixes.join(", ")}.` : "");
  let mids = ded.mids.slice();
  let tail;
  if (isTdd) {
    const sols = solveAll(n, cons);
    const answers = [...new Set(sols.map(p => answerOf(q, p)))].map(x => q.t === "whereIs" ? T.slotOpt(x) : E[x]);
    mids.push(`Masih ada ${sols.length} susunan yang memenuhi semua syarat: ${sols.map(p => T.orderShort(inverse(p), E)).join(" atau ")}.`);
    const atau = daftar(answers).replace(", dan ", ", atau ").replace(" dan ", " atau ");
    tail = T.tdd ? T.tdd(q, E, atau) : `${T.qShort(q, E)} bisa ${atau}, jadi jawabannya <b>${TDD}</b>.`;
  } else {
    const a = answerOf(q, key);
    const ansTxt = q.t === "whereIs" ? T.slotOpt(a) : E[a];
    tail = T.final ? `${T.order(inverse(key), E)} ${T.final(q, E, ansTxt)}` : `${T.order(inverse(key), E)} ${T.qShort(q, E)}: <b>${ansTxt}</b>.`;
  }
  const maxMid = 3;
  if (mids.length > maxMid) {
    const g = [], per = Math.ceil(mids.length / maxMid);
    for (let i = 0; i < mids.length; i += per) g.push(mids.slice(i, i + per).join(" "));
    mids = g;
  }
  const langkah = [head, ...mids, tail];
  return { teks, opsi, jawab, langkah, _spec: { cons, q, isTdd }, _label: { slot: T.slotOpt, ent: e => E[e] } };
}

// Cek independen dari cara pembuatan: brute force semua permutasi dari spesifikasi.
function check(cfg, v, n) {
  const fail = m => { throw new Error(`${cfg.id}: ${m}\n${v.teks}`); };
  const { cons, q, isTdd } = v._spec;
  if (v.opsi.length !== 5) fail("opsi bukan 5");
  if (new Set(v.opsi).size !== 5) fail("opsi duplikat");
  if (!(v.jawab >= 0 && v.jawab <= 4)) fail("jawab di luar 0..4");
  if (v.langkah.length < 3 || v.langkah.length > 5) fail("jumlah langkah " + v.langkah.length);
  if (!/<b>[^<]+<\/b>/.test(v.langkah[v.langkah.length - 1])) fail("langkah terakhir tanpa <b>");
  const tddIdx = v.opsi.indexOf(TDD);
  if (tddIdx !== -1 && tddIdx !== 4) fail("opsi TDD bukan di E");
  const sols = solveAll(n, cons);
  if (!sols.length) fail("tidak ada susunan valid");
  // label jawaban dihitung dari permutasi, lalu dicocokkan dengan teks opsi
  const ansSet = new Set(sols.map(p => { const a = answerOf(q, p); if (a === null) fail("pertanyaan tak terdefinisi"); return a; }));
  const labels = [...ansSet].map(a => q.t === "whereIs" ? v._label.slot(a) : v._label.ent(a));
  if (isTdd) {
    if (labels.length < 2) fail("TDD tetapi jawaban tunggal");
    if (v.opsi[v.jawab] !== TDD) fail("kunci TDD salah");
  } else {
    if (labels.length !== 1) fail("jawaban tidak tunggal");
    if (v.opsi[v.jawab] !== labels[0]) fail("kunci tidak cocok dengan pemecah");
    v.opsi.forEach((o, i) => { if (i !== v.jawab && labels.includes(o)) fail("pengecoh benar"); });
  }
}

// Tema jadwal hari (dipakai ana-3 & ana-8).
// o: { days, S(name) subjek kapital, ref(name) sebutan di tengah kalimat, P kata kerja, noun, intro(E) }
function dayTheme(o) {
  const { days, S, ref, P } = o;
  const n = days.length;
  const hariList = ks => ks.length === 2 ? `hari ${days[ks[0]]} maupun ${days[ks[1]]}` : `hari ${ks.slice(0, -1).map(k => days[k]).join(", ")}, maupun ${days[ks[ks.length - 1]]}`;
  return {
    intro: o.intro,
    sent(c, E) {
      const A = S(E[c.a]), B = c.b === undefined ? "" : ref(E[c.b]), Bs = c.b === undefined ? "" : S(E[c.b]), Ar = ref(E[c.a]);
      switch (c.t) {
        case "fix": return `${A} ${P} hari ${days[c.k]}.`;
        case "not": return `${A} tidak ${P} hari ${days[c.k]}.`;
        case "next": return c.f ? `${Bs} ${P} tepat sehari sebelum ${Ar}.` : `${A} ${P} tepat sehari setelah ${B}.`;
        case "notNext": return c.f ? `${Bs} tidak ${P} tepat sehari sebelum ${Ar}.` : `${A} tidak ${P} tepat sehari setelah ${B}.`;
        case "adj": return `${A} dan ${B} ${P} pada dua hari yang berurutan.`;
        case "notAdj": return `${A} dan ${B} tidak ${P} pada dua hari yang berurutan.`;
        case "before": return c.f ? `${Bs} ${P} lebih akhir daripada ${Ar}.` : `${A} ${P} lebih awal daripada ${B}.`;
      }
    },
    notGroup: (a, ks, E) => `${S(E[a])} tidak ${P} ${hariList(ks)}.`,
    q(q, E) {
      if (q.t === "whereIs") return o.whereQ ? o.whereQ(E[q.a]) : `${S(E[q.a])} ${P} pada hari ...`;
      if (q.t === "whoAt") return o.whoQ(days[q.k]);
      if (q.t === "prev") return o.relQ(`tepat sehari sebelum ${ref(E[q.a])}`);
      if (q.t === "next") return o.relQ(`tepat sehari setelah ${ref(E[q.a])}`);
    },
    qShort(q, E) {
      if (q.t === "whoAt") return `Yang ${P} hari ${days[q.k]}`;
      if (q.t === "prev") return `Tepat sehari sebelum ${ref(E[q.a])}`;
      if (q.t === "next") return `Tepat sehari setelah ${ref(E[q.a])}`;
    },
    final(q, E, ans) {
      if (q.t === "whereIs") return `Jadi, ${ref(E[q.a])} ${P} hari <b>${ans}</b>.`;
      return `${this.qShort(q, E)}: <b>${ans}</b>.`;
    },
    tdd(q, E, atau) {
      if (q.t === "whereIs") return `${S(E[q.a])} bisa ${P} hari ${atau}, jadi jawabannya <b>${TDD}</b>.`;
      return `Yang ${P} hari ${days[q.k]} bisa ${atau}, jadi jawabannya <b>${TDD}</b>.`;
    },
    setup: `Buat tabel: ${days.join(" | ")}.`,
    slotName: k => days[k],
    slotOpt: k => days[k],
    assign: (e, k, E) => `${E[e]} = ${days[k]}`,
    order: (inv, E) => `Jadwal: ${inv.map((e, k) => `${days[k]} ${E[e]}`).join(", ")}.`,
    orderShort: (inv, E) => `(${inv.map((e, k) => `${days[k]} ${E[e]}`).join(", ")})`,
    n,
  };
}

// Pasang label untuk cek, lalu bersihkan field internal.
function finalize(cfg) {
  const vs = buildVariants(cfg);
  return vs.map(({ teks, opsi, jawab, langkah }) => ({ teks, opsi, jawab, langkah }));
}

module.exports = { mulberry32, pick, shuffle, range, daftar, solveAll, holds, answerOf, buildVariants: finalize, dayTheme, capF, TDD };
