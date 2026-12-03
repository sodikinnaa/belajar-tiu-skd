# User Story: Roadmap TIU & Arena TIU

Platform belajar mandiri TIU (Tes Intelegensia Umum) SKD CPNS, terdiri dari dua bagian yang saling terhubung:

- **Roadmap TIU** (`roadmap-tiu.html`): rencana belajar 8 minggu berupa checklist.
- **Arena TIU** (`latihan-tiu/`): latihan soal per topik bergaya HackerRank, dengan poin, pembahasan, dan simulasi CAT.

Status: ✅ sudah ada · ⬜ belum dibuat (backlog)

---

## Persona

| Persona | Gambaran | Kebutuhan utama |
|---|---|---|
| **Peserta pemula** | Baru pertama ikut SKD, belum tahu kisi-kisi TIU | Tahu harus mulai dari mana dan belajar berurutan |
| **Peserta mengulang** | Pernah gagal di TIU, nilai di bawah 80 | Menemukan topik lemah dan memperbaikinya |
| **Peserta sibuk** | Bekerja, hanya punya 60–90 menit per hari | Sesi latihan singkat yang terarah, progres terlihat jelas |
| **Pengelola soal** | Pemilik platform atau mentor | Menambah dan memperbaiki soal dengan mudah |

---

## Epic 1: Roadmap belajar

**US-1.1 ✅ Melihat rencana 8 minggu**
Sebagai *peserta pemula*, saya ingin melihat rencana belajar TIU per minggu, agar saya tahu urutan materi dari dasar sampai siap ujian.
- Roadmap menampilkan 8 minggu, masing-masing dengan fokus, sub-materi, 5 tugas, dan 1 tips.
- Urutannya: Verbal → Numerik I–III → Logika → Figural → Tryout → Pemantapan.

**US-1.2 ✅ Mencentang tugas dan melihat progres**
Sebagai *peserta sibuk*, saya ingin mencentang tugas yang sudah selesai, agar saya tahu sejauh mana persiapan saya.
- Centangan tersimpan otomatis di browser dan tetap ada setelah halaman ditutup.
- Persentase progres dan garis rute terisi sesuai jumlah tugas yang selesai.
- Minggu yang semua tugasnya selesai ditandai penuh.

**US-1.3 ✅ Mereset progres roadmap**
Sebagai peserta, saya ingin mengulang roadmap dari awal, agar bisa dipakai lagi untuk siklus belajar berikutnya.
- Reset harus dikonfirmasi dengan klik kedua, dan batal sendiri setelah 4 detik.

**US-1.4 ✅ Berpindah dari roadmap ke latihan soal**
Sebagai peserta, saya ingin langsung membuka latihan soal yang sesuai dengan minggu yang sedang saya kerjakan, agar tidak perlu mencari topiknya sendiri.
- Setiap minggu punya tombol ke topik Arena yang sesuai. Minggu 7–8 mengarah ke Simulasi dan Riwayat.
- Tombol menampilkan progres Arena (misalnya "3/7 soal") dan skor simulasi terakhir.
- Pemetaan: M1 Analogi · M2 Berhitung, Perkalian Dasar, Perkalian Cepat, Deret · M3 Perbandingan Kuantitatif · M4 Soal Cerita · M5 Silogisme, Analitis · M6 Figural · M7–M8 Simulasi.

**US-1.5 ⬜ Menyelesaikan tugas roadmap otomatis dari Arena**
Sebagai peserta, saya ingin tugas latihan di roadmap tercentang sendiri saat topiknya selesai di Arena, agar tidak mencatat dua kali.
- Contoh: semua soal Deret selesai → tugas "Latihan 50 soal deret" tercentang.

**US-1.6 ⬜ Roadmap menyesuaikan tanggal ujian**
Sebagai *peserta sibuk*, saya ingin memasukkan tanggal ujian, agar roadmap menyesuaikan jumlah minggu dan menampilkan hitung mundur.

---

## Epic 2: Latihan soal per topik (Arena)

