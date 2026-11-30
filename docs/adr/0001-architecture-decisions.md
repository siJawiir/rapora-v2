# ADR-0001: Arsitektur & Keputusan Produk Raport Digital v2

- **Status:** Disetujui
- **Tanggal:** 2026-11-30

## Konteks

Raport v1 dibangun dengan Next.js + Prisma, tetapi memiliki beberapa kendala utama: UX penilaian per siswa yang lambat, 12 menu master terpisah, celah keamanan pada registrasi/API, keterbatasan skala 1–4 hardcoded + prompt AI islami hardcoded, serta belum mendukung monitoring orang tua/siswa, SPMB, kenaikan/kelulusan, madrasah, dan Kurikulum 2013.

## Keputusan

1. **Stack Inti:** Next.js 16 (App Router, Turbopack), React 19, TypeScript strict, Prisma 7 (`@prisma/adapter-pg`, schema multi-file), PostgreSQL.
2. **Deployment & Infrastruktur (Selaras v1):** Vercel, PostgreSQL, Cloudflare R2 (signed URL untuk berkas privat), dan layanan PDF eksternal `PDF_SERVICE_URL`.
3. **Autentikasi & Otorisasi:** Better Auth dengan model RBAC + konteks penugasan (*deny-by-default*). Role `SCHOOL_ADMIN` memiliki akses penuh (`*`) dengan seluruh aksi tercatat di `AuditLog`.
4. **Universal & Multi-Kurikulum:**
   - Mendukung PAUD/TK/RA, SD/MI, SMP/MTs, SMA/MA, SMK/MAK, Paket A/B/C.
   - Mendukung Kurikulum Nasional (Permendikdasmen 13/2025: TP/CP/KKTP, 8 Dimensi Profil Lulusan, 7 Kebiasaan), Madrasah Kemenag (KMA 450/2024: 5 mapel PAI + Bahasa Arab + P5RA), serta Kurikulum 2013 (KI-1/KI-2 sikap, KI-3/KI-4 nilai terpisah, KD, KKM).
   - Mapel adalah data master milik sekolah (diisi awal dari preset, bebas diedit Admin) dengan flag opsional `isHomeroomDefault` untuk memudahkan penugasan guru kelas.
5. **AI Gateway:** AI SDK 6 dengan DeepSeek (`@ai-sdk/deepseek`) sebagai provider default, dilengkapi pseudonimisasi PII, gaya bahasa per sekolah, dan *human-in-the-loop*.
6. **Notifikasi & WhatsApp Gratis:** Menggunakan pola adapter; default 100% gratis (In-App, Web Push, Email Resend free tier, link share `wa.me`), dengan adapter opsional WAHA (open-source) dan WhatsApp Cloud API (free tier 1.000 *service msg*/bln).
7. **Multi-Tenant & Migrasi v1:** Seluruh tabel menyertakan `schoolId` sejak hari pertama. Tersedia skrip migrasi idempoten (`scripts/migrate-v1/index.ts`) untuk memindahkan seluruh data produksi v1.
8. **Roadmap Pasca-MVP:** Siklus Kenaikan/Kelulusan dan SPMB dikerjakan paralel. Modul opsional (Keuangan/SPP, e-learning, perpustakaan) dijadwalkan sebagai pengembangan lanjutan.
