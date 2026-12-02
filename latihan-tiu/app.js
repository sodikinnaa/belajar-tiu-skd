{
// ---------- gambar figural dari kode [[...]] di JSON ----------
const SV = inner => `<svg viewBox="0 0 60 60" width="64" height="64" class="fg" aria-hidden="true">${inner}</svg>`;
const FIG = {
  arrow: d => SV(`<g transform="rotate(${+d} 30 30)"><path d="M30 7 L45 26 H35 V53 H25 V26 H15 Z" fill="currentColor"/></g>`),
  poly: (n, f) => { n = +n; const p = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; p.push((30 + 22 * Math.cos(a)).toFixed(1) + "," + (30 + 22 * Math.sin(a)).toFixed(1)); }
    return SV(`<polygon points="${p.join(" ")}" fill="${f ? "currentColor" : "none"}" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`); },
  dots: n => { let c = ""; for (let i = 0; i < +n; i++) c += `<circle cx="${14 + (i % 3) * 16}" cy="${14 + Math.floor(i / 3) * 16}" r="5.5" fill="currentColor"/>`; return SV(c); },
  corner: (pos, f) => { const c = [[19, 19], [41, 19], [41, 41], [19, 41]][+pos] || [30, 30];
    return SV(`<rect x="8" y="8" width="44" height="44" rx="3" fill="${f ? "currentColor" : "none"}" stroke="currentColor" stroke-width="3"/><circle cx="${c[0]}" cy="${c[1]}" r="6" style="fill:${f ? "var(--card)" : "currentColor"}"/>`); },
  kotak: () => SV(`<rect x="8" y="8" width="44" height="44" rx="3" fill="none" stroke="currentColor" stroke-width="3"/>`)
};
const one = code => { const [n, a, b] = code.trim().split(/\s+/); return FIG[n] ? FIG[n](a, b === "penuh") : `<span class="bad-t">[gambar? ${code}]</span>`; };
const fig = t => String(t).replace(/\[\[(\w+)([^\]]*)\]\]/g, (m, n, rest) => {
  const items = rest.split("|").map(x => x.trim()).filter(Boolean);
  if (n === "seq") return `<div class="seq">${items.map(one).join("")}<span class="qm">?</span></div>`;
  if (n === "pair") { const [a, b, c] = items.map(one); return `<div class="seq">${a}<span class="op">→</span>${b}<span class="op">::</span>${c}<span class="op">→</span><span class="qm">?</span></div>`; }
  return one(n + rest);
});

const app = document.getElementById("app");
fetch("data/bank-soal.json", { cache: "no-store" }).then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then(start).catch(err => {
  app.innerHTML = `<div class="card"><h2>Bank soal tidak bisa dimuat</h2><p>Buka aplikasi lewat server lokal (misalnya <code>http://localhost:&lt;port&gt;/latihan-tiu/index.html</code>), bukan dengan klik dua kali, karena browser memblokir pembacaan file JSON dari <code>file://</code>.</p><p class="muted">Detail: ${String(err.message || err).replace(/</g, "&lt;")}</p></div>`;
});