**US-2.1 ✅ Memilih topik sesuai kisi-kisi**
Sebagai *peserta pemula*, saya ingin melihat soal dikelompokkan sesuai kisi-kisi TIU, agar saya tahu bagian mana yang sedang saya latih.
- 3 kelompok (Verbal, Numerik, Figural) dan 11 topik.
- Setiap topik menampilkan jumlah soal selesai, progress bar, dan bintang 0–5.

**US-2.2 ✅ Memfilter soal**
Sebagai peserta, saya ingin memfilter soal berdasarkan status (belum/selesai) dan level (mudah/sedang/sulit), agar bisa fokus ke soal yang belum dikuasai.

**US-2.3 ✅ Menjawab soal dan langsung tahu hasilnya**
Sebagai peserta, saya ingin mengirim jawaban dan langsung tahu benar atau salah, agar bisa belajar dari kesalahan saat itu juga.
- Jawaban salah boleh dicoba lagi.
- Setiap pengiriman tercatat di tab "Jawaban saya".

**US-2.4 ✅ Mendapat poin berdasarkan usaha**
Sebagai peserta, saya ingin mendapat poin yang lebih besar jika benar di percobaan pertama, agar termotivasi berpikir sebelum menjawab.
- Mudah 10, Sedang 20, Sulit 30 poin.
- Sudah pernah salah → poin tinggal setengah. Membuka pembahasan sebelum benar → poin 0.
- Poin hanya diberikan sekali per soal.

**US-2.5 ✅ Membaca pembahasan detail**
Sebagai *peserta mengulang*, saya ingin membaca pembahasan yang menjelaskan konsep, jebakan, dan alasan opsi lain salah, agar benar-benar paham dan tidak hanya hafal jawaban.
- Pembahasan terbuka otomatis setelah jawaban benar.
- Membuka lebih awal harus dikonfirmasi dulu karena poin akan hangus.
- Soal logika memuat tabel uji dan rumus cepat (contoh: ingkaran "semua", silogisme berantai).

**US-2.6 ✅ Level dan streak**
Sebagai *peserta sibuk*, saya ingin melihat level dan streak harian, agar termotivasi latihan setiap hari.
- Level: Pemula → Perunggu (100) → Perak (250) → Emas (450) → Platinum (650).
- Streak menghitung hari berturut-turut dengan minimal satu jawaban.

**US-2.7 ⬜ Daftar soal yang sering salah**
Sebagai *peserta mengulang*, saya ingin melihat soal yang paling sering saya jawab salah, agar bisa mengulangnya sebelum ujian.

