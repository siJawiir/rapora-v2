# Raport Digital v2

Platform raport digital & sistem informasi akademik universal berstandar pendidikan Indonesia untuk **PAUD/TK/RA, SD/MI, SMP/MTs, SMA/MA, SMK/MAK, dan Paket A/B/C**.

## Fitur Inti & Arsitektur

- **Universal & Multi-Kurikulum:** Mendukung Kurikulum Nasional (Permendikdasmen 13/2025 — TP/CP/KKTP, 8 Dimensi Profil Lulusan, 7 Kebiasaan Anak Indonesia Hebat), Madrasah Kemenag (KMA 450/2024 — 5 Mapel PAI + Bahasa Arab + P5RA), serta **Kurikulum 2013** (KI-1/KI-2 Sikap, KI-3 Pengetahuan, KI-4 Keterampilan, KKM & KD).
- **Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript strict, Prisma 7 (`@prisma/adapter-pg` + PostgreSQL), Better Auth, Tailwind CSS 4, `next-safe-action`, AI SDK 6 + DeepSeek, Cloudflare R2, dan layanan PDF `PDF_SERVICE_URL`.
- **Keamanan & Privasi:** Otorisasi *deny-by-default* berbasis peran + konteks penugasan (Admin akses penuh teraudit), enkripsi AES-256-GCM untuk NIK & catatan BK, pseudonimisasi PII sebelum dikirim ke AI, serta verifikasi QR untuk rapor terbit.
- **Siap Multi-Tenant & Migrasi v1:** Seluruh tabel mendukung `schoolId` dan tersedia skrip migrasi `scripts/migrate-v1/index.ts`.

## Memulai

1. Salin `.env.example` menjadi `.env` dan lengkapi variabel `DATABASE_URL`, `BETTER_AUTH_SECRET`, `DATA_ENCRYPTION_KEY`, `DEEPSEEK_API_KEY`, dan kredensial R2/PDF.
2. Jalankan perintah berikut:

```bash
bun install
bun run db:generate
bun run db:migrate
bun run db:seed
bun run dev
```

3. Jalankan pengujian & validasi:

```bash
bun run test
bun run typecheck
bun run lint
```