function start(D) {
D.soal.forEach(s => { s.teks = fig(s.teks); s.opsi = s.opsi.map(fig); [s.contoh, ...(s.variasi || [])].forEach(c => { if (c) { c.teks = fig(c.teks); c.opsi = c.opsi.map(fig); } }); });
const KEY = "arena-tiu-v1";
const POIN = { mudah: 10, sedang: 20, sulit: 30 };
const LEVEL = [[0, "Pemula"], [100, "Perunggu"], [250, "Perak"], [450, "Emas"], [650, "Platinum"]];
const HURUF = "ABCDE";
const byId = Object.fromEntries(D.soal.map(s => [s.id, s]));
const topikById = Object.fromEntries(D.topik.map(t => [t.id, t]));

// ---------- state ----------
const fresh = () => ({ solved: {}, attempts: {}, unlocked: {}, subs: [], days: [], tryouts: [], active: null, variasi: {}, unlimited: {} });
let st;
try { st = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { st = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

const today = () => new Date().toLocaleDateString("sv-SE");
const totalPoin = () => Object.values(st.solved).reduce((a, s) => a + s.pts, 0);
const levelOf = p => LEVEL.filter(l => p >= l[0]).pop()[1];
const nextLevel = p => LEVEL.find(l => l[0] > p);
const streak = () => {
  const set = new Set(st.days); let n = 0; const d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1);
  while (set.has(d.toLocaleDateString("sv-SE"))) { n++; d.setDate(d.getDate() - 1); }
  return n;
};
const soalTopik = id => D.soal.filter(s => s.topik === id);
const solvedIn = id => soalTopik(id).filter(s => st.solved[s.id]).length;
const stars = (a, b) => { const n = b ? Math.floor(a / b * 5) : 0; return "★".repeat(n) + "☆".repeat(5 - n); };
const lvl = l => `<span class="lvl ${l}">${l[0].toUpperCase() + l.slice(1)}</span>`;
const fmtTgl = t => new Date(t).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const isFig = s => s.topik.startsWith("fig");

// ---------- referensi video & soal serupa ----------
// Kata kunci video diambil dari JSON: soal.cari (khusus) atau topik.cari (umum).
const enc = encodeURIComponent;
// Pembahasan terstruktur: ringkasan, konsep, langkah, jebakan, tips (semua dari JSON).
function bahas(s) {
  let h = `<div class="bahas">${s.konsep ? "<b>Ringkasan:</b> " : ""}${s.ringkasan || ""}</div>`;
  if (s.konsep) h += `<div class="det"><h4>Konsep</h4><p>${s.konsep}</p>`;
  if (s.langkah && s.langkah.length) h += `<h4>Langkah penyelesaian</h4><ol>${s.langkah.map(x => `<li>${x}</li>`).join("")}</ol>`;
  // Opsional: ingat[] (cara mengingat, ramah pemula) dan cepat[] (trik lebih cepat).
  if (s.ingat && s.ingat.length) h += `<h4>🧠 Cara gampang mengingat</h4><ul class="trik ingat">${s.ingat.map(x => `<li>${x}</li>`).join("")}</ul>`;
  if (s.cepat && s.cepat.length) h += `<h4>⚡ Trik lebih cepat</h4><ul class="trik">${s.cepat.map(x => `<li>${x}</li>`).join("")}</ul>`;
  if (s.tabel && s.tabel.length) h += tabel(s);
  if (s.jebakan) h += `<h4>Jebakan di opsi</h4><p>${s.jebakan}</p>`;
  if (s.tips) h += `<h4>Cek &amp; tips</h4><p>${s.tips}</p>`;
  if (s.konsep) h += `</div>`;
  return h;
}
// Opsional: tabel[{ judul, kolom[], baris[][], catatan[] }]: tabel hafalan lengkap di pembahasan.
function tabel(s) {
  return s.tabel.map(t => `<h4>📋 ${t.judul}</h4><div class="scroll"><table class="tbl hafal"><tr>${t.kolom.map(k => `<th>${k}</th>`).join("")}</tr>${t.baris.map(b => `<tr>${b.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table></div>${(t.catatan || []).length ? `<ul class="tcat">${t.catatan.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}`).join("");
}
function video(s) {
  const k = s.cari || topikById[s.topik].cari || "TIU CPNS";
  const own = (s.video || []).map(v => `<a href="${v.url}" target="_blank" rel="noopener">▶ ${v.judul}</a>`).join("");
  return `<div class="sub"><h3>Video trik</h3><p class="muted" style="margin:0">Cari penjelasan dalam bentuk video untuk: <b>"${k}"</b></p>
    <div class="vrow">${own}<a href="https://www.tiktok.com/search?q=${enc(k)}" target="_blank" rel="noopener">TikTok</a>
    <a href="https://www.youtube.com/results?search_query=${enc(k)}" target="_blank" rel="noopener">YouTube</a>
    <a href="https://www.youtube.com/results?search_query=${enc(k + " shorts")}" target="_blank" rel="noopener">YouTube Shorts</a>
    <a href="https://www.instagram.com/explore/tags/${enc("tiucpns")}/" target="_blank" rel="noopener">Instagram #tiucpns</a></div></div>`;
}
// Contoh soal serupa: utamakan soal topik sama yang sudah dikerjakan, lalu yang levelnya sama.
// Field opsional skd = { frekuensi: sering|cukup|jarang|dasar, ringkas, istilah[{kata, arti, contoh}], hafalan[{judul, isi[]}], bentuk[], tips[] }: tab "Info SKD".
const FREQ = { sering: "Sering muncul", cukup: "Cukup sering", jarang: "Jarang muncul", dasar: "Fondasi soal hitung" };
const freq = f => `<span class="freq ${f}">${FREQ[f]}</span>`;
function infoSkd(s) {
  const k = s.skd;
  return `<p>Peluang muncul di SKD: ${freq(k.frekuensi)}</p>
    <div class="skd"><p>${k.ringkas}</p></div>
    ${k.istilah && k.istilah.length ? `<div class="det"><h4>Istilah yang perlu dipahami</h4><div class="ist">${k.istilah.map(x =>
      `<div class="ist-i"><b>${x.kata}</b><p>${x.arti}</p>${x.contoh ? `<p class="ist-c">Contoh: ${x.contoh}</p>` : ""}</div>`).join("")}</div></div>` : ""}
    ${(k.hafalan || []).map(h => `<div class="det"><h4>${h.judul}</h4><div class="hfl">${h.isi.map(x => `<span>${x}</span>`).join("")}</div></div>`).join("")}
    ${k.bentuk && k.bentuk.length ? `<div class="det"><h4>Bentuk yang sering keluar</h4><ul>${k.bentuk.map(x => `<li>${x}</li>`).join("")}</ul></div>` : ""}
    ${k.tips && k.tips.length ? `<div class="det"><h4>Tips cepat</h4><ul>${k.tips.map(x => `<li>${x}</li>`).join("")}</ul></div>` : ""}
    <p class="skd-note">Perkiraan dari pola soal latihan dan pengalaman peserta, bukan data resmi BKN.</p>`;
}
function serupa(s) {
  const pool = D.soal.filter(x => x.topik === s.topik && x.id !== s.id)
    .map((x, i) => ({ x, sk: (st.solved[x.id] || st.unlocked[x.id] ? 0 : 2) + (x.level === s.level ? 0 : 1), i }))
    .sort((a, b) => a.sk - b.sk || a.i - b.i).map(o => o.x);
  const lain = pool.length ? `<p class="muted" style="margin:14px 0 0">Latihan lain di topik ini:</p><div class="mini">${pool.slice(0, 6).map(x =>
      `<a href="#/soal/${x.id}">${st.solved[x.id] ? "✓ " : ""}${x.judul}</a>`).join("")}</div>` : "";
  // Contoh khusus dengan pola yang sama persis (dari JSON), ditampilkan lengkap dengan pembahasannya.
  const c = s.contoh;
  if (c) return `<div class="sub ex"><h3>Contoh soal serupa</h3><p class="muted" style="margin:0 0 12px">Polanya sama dengan soal ini. Coba jawab dulu sebelum membaca pembahasannya.</p>
    <div class="card exc"><div class="qtext">${c.teks}</div>
      <div class="opts ${isFig(s) ? "fig" : ""}">${c.opsi.map((o, k) => `<div class="opt ${k === c.jawab ? "right" : ""}"><span class="k">${HURUF[k]}</span><span>${o}</span></div>`).join("")}</div>
      <p style="margin:0"><b>Jawaban: ${HURUF[c.jawab]}</b></p>
      <div class="det"><h4>Pembahasan</h4><ol>${c.langkah.map(x => `<li>${x}</li>`).join("")}</ol></div></div>${lain}</div>`;
  if (!pool.length) return "";
  const e = pool[0], open = st.solved[e.id] || st.unlocked[e.id];
  return `<div class="sub ex"><h3>Contoh soal serupa</h3>
    <details data-unlock="${open ? "" : e.id}"><summary>${e.judul} ${lvl(e.level)} ${open ? "" : `<span class="muted">· membuka contoh ini membuat poin soal tersebut hangus</span>`}</summary>
      <div class="qtext" style="margin-top:10px">${e.teks}</div>
      <div class="opts ${isFig(e) ? "fig" : ""}">${e.opsi.map((o, k) => `<div class="opt ${k === e.jawab ? "right" : ""}"><span class="k">${HURUF[k]}</span><span>${o}</span></div>`).join("")}</div>
      <p><b>Jawaban: ${HURUF[e.jawab]}</b></p>${bahas(e)}</details>
    ${pool.length > 1 ? `<p class="muted" style="margin:14px 0 0">Latihan lain di topik ini:</p><div class="mini">${pool.slice(1, 6).map(x =>
      `<a href="#/soal/${x.id}">${st.solved[x.id] ? "✓ " : ""}${x.judul}</a>`).join("")}</div>` : ""}</div>`;
}

function header() {
  document.getElementById("toppts").textContent = totalPoin() + " poin";
  const r = location.hash.replace(/^#\/?/, "").split("/")[0];
  document.querySelectorAll("#nav a[data-r]").forEach(a => a.classList.toggle("on", a.dataset.r === r));
}

// ---------- beranda ----------
function beranda() {
  const p = totalPoin(), nx = nextLevel(p), done = Object.keys(st.solved).length;
  const last = st.tryouts[st.tryouts.length - 1];
  app.innerHTML = `
  <div class="hero">
    <div>
      <h1>Latihan TIU per topik</h1>
      <p class="muted">Kerjakan soal, kumpulkan poin, buka pembahasan. Benar di percobaan pertama dapat poin penuh, setelah salah dapat setengah. Membuka pembahasan sebelum benar membuat poin soal itu hangus.</p>
      <div class="stats">
        <div class="card stat"><b>${p}</b><span>poin · ${levelOf(p)}${nx ? ` (${nx[0] - p} lagi ke ${nx[1]})` : ""}</span></div>
        <div class="card stat"><b>${done}/${D.soal.length}</b><span>soal terselesaikan</span></div>
        <div class="card stat"><b>${streak()} hari</b><span>streak latihan</span></div>
      </div>
    </div>
    <div class="card sim">
      <div><h2>Simulasi TIU</h2><p>${Math.min(35, D.soal.length)} soal acak, 1 menit per soal, dinilai seperti SKD: benar 5, salah 0. Target 80.</p></div>
      <p>${last ? `Terakhir: <b>${last.skor}</b> poin (${last.benar}/${last.total} benar)` : "Belum pernah simulasi."}</p>
      <div><a class="btn light" href="#/simulasi">${st.active ? "Lanjutkan simulasi" : "Mulai simulasi"}</a></div>
    </div>
  </div>
  ${D.kelompok.map(k => `
    <section class="grp"><h2>${k.nama}</h2><p class="muted">${k.desc}</p>
    <div class="topics">${D.topik.filter(t => t.kelompok === k.id).map(t => {
      const n = soalTopik(t.id).length, s = solvedIn(t.id);
      return `<a class="card tp" href="#/topik/${t.id}">
        <div class="row"><h3>${t.nama}</h3><span class="stars" title="${s} dari ${n}">${stars(s, n)}</span></div>
        <span class="muted">${t.desc}</span>
        <div class="bar"><i style="width:${n ? s / n * 100 : 0}%"></i></div>
        <div class="row"><span class="muted">${s}/${n} selesai</span><b style="color:var(--blue)">${s === n && n ? "Ulangi" : "Kerjakan"} →</b></div>
      </a>`; }).join("")}</div></section>`).join("")}`;
}

// ---------- daftar soal per topik ----------
let filt = { status: "semua", level: "semua" };
function topik(id) {
  const t = topikById[id]; if (!t) return notFound();
  const all = soalTopik(id);
  const list = all.filter(s => (filt.level === "semua" || s.level === filt.level) &&
    (filt.status === "semua" || (filt.status === "selesai") === !!st.solved[s.id]));
  const chip = (g, v, l) => `<button class="chip ${filt[g] === v ? "on" : ""}" data-g="${g}" data-v="${v}">${l}</button>`;
  app.innerHTML = `
    <div class="crumb"><a href="#/">Beranda</a> / ${t.nama}</div>
    <h1>${t.nama}</h1><p class="muted">${t.desc} · ${solvedIn(id)}/${all.length} selesai · <span class="stars">${stars(solvedIn(id), all.length)}</span></p>
    <div class="filters">${chip("status", "semua", "Semua")}${chip("status", "belum", "Belum")}${chip("status", "selesai", "Selesai")}
      <span style="width:12px"></span>${chip("level", "semua", "Semua level")}${chip("level", "mudah", "Mudah")}${chip("level", "sedang", "Sedang")}${chip("level", "sulit", "Sulit")}</div>
    <div class="list">${list.length ? list.map(s => {
      const sv = st.solved[s.id], at = st.attempts[s.id] || 0;
      return `<div class="card ch"><div><h3>${s.judul}</h3><div class="meta">${lvl(s.level)}<span>Maks. ${POIN[s.level]} poin</span>
        ${sv ? `<span class="done-tag">✓ Selesai (+${sv.pts})</span>` : at ? `<span>${at}× salah</span>` : ""}</div></div>
        <a class="btn ${sv ? "ghost" : ""}" href="#/soal/${s.id}">${sv ? "Lihat lagi" : "Kerjakan"}</a></div>`; }).join("")
      : `<div class="card muted">Tidak ada soal untuk filter ini.</div>`}</div>`;
  app.querySelectorAll(".chip").forEach(b => b.onclick = () => { filt[b.dataset.g] = b.dataset.v; topik(id); });
}

// ---------- halaman soal ----------
let tab = "soal", pilih = null, hasil = null, confirmUnlock = false, varPick = {}, varReset = false, varIdx = 0;
// Tab "Soal lain" & "Kuis tabel": satu soal per layar, pindah dengan tombol atau nomor soal.
// Opsional kuisTabel[] (bentuk sama dengan variasi): kuis pilihan ganda hafalan tabel, hasil disimpan di st.variasi["<id>:tabel"].
const kuisOf = (s, t) => t === "kuis" && s.kuisTabel ? { V: s.kuisTabel, key: s.id + ":tabel" } : t === "lain" && s.variasi ? { V: s.variasi, key: s.id } : null;
function soalLain(s, V, key) {
  const R = st.variasi[key] || {}, done = Object.keys(R).length, ok = Object.values(R).filter(r => r.ok).length;
  const n = Math.min(varIdx, V.length - 1), v = V[n], r = R[n], last = n === V.length - 1;
  return `<div class="vsum"><span><b class="ok-t">${ok} benar</b> dari ${done} dijawab · ${V.length - done} tersisa</span>
      ${done ? `<button class="btn ${varReset ? "warn" : "ghost"}" id="vreset">${varReset ? "Yakin? Klik lagi" : "Ulangi semua"}</button>` : ""}</div>
    <div class="vnav">${V.map((_, k) => `<button data-vi="${k}" class="${R[k] ? (R[k].ok ? "ok" : "no") : ""} ${k === n ? "cur" : ""}" aria-label="Soal ${k + 1}">${k + 1}</button>`).join("")}</div>
    <div class="vq"><div class="vh">${r ? (r.ok ? `<b class="ok-t">✓ Benar</b>` : `<b class="bad-t">✗ Salah</b>`) : ""}
      <span class="vbtn">${r ? "" : `<button class="btn" data-cek="${n}" ${varPick[n] === undefined ? "disabled" : ""}>Cek jawaban</button>`}<button class="btn ghost" id="vprev" ${n === 0 ? "disabled" : ""} aria-label="Soal sebelumnya">← Sebelumnya</button>
      <button class="btn ${r ? "" : "ghost"}" id="vnext" ${last ? "disabled" : ""} aria-label="Soal berikutnya">Berikutnya →</button></span></div>
      <div class="qtext">${v.teks}</div>
      <div class="opts ${isFig(s) ? "fig" : ""}">${v.opsi.map((o, k) => r
        ? `<div class="opt ${k === v.jawab ? "right" : k === r.pilih ? "wrong" : ""}"><span class="k">${HURUF[k]}</span><span>${o}</span></div>`
        : `<label class="opt ${varPick[n] === k ? "sel" : ""}"><input type="radio" name="v${n}" data-v="${n}" value="${k}" ${varPick[n] === k ? "checked" : ""}><span class="k">${HURUF[k]}</span><span>${o}</span></label>`).join("")}</div>
      ${r ? `<p style="margin:0"><b>Jawaban: ${HURUF[v.jawab]}</b>${r.ok ? "" : ` · jawaban Anda ${HURUF[r.pilih]}`}</p><div class="det"><h4>Pembahasan</h4><ol>${v.langkah.map(x => `<li>${x}</li>`).join("")}</ol></div>`
          : ""}</div>
    ${s.tabel && s.tabel.length && (tab !== "kuis" || done === V.length) ? `<details class="det vtab"><summary>📋 Lihat ${s.tabel[0].judul.toLowerCase()}</summary>${tabel(s)}</details>` : ""}
    ${last && done === V.length ? `<div class="msg ok">Selesai! Skor Anda <b>${ok}/${V.length}</b>. ${ok === V.length ? "Sempurna." : "Klik nomor merah untuk melihat lagi soal yang salah."}</div>` : ""}`;
}
// Tab "Soal unlimited": soal dibuat kode tanpa batas. Field opsional generator: "persen" (memakai tabel[0] soal itu).
// Kunci dihitung dan dicek ulang di gen-persen.js; soal yang gagal dicek tidak pernah ditampilkan.
const GEN = { persen: s => GenPersen.buat(GenPersen.baris(s.tabel[0].baris)) };
const hasGen = s => !!(s.generator && GEN[s.generator] && typeof GenPersen !== "undefined");
let genQ = null, genPick = null, genRes = null, genReset = false;
function soalUnlimited(s) {
  if (!genQ) genQ = GEN[s.generator](s);
  const U = st.unlimited[s.id] || { benar: 0, total: 0, beruntun: 0, rekor: 0 }, q = genQ, r = genRes;
  return `<p class="muted" style="margin:0 0 12px">Soal persen dibuat otomatis tanpa batas: mencari bagian, persentase, keseluruhan, persen gabungan, dan naik/turun harga. Kunci dihitung kode lalu dicek ulang dengan cara kedua sebelum soal tampil.</p>
    <div class="vsum"><span><b class="ok-t">${U.benar} benar</b> dari ${U.total} · beruntun ${U.beruntun} · rekor ${U.rekor}</span>
      ${U.total ? `<button class="btn ${genReset ? "warn" : "ghost"}" id="greset">${genReset ? "Yakin? Klik lagi" : "Reset skor"}</button>` : ""}</div>
    <div class="vq"><div class="vh">${r ? (r.ok ? `<b class="ok-t">✓ Benar</b>` : `<b class="bad-t">✗ Salah</b>`) : `<span class="muted">${q.jenis}</span>`}
      <span class="vbtn">${r ? "" : `<button class="btn" id="gcek" ${genPick === null ? "disabled" : ""}>Cek jawaban</button>`}<button class="btn ${r ? "" : "ghost"}" id="gnext">${r ? "Soal baru →" : "Lewati →"}</button></span></div>
      <div class="qtext">${q.teks}</div>
      <div class="opts">${q.opsi.map((o, k) => r
        ? `<div class="opt ${k === q.jawab ? "right" : k === r.pilih ? "wrong" : ""}"><span class="k">${HURUF[k]}</span><span>${o}</span></div>`
        : `<label class="opt ${genPick === k ? "sel" : ""}"><input type="radio" name="g" value="${k}" ${genPick === k ? "checked" : ""}><span class="k">${HURUF[k]}</span><span>${o}</span></label>`).join("")}</div>
      ${r ? `<p style="margin:0"><b>Jawaban: ${HURUF[q.jawab]}</b>${r.ok ? "" : ` · jawaban Anda ${HURUF[r.pilih]}`}</p><div class="det"><h4>Pembahasan</h4><ol>${q.langkah.map(x => `<li>${x}</li>`).join("")}</ol></div>` : ""}</div>
    ${s.tabel && s.tabel.length ? `<details class="det vtab"><summary>📋 Lihat ${s.tabel[0].judul.toLowerCase()}</summary>${tabel(s)}</details>` : ""}`;
}
function soal(id, reset) {
  const s = byId[id]; if (!s) return notFound();
  if (reset) { tab = "soal"; pilih = null; hasil = null; confirmUnlock = false; varPick = {}; varReset = false; varIdx = 0; genQ = null; genPick = null; genRes = null; genReset = false; }
  const t = topikById[s.topik], sib = soalTopik(s.topik), i = sib.indexOf(s);
  const sv = st.solved[s.id], at = st.attempts[s.id] || 0;
  const canSee = sv || st.unlocked[s.id];
  const pts = st.unlocked[s.id] && !sv ? 0 : at ? Math.round(POIN[s.level] / 2) : POIN[s.level];
  const mySubs = st.subs.filter(x => x.id === s.id).slice().reverse();
  let body;
  if (tab === "soal") {
    body = `<div class="qtext">${s.teks}</div>
      <div class="opts ${isFig(s) ? "fig" : ""}">${s.opsi.map((o, k) => {
        let c = pilih === k ? "sel" : "";
        if (hasil && pilih === k) c = hasil.ok ? "right" : "wrong";
        return `<label class="opt ${c}"><input type="radio" name="o" value="${k}" ${pilih === k ? "checked" : ""}><span class="k">${HURUF[k]}</span><span>${o}</span></label>`; }).join("")}</div>
      <button class="btn" id="kirim" ${pilih === null ? "disabled" : ""}>Kirim jawaban</button>
      ${hasil ? `<div class="msg ${hasil.ok ? "ok" : "bad"}">${hasil.ok ? `Benar! ${hasil.pts ? `+${hasil.pts} poin.` : "Soal ini sudah pernah diselesaikan."} Pembahasan sudah terbuka.` : "Belum tepat. Coba lagi, poin soal ini sekarang tinggal setengah."}</div>` : ""}`;
  } else if (tab === "bahas") {
    body = canSee ? `<p><b>Jawaban: ${HURUF[s.jawab]}</b></p>${bahas(s)}${video(s)}${serupa(s)}`
      : `<div class="lock"><h3>Pembahasan terkunci</h3><p class="muted">Terbuka otomatis setelah jawaban Anda benar.<br>Membukanya sekarang membuat poin soal ini menjadi 0.</p>
        <button class="btn ${confirmUnlock ? "warn" : "ghost"}" id="unlock">${confirmUnlock ? "Yakin, buka pembahasan" : "Buka pembahasan"}</button></div>`;
  } else if (kuisOf(s, tab)) {
    const q = kuisOf(s, tab);
    body = (tab === "kuis" ? `<p class="muted" style="margin:0 0 12px">Uji hafalan tabel persen lengkap: pecahan, desimal, cara cepat, dan contoh dari 240. Tabelnya bisa dilihat lagi setelah semua soal dijawab.</p>` : "") + soalLain(s, q.V, q.key);
  } else if (tab === "gen" && hasGen(s)) {
    body = soalUnlimited(s);
  } else if (tab === "skd" && s.skd) {
    body = infoSkd(s);
  } else {
    body = mySubs.length ? `<div class="scroll"><table class="tbl"><tr><th>Waktu</th><th>Jawaban</th><th>Hasil</th></tr>${mySubs.map(x =>
      `<tr><td>${fmtTgl(x.at)}</td><td>${HURUF[x.pilih]}</td><td class="${x.ok ? "ok-t" : "bad-t"}">${x.ok ? "Benar" : "Salah"}</td></tr>`).join("")}</table></div>`
      : `<p class="muted">Belum ada jawaban yang dikirim.</p>`;
  }
  app.innerHTML = `
    <div class="crumb"><a href="#/">Beranda</a> / <a href="#/topik/${t.id}">${t.nama}</a> / ${s.judul}</div>
    <h1>${s.judul}</h1>
    <div class="prob">
      <div class="card">
        <div class="tabs"><button data-t="soal" class="${tab === "soal" ? "on" : ""}">Soal</button>${s.kuisTabel ? `<button data-t="kuis" class="${tab === "kuis" ? "on" : ""}">Kuis tabel (${s.kuisTabel.length})</button>` : ""}${hasGen(s) ? `<button data-t="gen" class="${tab === "gen" ? "on" : ""}">Soal unlimited ∞</button>` : ""}<button data-t="bahas" class="${tab === "bahas" ? "on" : ""}">Pembahasan${canSee ? "" : " 🔒"}</button><button data-t="riwayat" class="${tab === "riwayat" ? "on" : ""}">Jawaban saya (${mySubs.length})</button>${s.variasi ? `<button data-t="lain" class="${tab === "lain" ? "on" : ""}">Soal lain (${s.variasi.length})</button>` : ""}${s.skd ? `<button data-t="skd" class="hl ${tab === "skd" ? "on" : ""}"><span>★ Info SKD</span></button>` : ""}</div>
        ${body}
        <div class="nav2" ${kuisOf(s, tab) || tab === "gen" ? "hidden" : ""}>${i > 0 ? `<a class="btn ghost" href="#/soal/${sib[i - 1].id}">← Sebelumnya</a>` : "<span></span>"}${i < sib.length - 1 ? `<a class="btn ghost" href="#/soal/${sib[i + 1].id}">Berikutnya →</a>` : `<a class="btn ghost" href="#/topik/${t.id}">Kembali ke daftar</a>`}</div>
      </div>
      <aside class="side">
        <div class="card"><div class="kv"><span>Level</span>${lvl(s.level)}</div><div class="kv"><span>Topik</span><b>${t.nama}</b></div>${s.skd ? `<div class="kv"><span>Peluang di SKD</span>${freq(s.skd.frekuensi)}</div>` : ""}
          <div class="kv"><span>Status</span><b class="${sv ? "ok-t" : ""}">${sv ? `Selesai (+${sv.pts})` : "Belum"}</b></div>
          <div class="kv"><span>Poin jika benar</span><b>${sv ? "–" : pts}</b></div><div class="kv"><span>Percobaan salah</span><b>${at}</b></div></div>
        <div class="card"><h3>Progres topik</h3><p class="muted" style="margin:6px 0 10px">${solvedIn(t.id)}/${sib.length} soal · <span class="stars">${stars(solvedIn(t.id), sib.length)}</span></p><div class="bar"><i style="width:${solvedIn(t.id) / sib.length * 100}%"></i></div></div>
      </aside>
    </div>`;
  app.querySelectorAll(".tabs button").forEach(b => b.onclick = () => { if (tab !== b.dataset.t) { varPick = {}; varReset = false; varIdx = 0; } tab = b.dataset.t; soal(id); });
  const KQ = kuisOf(s, tab);
  // Tab "Soal unlimited": cek jawaban, simpan skor, lanjut otomatis jika benar.
  app.querySelectorAll("input[name=g]").forEach(r => r.onchange = () => { genPick = +r.value; soal(id); });
  const gNew = () => { genQ = null; genPick = null; genRes = null; genReset = false; soal(id); };
  const gc = document.getElementById("gcek");
  if (gc) gc.onclick = () => {
    const ok = genPick === genQ.jawab, U = st.unlimited[s.id] = st.unlimited[s.id] || { benar: 0, total: 0, beruntun: 0, rekor: 0 };
    U.total++; if (ok) { U.benar++; U.beruntun++; U.rekor = Math.max(U.rekor, U.beruntun); } else U.beruntun = 0;
    genRes = { ok, pilih: genPick };
    if (!st.days.includes(today())) st.days.push(today());
    save(); soal(id);
    const q = genQ, hash = location.hash;
    if (ok) setTimeout(() => { if (location.hash === hash && tab === "gen" && genQ === q) gNew(); }, 900);
  };
  const gn = document.getElementById("gnext");
  if (gn) gn.onclick = gNew;
  const gr = document.getElementById("greset");
  if (gr) gr.onclick = () => { if (!genReset) { genReset = true; return soal(id); } delete st.unlimited[s.id]; genReset = false; save(); soal(id); };
  // Tab "Soal lain": pilih jawaban, cek per soal, reset semua.
  app.querySelectorAll("input[data-v]").forEach(r => r.onchange = () => { varPick[r.dataset.v] = +r.value; soal(id); });
  app.querySelectorAll("button[data-cek]").forEach(b => b.onclick = () => {
    const n = +b.dataset.cek, v = KQ.V[n], p = varPick[n], t0 = tab;
    const R = st.variasi[KQ.key] = st.variasi[KQ.key] || {};
    R[n] = { pilih: p, ok: p === v.jawab };
    if (!st.days.includes(today())) st.days.push(today());
    save(); soal(id);
    // Jawaban benar: tampilkan "✓ Benar" sebentar, lalu lompat ke soal berikutnya yang belum dijawab.
    // Jawaban salah tetap di tempat agar pembahasannya bisa dibaca.
    if (!R[n].ok) return;
    const order = [...Array(KQ.V.length).keys()], nx = order.slice(n + 1).concat(order.slice(0, n)).find(k => !R[k]);
    if (nx === undefined) return;
    const hash = location.hash;
    setTimeout(() => { if (location.hash === hash && tab === t0 && varIdx === n) goVar(nx); }, 800);
  });
  const vr = document.getElementById("vreset");
  if (vr) vr.onclick = () => { if (!varReset) { varReset = true; return soal(id); } delete st.variasi[KQ.key]; varPick = {}; varReset = false; varIdx = 0; save(); soal(id); };
  const goVar = k => { varIdx = k; varReset = false; soal(id); const c = app.querySelector(".prob .card"); if (c && c.getBoundingClientRect().top < 0) c.scrollIntoView({ block: "start" }); };
  app.querySelectorAll("button[data-vi]").forEach(b => b.onclick = () => goVar(+b.dataset.vi));
  const vp = document.getElementById("vprev"), vn = document.getElementById("vnext");
  if (vp) vp.onclick = () => goVar(varIdx - 1);
  if (vn) vn.onclick = () => goVar(varIdx + 1);
  app.querySelectorAll("input[name=o]").forEach(r => r.onchange = () => { pilih = +r.value; hasil = null; soal(id); });
  const k = document.getElementById("kirim");
  if (k) k.onclick = () => {
    const ok = pilih === s.jawab;
    st.subs.push({ id: s.id, pilih, ok, at: Date.now() });
    if (!st.days.includes(today())) st.days.push(today());
    let got = 0;
    if (ok && !st.solved[s.id]) { got = pts; st.solved[s.id] = { pts, at: Date.now() }; }
    if (!ok && !st.solved[s.id]) st.attempts[s.id] = at + 1;
    hasil = { ok, pts: got }; save(); header(); soal(id);
  };
  app.querySelectorAll("details[data-unlock]").forEach(d => d.addEventListener("toggle", () => {
    const x = d.dataset.unlock; if (d.open && x && !st.solved[x]) { st.unlocked[x] = true; save(); }
  }));
  const u = document.getElementById("unlock");
  if (u) u.onclick = () => { if (!confirmUnlock) { confirmUnlock = true; return soal(id); } st.unlocked[s.id] = true; save(); soal(id); };
}

// ---------- simulasi ----------
let tick = null, simIdx = 0, finishArmed = false;
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function simulasi() {
  if (!st.active) {
    const n = Math.min(35, D.soal.length);
    app.innerHTML = `<h1>Simulasi TIU</h1>
      <div class="hero" style="margin-top:18px"><div class="card"><h2>Aturan</h2><ul>
        <li>${n} soal acak dengan porsi kisi-kisi: Verbal ±10, Numerik ±15, Figural ±10.</li><li>Waktu ${n} menit. Saat waktu habis, jawaban otomatis dikumpulkan.</li>
        <li>Benar = 5, salah atau kosong = 0. Target minimal 80 (setara 16 soal benar dari 35).</li>
        <li>Tandai "Ragu" untuk soal yang ingin dicek lagi.</li><li>Simulasi tidak memberi poin latihan dan tidak membuka pembahasan di halaman topik.</li></ul>
        <button class="btn" id="mulai">Mulai sekarang</button></div>
        <div class="card"><h2>Hasil sebelumnya</h2>${st.tryouts.length ? `<div class="scroll"><table class="tbl"><tr><th>Waktu</th><th>Skor</th><th>Benar</th></tr>${st.tryouts.slice().reverse().slice(0, 6).map((r, i) =>
          `<tr><td><a href="#/hasil/${st.tryouts.length - 1 - i}">${fmtTgl(r.at)}</a></td><td class="${r.skor >= 80 ? "ok-t" : "bad-t"}">${r.skor}</td><td>${r.benar}/${r.total}</td></tr>`).join("")}</table></div>` : `<p class="muted">Belum ada.</p>`}</div></div>`;
    document.getElementById("mulai").onclick = () => {
      // Porsi mengikuti kisi-kisi: Verbal 10, Numerik 15, Figural 10; kekurangan diisi dari soal lain.
      const KUOTA = { verbal: 10, numerik: 15, figural: 10 };
      let ids = [];
      // Topik pemanasan (topik.simulasi === false) tidak ikut simulasi.
      const SIM = D.soal.filter(s => topikById[s.topik].simulasi !== false);
      D.kelompok.forEach(k => ids.push(...shuffle(SIM.filter(s => topikById[s.topik].kelompok === k.id).map(s => s.id)).slice(0, KUOTA[k.id] || 0)));
      ids.push(...shuffle(SIM.map(s => s.id).filter(id => !ids.includes(id))).slice(0, n - ids.length));
      ids = shuffle(ids.slice(0, n));
      st.active = { ids, ans: {}, flag: {}, start: Date.now(), dur: n * 60000 }; simIdx = 0; save(); simulasi();
    };
    return;
  }
  const A = st.active, s = byId[A.ids[simIdx]];
  const nAns = Object.keys(A.ans).length;
  app.innerHTML = `<div class="exam">
    <div class="card">
      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px"><h2>Soal ${simIdx + 1} dari ${A.ids.length}</h2><span class="muted">${topikById[s.topik].nama}</span></div>
      <div class="qtext">${s.teks}</div>
      <div class="opts ${isFig(s) ? "fig" : ""}">${s.opsi.map((o, k) => `<label class="opt ${A.ans[s.id] === k ? "sel" : ""}"><input type="radio" name="o" value="${k}" ${A.ans[s.id] === k ? "checked" : ""}><span class="k">${HURUF[k]}</span><span>${o}</span></label>`).join("")}</div>
      <div class="nav2"><button class="btn ghost" id="prev" ${simIdx === 0 ? "disabled" : ""}>← Sebelumnya</button>
        <button class="btn ghost" id="ragu">${A.flag[s.id] ? "Batal ragu" : "Ragu-ragu"}</button>
        <button class="btn" id="next" ${simIdx === A.ids.length - 1 ? "disabled" : ""}>Berikutnya →</button></div>
    </div>
    <aside class="card side">
      <div class="timer" id="timer">--:--</div><span class="muted">${nAns}/${A.ids.length} terjawab</span>
      <div class="grid">${A.ids.map((id, i) => `<button data-i="${i}" class="${A.flag[id] ? "flag" : A.ans[id] !== undefined ? "ans" : ""} ${i === simIdx ? "cur" : ""}">${i + 1}</button>`).join("")}</div>
      <div class="legend"><span><i style="background:var(--ok)"></i>Terjawab</span><span><i style="background:var(--mid)"></i>Ragu</span></div>
      <button class="btn ${finishArmed ? "warn" : ""}" id="selesai">${finishArmed ? `Yakin? ${A.ids.length - nAns} belum dijawab` : "Selesai & kumpulkan"}</button>
    </aside></div>`;
  app.querySelectorAll("input[name=o]").forEach(r => r.onchange = () => { A.ans[s.id] = +r.value; save(); simulasi(); });
  document.getElementById("prev").onclick = () => { simIdx--; finishArmed = false; simulasi(); };
  document.getElementById("next").onclick = () => { simIdx++; finishArmed = false; simulasi(); };
  document.getElementById("ragu").onclick = () => { if (A.flag[s.id]) delete A.flag[s.id]; else A.flag[s.id] = 1; save(); simulasi(); };
  app.querySelectorAll(".grid button").forEach(b => b.onclick = () => { simIdx = +b.dataset.i; finishArmed = false; simulasi(); });
  document.getElementById("selesai").onclick = () => { if (!finishArmed) { finishArmed = true; return simulasi(); } finish(); };
  runTimer();
}
function runTimer() {
  clearInterval(tick);
  const upd = () => {
    if (!st.active) return clearInterval(tick);
    const left = st.active.start + st.active.dur - Date.now();
    if (left <= 0) return finish();
    const el = document.getElementById("timer"); if (!el) return;
    const m = Math.floor(left / 60000), sec = Math.floor(left % 60000 / 1000);
    el.textContent = String(m).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
    el.classList.toggle("low", left < 300000);
  };
  upd(); tick = setInterval(upd, 1000);
}
function finish() {
  clearInterval(tick);
  const A = st.active; if (!A) return;
  const per = {};
  let benar = 0;
  A.ids.forEach(id => {
    const s = byId[id], k = topikById[s.topik].kelompok, ok = A.ans[id] === s.jawab;
    per[k] = per[k] || { benar: 0, total: 0 }; per[k].total++; if (ok) { per[k].benar++; benar++; }
  });
  st.tryouts.push({ at: Date.now(), benar, total: A.ids.length, skor: benar * 5, per, ids: A.ids, ans: A.ans });
  if (!st.days.includes(today())) st.days.push(today());
  st.active = null; finishArmed = false; save();
  location.hash = "#/hasil/" + (st.tryouts.length - 1);
}
function hasilSim(i) {
  const r = st.tryouts[+i]; if (!r) return notFound();
  const target = Math.ceil(16 / 35 * r.total) * 5, lulus = r.skor >= Math.min(80, target);
  app.innerHTML = `<div class="crumb"><a href="#/simulasi">Simulasi</a> / Hasil ${fmtTgl(r.at)}</div>
    <div class="hero"><div class="card"><span class="muted">Skor TIU</span><div class="big ${lulus ? "ok-t" : "bad-t"}">${r.skor}</div>
      <p><b>${r.benar}/${r.total}</b> benar · ${lulus ? "Memenuhi" : "Belum memenuhi"} target ${Math.min(80, target)}${r.total < 35 ? " (disesuaikan dengan jumlah soal)" : ""}</p>
      <a class="btn" href="#/simulasi">Simulasi lagi</a></div>
      <div class="card"><h2>Per kelompok</h2>${D.kelompok.filter(k => r.per[k.id]).map(k => { const p = r.per[k.id];
        return `<div style="margin-top:12px"><div class="kv" style="border:0"><b>${k.nama}</b><span>${p.benar}/${p.total} (${Math.round(p.benar / p.total * 100)}%)</span></div><div class="bar"><i style="width:${p.benar / p.total * 100}%"></i></div></div>`; }).join("")}</div></div>
    <h2 style="margin:28px 0 12px">Pembahasan</h2>
    ${r.ids.map((id, n) => { const s = byId[id]; if (!s) return ""; const a = r.ans[id], ok = a === s.jawab;
      return `<details><summary><span class="${ok ? "ok-t" : "bad-t"}">${ok ? "✓" : "✗"}</span> ${n + 1}. ${s.judul} <span class="muted">· ${topikById[s.topik].nama}</span></summary>
        <div class="qtext" style="margin-top:10px">${s.teks}</div><div class="opts ${isFig(s) ? "fig" : ""}">${s.opsi.map((o, k) =>
          `<div class="opt ${k === s.jawab ? "right" : k === a ? "wrong" : ""}"><span class="k">${HURUF[k]}</span><span>${o}</span></div>`).join("")}</div>
        <p>${a === undefined ? "<b>Tidak dijawab.</b> " : ""}</p>${bahas(s)}</details>`; }).join("")}`;
}

// ---------- riwayat ----------
function riwayat() {
  const subs = st.subs.slice().reverse().slice(0, 50);
  app.innerHTML = `<h1>Riwayat</h1>
    <div class="hero" style="margin-top:18px">
      <div class="card"><h2>Jawaban terakhir</h2>${subs.length ? `<div class="scroll"><table class="tbl"><tr><th>Waktu</th><th>Soal</th><th>Hasil</th></tr>${subs.map(x => byId[x.id] ?
        `<tr><td>${fmtTgl(x.at)}</td><td><a href="#/soal/${x.id}">${byId[x.id].judul}</a></td><td class="${x.ok ? "ok-t" : "bad-t"}">${x.ok ? "Benar" : "Salah"}</td></tr>` : "").join("")}</table></div>` : `<p class="muted">Belum ada jawaban.</p>`}</div>
      <div class="card"><h2>Simulasi</h2>${st.tryouts.length ? `<div class="scroll"><table class="tbl"><tr><th>Waktu</th><th>Skor</th></tr>${st.tryouts.map((r, i) => `<tr><td><a href="#/hasil/${i}">${fmtTgl(r.at)}</a></td><td class="${r.skor >= 80 ? "ok-t" : "bad-t"}">${r.skor}</td></tr>`).reverse().join("")}</table></div>` : `<p class="muted">Belum ada.</p>`}
        <h2 style="margin-top:24px">Reset</h2><p class="muted">Menghapus semua poin, riwayat, dan hasil simulasi di browser ini.</p><button class="btn ghost" id="reset">Reset semua progres</button></div>
    </div>`;
  let armed = false; const b = document.getElementById("reset");
  b.onclick = () => { if (!armed) { armed = true; b.className = "btn warn"; b.textContent = "Yakin? Klik lagi untuk menghapus"; return; } st = fresh(); save(); header(); riwayat(); };
}

function notFound() { app.innerHTML = `<div class="card"><h2>Halaman tidak ditemukan</h2><p><a href="#/">Kembali ke beranda</a></p></div>`; }

let lastRoute = "";
function route() {
  const h = location.hash.replace(/^#\/?/, ""), [r, p] = h.split("/");
  if (r !== "simulasi") clearInterval(tick);
  header();
  const changed = h !== lastRoute; lastRoute = h;
  if (!r) beranda(); else if (r === "topik") topik(p); else if (r === "soal") soal(p, changed);
  else if (r === "simulasi") simulasi(); else if (r === "hasil") hasilSim(p); else if (r === "riwayat") riwayat(); else notFound();
  if (changed) window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
route();
} // akhir start()
}