**US-2.8 ✅ Latihan "Soal lain" dengan pola yang sama**
Sebagai *peserta pemula*, saya ingin mengerjakan banyak soal dengan pola yang sama setelah satu soal selesai, agar polanya benar-benar menempel.
- Tab "Soal lain (20)" berisi 20 soal sepola, ditampilkan satu per layar dengan grid nomor 1–20.
- Setiap soal dicek satu per satu. Jawaban benar menampilkan "✓ Benar" sekitar 0,8 detik, lalu otomatis pindah ke soal berikutnya yang belum dijawab. Jawaban salah tetap di tempat dan langsung menampilkan kunci serta langkah pembahasannya.
- Grid nomor berwarna hijau (benar), merah (salah), dan bergaris (posisi saat ini).
- Tombol "Cek jawaban", "← Sebelumnya", dan "Berikutnya →" ada di satu baris di atas soal, supaya bisa pindah soal tanpa scroll ke bawah. Tidak ada tulisan "Soal X dari 20" karena posisi sudah terlihat dari kotak nomor yang bergaris di grid; baris itu hanya menampilkan ✓ Benar atau ✗ Salah setelah dicek.
- Skor tampil di atas ("3 benar dari 4 dijawab"), dan "Ulangi semua" meminta konfirmasi klik kedua.
- Saat ini tersedia di topik Deret, Perkalian Dasar, Perkalian Cepat, Berhitung Cepat, Analogi Kata, Serial Gambar, dan Penalaran Analitis (79 soal, 1.573 soal lain). Soal lain Berhitung Cepat dibuat dengan `scripts/buat-soal-lain-berhitung.js`: kuncinya dihitung ulang otomatis, posisi kunci tersebar rata di A–E (4 per huruf), dan semua opsi bernilai positif jika jawabannya positif.
- Soal lain Analogi Kata (12 × 20) mengikuti pola kisi-kisi SKD: hubungan kata sama dengan soal induk, tiga bentuk soal (`A : B = ... : ...`, `A : B = C : ...`, `... : B = C : ...`), pengecoh berupa hubungan lain (sifat, bahan, tempat, urutan terbalik), dan posisi kunci rata di A–E. Karena soal kata tidak bisa dihitung kode, kuncinya diuji dengan cara lain: soal dikerjakan ulang tanpa melihat kunci (hasilnya 240/240 cocok), lalu soal yang dinilai ambigu diperbaiki.
- Soal lain Serial Gambar (193 soal: 20 per soal, fs-9 hanya 13 karena titik maksimal 9 dan sisi 3–10) dibuat kode dengan `scripts/buat-soal-lain-serial-gambar.js`, dengan aturan yang sama dengan soal induk (putaran panah, jumlah sisi/titik, posisi titik di sudut, isian berselang). Kuncinya dicek oleh `scripts/cek-serial-gambar.js`, yang ditulis terpisah dari generator: ia hanya membaca gambar yang tampil, mencoba beberapa model pola (selisih tetap, selisih berselang, selisih bertambah, rasio, jumlah dua suku sebelumnya), dan gagal jika model-model yang cocok memberi jawaban berbeda atau jika jawaban tidak tepat satu di opsi. Cek ini ikut dijalankan `validasi-soal.js` sebelum deploy.
- Soal lain Penalaran Analitis (11 × 20) dibuat kode dengan `scripts/buat-soal-lain-analitis.js` dari generator per soal di `scripts/soal-lain-analitis/` (urutan/peringkat, arah, finis, duduk berjajar, tumpukan, jadwal, meja bundar, pemilihan bersyarat), mengikuti materi analitis TIU verbal di kisi-kisi SKD (KepmenPANRB 321/2024; kisi-kisi CPNS 2026 belum terbit). Setiap soal dibangun dari daftar syarat, lalu kuncinya dihitung pemecah brute force: kunci hanya diterima jika sama di semua susunan yang memenuhi syarat, dan setiap pengecoh harus salah. Beberapa soal sengaja berkunci "Tidak dapat ditentukan" (terbukti ada ≥2 susunan dengan jawaban berbeda). Posisi kunci rata di A–E.

**US-2.9 ✅ Info peluang muncul di SKD (tab ★ Info SKD)**
Sebagai *peserta sibuk*, saya ingin tahu seberapa sering pola sebuah soal keluar di SKD, agar bisa memprioritaskan pola yang paling sering.
- Tab "★ Info SKD" diberi highlight kuning dan ada di semua soal.
- Isinya: label peluang (*Sering muncul*, *Cukup sering*, *Jarang muncul*, atau *Fondasi soal hitung* untuk topik pemanasan), ringkasan, bentuk yang sering keluar beserta contohnya, dan tips cepat.
- Label peluang juga tampil di panel samping soal.
- Ada catatan bahwa isinya perkiraan dari pola soal latihan dan pengalaman peserta, bukan data resmi BKN.

**US-2.10 ✅ Istilah dan tabel hafalan untuk pemula**
Sebagai *peserta pemula*, saya ingin penjelasan istilah yang baru pertama saya dengar (misalnya "bilangan kubik"), agar tidak tertinggal dan tidak perlu mencari di tempat lain.
- Bagian "Istilah yang perlu dipahami" di tab Info SKD: kartu berisi istilah, arti sederhana, dan contoh konkret. Ada 1–5 istilah per soal di semua soal.
- Bagian tabel hafalan berbentuk grid untuk soal yang memang butuh hafalan, misalnya kuadrat 1–30, kubik 1–10, posisi huruf A–Z, bilangan prima, faktorial, pecahan ↔ persen, dan tabel kali.
- Latar belakang: ada peserta yang baru tahu istilah "bilangan kubik" saat mengerjakan soal deret. Penjelasan istilah dibuat supaya peserta lain dengan kasus serupa terbantu.

