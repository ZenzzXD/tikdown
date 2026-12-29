<div align="center">

# 🎵 TikDown

**Download video TikTok tanpa watermark, langsung dari browser.**

Tempel tautan, klik unduh, selesai. Tanpa ribet, tanpa install aplikasi.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-tikdown--one.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://tikdown-one.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js%2014-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React%2018-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

</div>

---

## ✨ Fitur

- 🚫💧 **Tanpa watermark** — video bersih, siap dibagikan ulang
- ⚡ **Cepat & simpel** — cukup tempel URL TikTok, satu klik langsung unduh
- 🖼️ **Pratinjau lengkap** — cover, avatar & username kreator, caption, plus statistik likes, komentar, shares, dan views
- 🎞️ **Animasi halus** — antarmuka gelap modern dengan transisi Framer Motion dan ikon Lucide
- 🛡️ **Proteksi CSRF** — setiap permintaan divalidasi token CSRF (cookie httpOnly + header, perbandingan timing-safe)
- 📱 **Responsif** — nyaman dibuka dari HP maupun desktop
- 🆓 **Gratis** — tanpa daftar, tanpa login

## 🖥️ Demo

Coba langsung di **[tikdown-one.vercel.app](https://tikdown-one.vercel.app)**

1. Salin tautan video TikTok yang mau diunduh
2. Tempel tautannya di kolom yang tersedia
3. Klik tombol unduh, lalu unduh videonya dari kartu hasil

## 🛠️ Tech Stack

| Bagian | Teknologi |
| --- | --- |
| Framework | [Next.js 14](https://nextjs.org) (App Router) |
| UI | [React 18](https://react.dev), [Tailwind CSS 3](https://tailwindcss.com), [Framer Motion](https://www.framer.com/motion/), [Lucide](https://lucide.dev) |
| Bahasa | JavaScript |
| Data video | API pihak ketiga [tikwm.com](https://www.tikwm.com) |
| Deploy | [Vercel](https://vercel.com) |

## 🚀 Menjalankan di Lokal

Pastikan [Node.js](https://nodejs.org) sudah terpasang, lalu:

```bash
# clone repo ini
git clone https://github.com/ZenzzXD/tikdown.git
cd tikdown

# install dependencies
npm install

# jalankan mode development
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

Untuk mode produksi:

```bash
npm run build
npm start
```

Tidak ada environment variable yang perlu diatur.

## 📡 API

| Endpoint | Metode | Keterangan |
| --- | --- | --- |
| `/api/tiktok` | `GET` | Mengambil token CSRF (sekaligus menyetel cookie httpOnly) |
| `/api/tiktok` | `POST` | Body JSON `{ "url": "<url tiktok>" }` + header `x-csrf-token`, mengembalikan info video (id, judul, cover, kreator, statistik, URL video) |
| `/api/download` | `GET` | Proxy unduhan: `?url=<url video>&filename=<nama file>.mp4` |

## 📁 Struktur Project

```text
tikdown/
├── app/
│   ├── api/
│   │   ├── download/route.js   # proxy unduhan video
│   │   └── tiktok/route.js     # ambil info video + token CSRF
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── components/
│   └── HomeClient.js           # seluruh UI satu halaman
├── lib/
│   └── csrf.js                 # buat & validasi token CSRF
├── package.json
└── tailwind.config.js
```

## ⚠️ Catatan

- TikDown hanya alat bantu mengunduh. Hak cipta video tetap milik kreator aslinya — gunakan untuk keperluan pribadi dan jangan mengklaim karya orang lain sebagai karya sendiri.
- Ketersediaan dan kualitas video mengikuti data dari API pihak ketiga (tikwm.com), jadi bisa berubah sewaktu-waktu.

---

<div align="center">

Dibuat oleh **[ZenzzXD](https://github.com/ZenzzXD)**

⭐ Kalau project ini ngebantu, kasih star ya!

</div>
