# Belajar TIU SKD CPNS

Situs statis untuk belajar TIU (Tes Intelegensia Umum) SKD CPNS:

- **Arena TIU** (`latihan-tiu/`): latihan soal per topik dengan poin, pembahasan terstruktur, video trik, contoh soal serupa, dan simulasi 35 soal.
- **Roadmap 8 minggu** (`roadmap-tiu.html`): checklist belajar yang terhubung ke latihan di Arena.

Soal dibuat untuk latihan mandiri dan bukan soal resmi BKN.

## Menambah atau mengubah soal

Semua soal ada di `latihan-tiu/data/bank-soal.json`. Format setiap field dijelaskan di `catatan` di awal file tersebut dan di `USER-STORIES.md` (US-4.1).

Cek dulu sebelum push:

```bash
node scripts/validasi-soal.js
```

## Deploy

Setiap push ke `main` menjalankan GitHub Actions (`.github/workflows/deploy.yml`):

1. memvalidasi `bank-soal.json`. Jika ada kesalahan, deploy dibatalkan;
2. menerbitkan situs ke GitHub Pages.

## Menjalankan lokal

Aplikasi membaca file JSON, jadi harus dibuka lewat server lokal, bukan dengan klik dua kali. Contoh: `npx serve .` atau `python -m http.server`.