**US-2.11 ✅ Topik pemanasan Perkalian Dasar (1–10)**
Sebagai *peserta pemula* yang lemah di hitungan dasar, saya ingin latihan perkalian 1–10 sebelum masuk trik perkalian cepat, agar punya fondasi untuk semua soal numerik.
- Topik "Perkalian Dasar (1–10)" berada tepat sebelum Perkalian Cepat, berisi 11 soal: kali 1/2/10, 5, 3, 4, 9 (mudah), lalu 6, 7, 8, angka kembar (kuadrat 1–10), campuran, dan cari angka yang hilang (sedang).
- Setiap soal mengajarkan satu trik, misalnya kali 4 = dobel dua kali, kali 9 = kali 10 kurang sekali, dan kali 7 = kali 5 + kali 2. Setiap soal juga punya 20 soal lain dan tabel kali di tab Info SKD.
- Topik ini tidak ikut Simulasi (`"simulasi": false` di topik), supaya tryout tetap berisi soal setara SKD.
- Soal dibuat oleh skrip, dan kunci jawaban ke-242 soal (soal utama, contoh, dan soal lain) sudah dicek otomatis.

**US-2.12 ✅ Cara mengingat dan trik lebih cepat di pembahasan**
Sebagai *peserta pemula*, saya ingin cara mengingat perkalian yang nempel di otak dan trik yang lebih cepat dari langkah dasar, agar tidak perlu menghitung ulang setiap kali.
- Pembahasan punya bagian **🧠 Cara gampang mengingat** (di-highlight kuning). Isinya mengaitkan angka dengan benda sehari-hari: kali 4 = roda mobil, kali 5 = menit di jam dinding, kali 6 = kaki semut, kali 7 = hari dalam seminggu (3 minggu = 21 hari), kali 8 = kaki laba-laba, 8 × 8 = 64 kotak papan catur, dan 5-6-7-8 → 56 = 7 × 8.
- Bagian **⚡ Trik lebih cepat** berisi patokan kali 5 dan kali 10 (misalnya 3 × 7 = 15 + 6), trik jari kali 9, dan cara mencoret pilihan dari angka terakhir hasil kali.
- Urutannya di pembahasan: Langkah penyelesaian → Cara mengingat → Trik lebih cepat → Tabel hafalan → Jebakan → Cek & tips.
- **📋 Tabel persen lengkap** di pembahasan soal persen (be-1, be-6, be-12): 24 baris dari 1% sampai 150%, masing-masing dengan pecahan, desimal, cara cepat, dan contoh dari 240. Ada juga catatan arti persen dan persentase serta rumus bagian, persentase, dan keseluruhan. Di tab Soal lain, tabel yang sama bisa dibuka lewat tombol "📋 Lihat tabel persen lengkap" tanpa membuat poin hangus.
- **Tab Kuis tabel (24)** di Persen cepat (be-1), tepat di sebelah tab Soal: pilihan ganda untuk menghafal tabel persen lengkap, satu soal per baris tabel. Jenis pertanyaannya bergiliran: persen → pecahan, pecahan → persen, desimal → persen, persen dari 240, dan cara cepat. Pengecohnya diambil dari baris tetangga, jadi angkanya mirip. Cara pakainya sama dengan Soal lain (grid nomor, cek per soal, auto-lanjut jika benar, Ulangi semua). Tabel baru bisa dibuka setelah semua soal dijawab, supaya benar-benar menguji hafalan. Field JSON `kuisTabel` dibuat dengan `scripts/buat-kuis-tabel-persen.js`.
- **Tab Soal unlimited ∞** di Persen cepat (be-1): soal persen dibuat kode tanpa batas dari tabel persen lengkap (`latihan-tiu/gen-persen.js`, aktif lewat field `generator: "persen"`). Ada 6 jenis soal: mencari bagian, persentase, keseluruhan, persen gabungan (misalnya 35% = 25% + 10%), kenaikan harga, dan diskon. Kunci dihitung dengan pecahan eksak, lalu dicek ulang dengan cara kedua (desimal dari label persen). Opsi juga dicek: 5 pilihan, unik, positif, dan hanya satu yang benar. Soal yang gagal dicek tidak pernah ditampilkan. Posisi kunci tersebar rata di A–E. Skor disimpan (benar, total, beruntun, rekor) dan tidak memengaruhi poin. `scripts/validasi-soal.js` menguji 5.000 soal acak sebelum deploy.
- Saat ini ada di 11 soal Perkalian Dasar dan 13 soal Berhitung Cepat (field `ingat` dan `cepat` di JSON). Contoh di Berhitung Cepat: 12,5% = sepotong pizza dari 8 potong, dan 125 × 8 = 1.000.

