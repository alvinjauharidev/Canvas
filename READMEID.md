# Canvas

> **Tab baru milikmu, didesain ulang.** Dashboard New Tab untuk Chrome bergaya Apple — minimalis, cepat, dan sepenuhnya bisa kamu kustomisasi.

[English](README.md) · [Bahasa Indonesia](READMEID.md)

![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?logo=googlechrome&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS%20v4-06B6D4?logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

---

## Mengapa Canvas?

Sebagian besar ekstensi new tab memaksakan tata letaknya ke kamu. Canvas justru sebaliknya — sebuah kanvas widget drag-and-drop di mana **kamu** yang menentukan isi, posisi, dan tampilannya. Setiap detail, dari blur wallpaper hingga sudut kotak, hanya selangkah saja.

- **Ringan** — tanpa analitik, tanpa akun, hanya izin `storage`.
- **Local-first** — semua data tersimpan di browser. Tidak pernah keluar dari perangkatmu.
- **Tanpa frame kosong** — wallpaper dipaint progresif dan font dimuat non-blocking.

## Fitur

### Widget
| Kategori | Widget |
| --- | --- |
| Umum | Jam, Tanggal, Sapaan, Teks, Kutipan |
| Produktivitas | To-do, Catatan, Pomodoro, Hitung Mundur, Fokus |
| Informasi | Cuaca (Open-Meteo), Jam Dunia |
| Navigasi | Pencarian, Quick Links |
| Media | Mini player YouTube Music |

Semua widget bisa digeser, dipasang, diubah ukurannya, dan dimatikan lewat **Mode Kustomisasi** (tombol `E` atau tombol di pojok kanan atas).

### Latar Belakang
- Galeri wallpaper **Unsplash** pilihan beserta fitur acak
- URL gambar sendiri atau unggah file lokal (otomatis dikompres ≤1920px JPEG)
- Warna solid dan gradien dinamis
- Filter langsung: opasitas, blur, kecerahan, kontras, saturasi, overlay, vignette
- **Koleksi wallpaper** dengan rotasi otomatis (1 jam / 6 jam / 24 jam)

### Tata Letak & Tema
- Grid responsif 12 kolom dengan snapping dan preset: *Minimal, Focus, Productivity, Dashboard, Centered, Cinematic, Editorial, Special*
- Preset tema: *Cupertino, Mono, Dark, Editorial, Glass, Minimal* — plus warna aksen, tipografi, dan radius sudut kustom
- Otomatis menyesuaikan jumlah kolom di layar sempit atau mode split window

### Pencarian & Data
- Penyedia pencarian: Google, Bing, DuckDuckGo, Brave, atau URL kustom sendiri
- **Impor / Ekspor** pengaturan sebagai JSON dengan validasi skema ketat, sanitasi injeksi skrip, dan pratinjau visual sebelum diterapkan

## Mulai Cepat

```bash
# 1. Install dependensi
npm install

# 2. Jalankan server dev (pratinjau web)
npm run dev

# 3. Build produksi → dist/
npm run build
```

### Pasang sebagai ekstensi Chrome

1. Jalankan `npm run build`
2. Buka `chrome://extensions`
3. Aktifkan **Developer mode** (pojok kanan atas)
4. Klik **Load unpacked** dan pilih folder `dist/`
5. Buka tab baru — Canvas langsung mengambil alih

## Struktur Proyek

```
src/
├── components/       # UI bersama (modal, slider, dropdown, kartu)
├── widgets/          # Implementasi widget + registry
├── layout/           # Grid canvas & preset tata letak
├── background/       # Renderer wallpaper (gambar async + fallback gradien)
├── settings/        # Modal pengaturan bergaya Apple
├── storage/          # Persistensi local-first (debounced, synced)
├── import-export/    # Validator skema JSON & helper
├── themes/           # Preset visual
├── hooks/            # useNow, useClock, useAppConfig, useShortcuts
├── utils/            # font, optimasi gambar, defaults
├── types/            # Skema TypeScript
└── pages/newtab/     # Entry aplikasi
```

Lihat [ARCHITECTURE.md](ARCHITECTURE.md) untuk spesifikasi teknis lengkap — model penyimpanan, widget registry, kanal player YouTube yang aman CSP, dan strategi performa.

## Tech Stack

React 18 · TypeScript 5.7 · Vite 6 · Tailwind CSS v4 · react-grid-layout · lucide-react · Open-Meteo

## Roadmap

- [ ] Packaging untuk Firefox & Edge
- [ ] Sinkronisasi antar perangkat via `chrome.storage.sync`
- [ ] Widget tambahan: kalender, pemutar Spotify, bookmarks bar
- [ ] Paket animasi & suara

## Kontribusi

Issue dan PR sangat diterima. Fork, buat branch (`feat/…`, `fix/…`), lalu buka PR.

## Lisensi

MIT © [malvinjauhari](https://github.com/malvinjauhari)
