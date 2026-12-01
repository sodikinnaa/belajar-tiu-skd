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
- Pemetaan: M1 Analogi · M2 Berhitung, Deret · M3 Perbandingan Kuantitatif · M4 Soal Cerita · M5 Silogisme, Analitis · M6 Figural · M7–M8 Simulasi.

**US-1.5 ⬜ Menyelesaikan tugas roadmap otomatis dari Arena**
Sebagai peserta, saya ingin tugas latihan di roadmap tercentang sendiri saat topiknya selesai di Arena, agar tidak mencatat dua kali.
- Contoh: semua soal Deret selesai → tugas "Latihan 50 soal deret" tercentang.

**US-1.6 ⬜ Roadmap menyesuaikan tanggal ujian**
Sebagai *peserta sibuk*, saya ingin memasukkan tanggal ujian, agar roadmap menyesuaikan jumlah minggu dan menampilkan hitung mundur.

---

## Epic 2: Latihan soal per topik (Arena)

**US-2.1 ✅ Memilih topik sesuai kisi-kisi**
Sebagai *peserta pemula*, saya ingin melihat soal dikelompokkan sesuai kisi-kisi TIU, agar saya tahu bagian mana yang sedang saya latih.
- 3 kelompok (Verbal, Numerik, Figural) dan 9 topik.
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
- Isi JSON: `kelompok`, `topik` (dengan kata kunci video `cari`), dan `soal`.
- Field soal: `id`, `topik`, `level`, `judul`, `teks`, `opsi`, `jawab` (indeks, 0 = A), `ringkasan`, serta opsional `konsep`, `langkah` (array), `jebakan`, `tips`, `cari`, `video` (`[{ judul, url }]`).
- Gambar figural ditulis sebagai kode: `[[arrow 45]]`, `[[poly 5]]`, `[[poly 4 penuh]]`, `[[dots 7]]`, `[[corner 2 penuh]]`, `[[kotak]]`, `[[seq arrow 0|arrow 45]]`, `[[pair poly 3|poly 3 penuh|poly 4]]`. Kode yang salah tampil sebagai tanda merah "[gambar? ...]".
- Aplikasi dan roadmap harus dibuka lewat server lokal, karena browser memblokir pembacaan JSON dari `file://`. Jika dibuka dengan klik dua kali, muncul pesan penjelasan.

**US-4.7 ✅ Pembahasan terstruktur**
Sebagai *peserta mengulang*, saya ingin setiap pembahasan punya bagian yang konsisten, agar mudah diikuti.
- Urutan: Ringkasan → Konsep → Langkah penyelesaian (bernomor) → Jebakan di opsi → Cek & tips.
- 106 dari 109 soal sudah memakai format ini. Tiga sisanya (be-3, si-4, si-5) memakai pembahasan panjang dengan tabel.

**US-4.2 ⬜ Bank soal minimal 200 soal**
Sebagai peserta, saya ingin bank soal yang besar, agar simulasi tidak mengulang soal yang sama.
- Target: minimal 20 soal per topik. Saat ini 109 soal (10–14 per topik).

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