---

## Epic 3: Simulasi CAT

**US-3.1 ✅ Mengerjakan simulasi dengan waktu**
Sebagai peserta, saya ingin mengerjakan 35 soal acak dengan waktu 35 menit, agar terbiasa dengan tekanan waktu ujian.
- Timer berjalan dan berwarna merah saat sisa waktu di bawah 5 menit.
- Saat waktu habis, jawaban dikumpulkan otomatis.
- Simulasi bisa dilanjutkan setelah halaman ditutup, dengan waktu tetap berjalan.

**US-3.2 ✅ Navigasi seperti CAT BKN**
Sebagai peserta, saya ingin berpindah soal lewat grid nomor dan menandai soal "ragu-ragu", agar bisa mengatur strategi pengerjaan.
- Grid membedakan soal terjawab, ragu, dan posisi saat ini.
- Tombol selesai meminta konfirmasi dan menyebutkan jumlah soal yang belum dijawab.

**US-3.3 ✅ Melihat hasil dan pembahasan simulasi**
Sebagai peserta, saya ingin melihat skor, status terhadap passing grade 80, nilai per kelompok, dan pembahasan setiap soal, agar tahu kelompok mana yang perlu diperkuat.

**US-3.4 ⬜ Grafik tren skor simulasi**
Sebagai *peserta mengulang*, saya ingin melihat grafik skor dari waktu ke waktu, agar tahu apakah persiapan saya membaik.

**US-3.5 ⬜ Simulasi SKD lengkap (TWK + TIU + TKP)**
Sebagai peserta, saya ingin simulasi 110 soal dalam 100 menit, agar sama persis dengan kondisi ujian.

---

## Epic 4: Pengelolaan soal

**US-4.1 ✅ Bank soal di file JSON, terpisah dari kode**
Sebagai *pengelola soal*, saya ingin semua soal dan pembahasan tersimpan di `latihan-tiu/data/bank-soal.json`, agar bisa ditambah atau diperbaiki tanpa menyentuh kode aplikasi.
- Isi JSON: `kelompok`, `topik` (dengan kata kunci video `cari`, dan opsional `simulasi: false` untuk topik yang tidak ikut simulasi), dan `soal`.
- Field soal: `id`, `topik`, `level`, `judul`, `teks`, `opsi`, `jawab` (indeks, 0 = A), `ringkasan`, serta opsional `konsep`, `langkah` (array), `jebakan`, `tips`, `cari`, `video` (`[{ judul, url }]`), `contoh` dan `variasi` (`{ teks, opsi, jawab, langkah }`), `ingat` dan `cepat` (array teks), `tabel` (`[{ judul, kolom[], baris[][], catatan[] }]`), `kuisTabel` (bentuk sama dengan `variasi`), `generator` (`"persen"`), dan `skd` (`{ frekuensi: sering|cukup|jarang|dasar, ringkas, istilah: [{ kata, arti, contoh }], hafalan: [{ judul, isi[] }], bentuk[], tips[] }`).
- `scripts/validasi-soal.js` mengecek semua field di atas sebelum deploy.
- Gambar figural ditulis sebagai kode: `[[arrow 45]]`, `[[poly 5]]`, `[[poly 4 penuh]]`, `[[dots 7]]`, `[[corner 2 penuh]]`, `[[kotak]]`, `[[seq arrow 0|arrow 45]]`, `[[pair poly 3|poly 3 penuh|poly 4]]`. Kode yang salah tampil sebagai tanda merah "[gambar? ...]".
- Aplikasi dan roadmap harus dibuka lewat server lokal, karena browser memblokir pembacaan JSON dari `file://`. Jika dibuka dengan klik dua kali, muncul pesan penjelasan.

**US-4.7 ✅ Pembahasan terstruktur**
Sebagai *peserta mengulang*, saya ingin setiap pembahasan punya bagian yang konsisten, agar mudah diikuti.
- Urutan: Ringkasan → Konsep → Langkah penyelesaian (bernomor) → Jebakan di opsi → Cek & tips.
- 125 dari 128 soal sudah memakai format ini. Tiga sisanya (be-3, si-4, si-5) memakai pembahasan panjang dengan tabel.

**US-4.2 ⬜ Bank soal minimal 200 soal**
Sebagai peserta, saya ingin bank soal yang besar, agar simulasi tidak mengulang soal yang sama.
- Target: minimal 20 soal per topik. Saat ini 128 soal utama (8–14 per topik), ditambah 1.573 "soal lain" di topik Deret, Perkalian Dasar, Perkalian Cepat, Berhitung Cepat, Analogi Kata, Serial Gambar, dan Penalaran Analitis.

**US-4.4 ✅ Referensi video trik di pembahasan**
Sebagai peserta yang lebih mudah paham lewat video, saya ingin tautan ke video trik di TikTok, YouTube, dan Instagram dari halaman pembahasan, agar bisa melihat cara lain menjelaskan konsep yang sama.
- Setiap pembahasan memuat tombol pencarian TikTok, YouTube, YouTube Shorts, dan Instagram #tiucpns.
- Kata kunci disesuaikan per topik, dan per soal untuk trik khusus (misalnya "trik akar kuadrat angka berakhiran 25").
- Video pilihan bisa dipasang langsung per soal lewat field `video: [{ judul, url }]` di `bank-soal.json`.

**US-4.5 ✅ Contoh soal serupa di pembahasan**
Sebagai *peserta mengulang*, saya ingin melihat contoh soal serupa beserta pembahasannya, agar bisa mengecek apakah saya benar-benar paham polanya.
- Diambil dari topik yang sama. Soal yang sudah dikerjakan dan berlevel sama diutamakan.
- Jika contohnya belum pernah dikerjakan, membukanya membuat poin soal itu hangus (diberi peringatan).
- Ada tautan ke 5 soal latihan lain di topik yang sama.

**US-4.6 ⬜ Sebaran kunci jawaban merata**
Sebagai peserta, saya ingin kunci jawaban tersebar merata di A–E, agar tidak bisa menebak dari pola.
- Saat ini kunci menumpuk di B dan C (74 dari 109 soal).

**US-4.3 ⬜ Melaporkan soal yang keliru**
Sebagai peserta, saya ingin menandai soal yang kunci atau pembahasannya saya anggap salah, agar pengelola bisa memeriksanya.

---

## Epic 5: Data & akun

**US-5.1 ⬜ Ekspor dan impor progres**
Sebagai peserta, saya ingin mengekspor progres ke file dan mengimpornya di perangkat lain, agar progres tidak hilang saat ganti browser atau HP.

**US-5.2 ⬜ Integrasi data tryout menuju-asn**
Sebagai peserta yang juga ikut tryout di platform menuju-asn, saya ingin sub-kategori terlemah saya dari sana muncul sebagai rekomendasi topik di Arena, agar latihan langsung menyasar kelemahan.

---

## Catatan teknis
- Semua berjalan di browser tanpa backend. Bank soal dibaca dari `latihan-tiu/data/bank-soal.json`, sedangkan progres peserta tersimpan di `localStorage` (`roadmap-tiu-v1` dan `arena-tiu-v1`).
- Roadmap hanya bisa membaca progres Arena jika keduanya dibuka dari alamat yang sama, misalnya keduanya lewat `http://localhost:<port>/`. Jika dibuka dengan klik dua kali, tautan tetap berfungsi, tapi progres Arena bisa tidak terbaca.
