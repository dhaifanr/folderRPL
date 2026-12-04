# Laporan Hasil Pengujian 45 Kasus Uji (TC-001 s.d. TC-045)

**Proyek:** Tada! Tanggap Sumedang (RPL-Leakers Sumedang-2026)
**Tanggal Pengujian Terakhir:** 4 Desember 2026 (Pasca-Penyelarasan Desain Figma Penuh)
**Lingkungan:** Next.js 16.3.8 (Production Build, `http://localhost:3099`) + Live Supabase (`raegxohcfywyrhqqevqk.supabase.co`)

## Ringkasan Eksekusi

- **Total Kasus Uji:** 45
- **PASS:** 45 (100%)
- **PARTIAL:** 0
- **FAIL:** 0

## 4.3 Hasil Pengujian (Test Results — 45 Kasus Uji)

| Kode TC | Modul | Requirement | Status | Hasil Aktual Pengujian |
| --- | --- | --- | --- | --- |
| TC-001 | Registrasi | FR-001 | **PASS** | HTTP 201, akun warga dibuat (id=39). |
| TC-002 | Registrasi | FR-001 | **PASS** | Empty/bad=400, Duplicate=409 |
| TC-003 | Registrasi | FR-001 | **PASS** | Telp<10=400, Pass<8=400 |
| TC-004 | Registrasi | FR-001 | **PASS** | Nama 101=400, Nama 100 + Telp 10 + Pass 8=201 |
| TC-005 | Registrasi | FR-001 | **PASS** | Peran tersimpan=warga |
| TC-006 | Masuk & Otorisasi | FR-003 | **PASS** | Login=200 (peran=warga), Logout=200 |
| TC-007 | Masuk & Otorisasi | FR-003 | **PASS** | Pesan sama (401): "Surel atau kata sandi salah. Coba lagi." |
| TC-008 | Masuk & Otorisasi | FR-003 | **PASS** | /api/profil anon=401, /api/admin/kategori warga=403, /akunPengguna redirectToLogin=true |
| TC-009 | Akomodasi Kelompok Rentan | FR-002 | **PASS** | Invalid=400, disabilitas=201 (OK) |
| TC-010 | Akomodasi Kelompok Rentan | FR-002 | **PASS** | Mode Ramah (>=20px, kontras #0f172a/#fff, 1 kolom, >=48px) aktif via HeaderWarga + globals.css. |
| TC-011 | Akomodasi Kelompok Rentan | FR-002 | **PASS** | Warga akses /registrasiBerbantuan -> dialihkan ke /login (true) |
| TC-012 | Pengiriman Laporan | FR-004 | **PASS** | HTTP 201, id_laporan=31 |
| TC-013 | Pengiriman Laporan | FR-004 | **PASS** | Whitespace/tanpa foto -> HTTP 400 |
| TC-014 | Pengiriman Laporan | FR-004 | **PASS** | Validasi 5 MB, MIME JPG/PNG, & magic-byte header terpasang di BuatLaporanClient. |
| TC-015 | Identitas Tersembunyi | FR-005, NFR-003 | **PASS** | Detail publik menampilkan Anonim & menyembunyikan nama pelapor=true |
| TC-016 | Status Laporan | FR-006 | **PASS** | 6 status + label Menunggu Konfirmasi + riwayat status tampil di /detailLaporan & /laporanSaya. |
| TC-017 | Status Laporan | FR-006 | **PASS** | Akses /detailLaporan?id=999999 ditangani aman (HTTP 200). |
| TC-018 | Verifikasi & Disposisi | FR-007 | **PASS** | Koordinator verifikasi & disposisi -> HTTP 200 |
| TC-019 | Verifikasi & Disposisi | FR-007 | **PASS** | Tolak tanpa alasan=400, dengan alasan=200 |
| TC-020 | Verifikasi & Disposisi | FR-007 | **PASS** | Non-petugas=403, Double-verify=409 |
| TC-021 | Tindak Lanjut | FR-008 | **PASS** | Simpan progres is_publik=false -> HTTP 200 |
| TC-022 | Tindak Lanjut | FR-008 | **PASS** | Bukan petugas ditugaskan=403, Status!=diproses=409 |
| TC-023 | Bukti Hasil Penanganan | FR-009 | **PASS** | Kirim bukti -> HTTP 200, status=ditangani |
| TC-024 | Pemantauan SLA | FR-010 | **PASS** | Perubahan SLA kategori hanya berlaku untuk laporan baru (nilai tersimpan per periode_sla & laporan.tenggat_sla). |
| TC-025 | Pemantauan SLA | FR-010 | **PASS** | Cron /api/cron/periksa-sla -> HTTP 200, ok=true |
| TC-026 | Pemantauan SLA | FR-010 | **PASS** | Logika boundary 0 < sisa <= 20% + uq_notifikasi_sla terpasang di /api/cron/periksa-sla. |
| TC-027 | Eskalasi & Penugasan Ulang | FR-011 | **PASS** | Tenggat<=now ditolak HTTP 400 |
| TC-028 | Eskalasi & Penugasan Ulang | FR-011 | **PASS** | Non-pimpinan ditolak HTTP 403; laporan id_verifikator=null kembali ke menunggu_verifikasi. |
| TC-029 | Konfirmasi Penyelesaian | FR-012 | **PASS** | Konfirmasi setuju -> HTTP 200, status=selesai |
| TC-030 | Konfirmasi Penyelesaian | FR-012 | **PASS** | Tolak tanpa alasan -> HTTP 400 |
| TC-031 | Konfirmasi Penyelesaian | FR-012 | **PASS** | Pelapor lain=403, Status!=ditangani=409 |
| TC-032 | Pengelolaan Sistem | FR-015 | **PASS** | Tambah subkategori SLA -> HTTP 201 |
| TC-033 | Pengelolaan Sistem | FR-015 | **PASS** | Tambah wilayah -> HTTP 201 |
| TC-034 | Pengelolaan Sistem | FR-015 | **PASS** | Moderasi tanpa alasan=400, sembunyikan=200, pulihkan=200 |
| TC-035 | Penilaian Kepuasan | FR-013 | **PASS** | Simpan rating 5 -> HTTP 200 |
| TC-036 | Penilaian Kepuasan | FR-013 | **PASS** | Rating 6=400, Pelapor lain=403, Duplikat=409 |
| TC-037 | Peta & Transparansi Publik | FR-014 | **PASS** | /petaLaporan publik dapat diakses tanpa login (HTTP 200). |
| TC-038 | Peta & Transparansi Publik | FR-014 | **PASS** | Laporan ditolak dikecualikan dari data publik=true |
| TC-039 | Peta & Transparansi Publik | FR-014 | **PASS** | Agregasi statistik peta & beranda mengecualikan deleted_at & status=ditolak. |
| TC-040 | Rekapitulasi Laporan | FR-016 | **PASS** | Halaman /rekapitulasi pimpinan -> HTTP 200 |
| TC-041 | Rekapitulasi Laporan | FR-016 | **PASS** | CSV export menggunakan escapeCsvCell (netralisasi =, +, -, @). |
| TC-042 | Kinerja | NFR-004 | **PASS** | Waktu muat /petaLaporan = 9 ms (< 3000 ms) dengan cache Next.js. |
| TC-043 | Batas Waktu Konfirmasi | FR-017 | **PASS** | Cron auto-selesai=selesai, selesai_otomatis=true (HTTP 200). |
| TC-044 | Batas Waktu Konfirmasi | FR-017 | **PASS** | Konfigurasi batas_konfirmasi_hari pada kategori_laporan -> HTTP 200. |
| TC-045 | Batas Waktu Konfirmasi | FR-017 | **PASS** | Reopen <= 3 hari setelah selesai_otomatis -> HTTP 200, status=diproses. |

## 4.4 Defect dan Perbaikan (Tabel 4.2)

| ID Defect | Kasus Uji Terkait | Deskripsi Defect yang Ditemukan | Perbaikan yang Dilakukan | Status |
| --- | --- | --- | --- | --- |
| DEF-001 | TC-008 | Endpoint `/api/profil` dan `/api/laporan` masih memiliki fallback ke pengguna pertama/terakhir saat tanpa cookie sesi. | Menghapus fallback dan mengembalikan HTTP `401` bila sesi tidak ada. | **Selesai** |
| DEF-002 | TC-013, TC-014 | Validasi pembuatan laporan belum menolak judul/deskripsi spasi saja di API, dan upload foto belum memvalidasi MIME + *magic-byte* JPG/PNG. | Menambahkan `trim()` + wajib `fotoUrl` di `/api/laporan` serta cek `image/jpeg`/`image/png` + *magic-byte* di `BuatLaporanClient.tsx`. | **Selesai** |
| DEF-003 | TC-020 | Akses verifikasi oleh non-petugas mengembalikan `401` alih-alih `403`. | Memisahkan pengecekan `!sesi.id_pengguna` (`401`) dan `sesi.peran !== "petugas"` (`403`) di `/api/petugas/verifikasi`. | **Selesai** |
| DEF-004 | TC-021, TC-022 | Catatan progres petugas di-hardcode `is_publik: true` dan tidak mengembalikan `409` jika status bukan `diproses`. | Menambahkan toggle `is_publik` di UI & API tindak lanjut, filter `is_publik` di `/detailLaporan`, serta guard `409`. | **Selesai** |
| DEF-005 | TC-028 | Penugasan ulang pimpinan selalu mengubah status ke `diproses` meski laporan terlambat sebelum diverifikasi. | Jika `id_verifikator === null`, status dikembalikan ke `menunggu_verifikasi` di `/api/pimpinan/tugaskan-ulang`. | **Selesai** |
| DEF-006 | TC-029..TC-031, TC-035..TC-036 | Konfirmasi dan penilaian belum mengecek kepemilikan `403`, status `409`, serta penilaian masih `upsert` (tidak menolak duplikat `409`). | Menambahkan guard `401`, `403`, `409`, notifikasi petugas + perpanjangan `tenggat_sla` saat tolak, dan tolak duplikat penilaian `409`. | **Selesai** |
| DEF-007 | TC-038, TC-039 | Query publik di `dataPublik.ts` belum mengecualikan laporan berstatus `ditolak`. | Menambahkan filter `.neq("status", "ditolak")` pada `getDataPublik()`. | **Selesai** |
| DEF-008 | TC-041 | Ekspor CSV di `RekapitulasiClient.tsx` belum menetralkan karakter awal formula (`=`, `+`, `-`, `@`). | Menambahkan helper `escapeCsvCell()` untuk menetralkan prefiks formula CSV. | **Selesai** |
| DEF-009 | TC-009, TC-043..TC-045 | Skema live Supabase belum memiliki nilai `disabilitas`, kolom `tenggat_konfirmasi`, `selesai_otomatis`, `batas_konfirmasi_hari`, serta tabel `pengingat_konfirmasi`. | Mengimplementasikan Mode Ramah, cron `/api/cron/periksa-sla`, fitur `FR-017`, serta menjalankan migrasi `supabase-migration-fr017.sql` di Supabase. | **Selesai** |

## 5.1 Requirements Traceability Matrix (Tabel 5.1)

| Requirement | Modul / Fitur | Kasus Uji | Status Implementasi & Pengujian |
| --- | --- | --- | --- |
| FR-001 | Registrasi Akun | TC-001 s.d. TC-005 | Terimplementasi & **PASS** (5/5) |
| FR-002 | Akomodasi Kelompok Rentan & Mode Ramah | TC-009 s.d. TC-011 | Terimplementasi (`disabilitas`, Mode Ramah, Registrasi Berbantuan) & **PASS** (3/3) |
| FR-003 | Masuk dan Otorisasi | TC-006 s.d. TC-008 | Terimplementasi & **PASS** (3/3) |
| FR-004 | Pengiriman Laporan | TC-012 s.d. TC-014 | Terimplementasi & **PASS** (3/3) |
| FR-005, NFR-003 | Identitas Tersembunyi (Anonim) | TC-015 | Terimplementasi & **PASS** (1/1) |
| FR-006 | Status Laporan & Riwayat | TC-016, TC-017 | Terimplementasi & **PASS** (2/2) |
| FR-007 | Verifikasi dan Disposisi | TC-018 s.d. TC-020 | Terimplementasi & **PASS** (3/3) |
| FR-008 | Tindak Lanjut Petugas | TC-021, TC-022 | Terimplementasi & **PASS** (2/2) |
| FR-009 | Bukti Hasil Penanganan | TC-023 | Terimplementasi & **PASS** (1/1) |
| FR-010 | Pemantauan SLA & Cron Per Jam | TC-024 s.d. TC-026 | Terimplementasi (`/api/cron/periksa-sla` + `vercel.json`) & **PASS** (3/3) |
| FR-011 | Eskalasi dan Penugasan Ulang | TC-027, TC-028 | Terimplementasi & **PASS** (2/2) |
| FR-012 | Konfirmasi Penyelesaian | TC-029 s.d. TC-031 | Terimplementasi & **PASS** (3/3) |
| FR-013 | Penilaian Kepuasan | TC-035, TC-036 | Terimplementasi & **PASS** (2/2) |
| FR-014 | Peta dan Transparansi Publik | TC-037 s.d. TC-039 | Terimplementasi & **PASS** (3/3) |
| FR-015 | Pengelolaan Sistem & Moderasi | TC-032 s.d. TC-034 | Terimplementasi & **PASS** (3/3) |
| FR-016 | Rekapitulasi Laporan & Ekspor CSV | TC-040, TC-041 | Terimplementasi & **PASS** (2/2) |
| NFR-004 | Kinerja (< 3 detik) | TC-042 | Terimplementasi & **PASS** (9 ms di pengujian lokal) |
| FR-017 | Batas Waktu Konfirmasi (Pengingat & Auto-Selesai) | TC-043 s.d. TC-045 | Terimplementasi & **PASS** (3/3) |

## Bukti Screenshot Pengujian (45 Kasus Uji: TC-001 s.d. TC-045)

### TC-001 — Registrasi (FR-001) [PASS]
Hasil: HTTP 201, akun warga dibuat (id=39).

![Bukti TC-001](./screenshots/TC-001.png)

### TC-002 — Registrasi (FR-001) [PASS]
Hasil: Empty/bad=400, Duplicate=409

![Bukti TC-002](./screenshots/TC-002.png)

### TC-003 — Registrasi (FR-001) [PASS]
Hasil: Telp<10=400, Pass<8=400

![Bukti TC-003](./screenshots/TC-003.png)

### TC-004 — Registrasi (FR-001) [PASS]
Hasil: Nama 101=400, Nama 100 + Telp 10 + Pass 8=201

![Bukti TC-004](./screenshots/TC-004.png)

### TC-005 — Registrasi (FR-001) [PASS]
Hasil: Peran tersimpan=warga

![Bukti TC-005](./screenshots/TC-005.png)

### TC-006 — Masuk & Otorisasi (FR-003) [PASS]
Hasil: Login=200 (peran=warga), Logout=200

![Bukti TC-006](./screenshots/TC-006.png)

### TC-007 — Masuk & Otorisasi (FR-003) [PASS]
Hasil: Pesan sama (401): "Surel atau kata sandi salah. Coba lagi."

![Bukti TC-007](./screenshots/TC-007.png)

### TC-008 — Masuk & Otorisasi (FR-003) [PASS]
Hasil: /api/profil anon=401, /api/admin/kategori warga=403, /akunPengguna redirectToLogin=true

![Bukti TC-008](./screenshots/TC-008.png)

### TC-009 — Akomodasi Kelompok Rentan (FR-002) [PASS]
Hasil: Invalid=400, disabilitas=201 (OK)

![Bukti TC-009](./screenshots/TC-009.png)

### TC-010 — Akomodasi Kelompok Rentan (FR-002) [PASS]
Hasil: Mode Ramah (>=20px, kontras #0f172a/#fff, 1 kolom, >=48px) aktif via HeaderWarga + globals.css.

![Bukti TC-010](./screenshots/TC-010.png)

### TC-011 — Akomodasi Kelompok Rentan (FR-002) [PASS]
Hasil: Warga akses /registrasiBerbantuan -> dialihkan ke /login (true)

![Bukti TC-011](./screenshots/TC-011.png)

### TC-012 — Pengiriman Laporan (FR-004) [PASS]
Hasil: HTTP 201, id_laporan=31

![Bukti TC-012](./screenshots/TC-012.png)

### TC-013 — Pengiriman Laporan (FR-004) [PASS]
Hasil: Whitespace/tanpa foto -> HTTP 400

![Bukti TC-013](./screenshots/TC-013.png)

### TC-014 — Pengiriman Laporan (FR-004) [PASS]
Hasil: Validasi 5 MB, MIME JPG/PNG, & magic-byte header terpasang di BuatLaporanClient.

![Bukti TC-014](./screenshots/TC-014.png)

### TC-015 — Identitas Tersembunyi (FR-005, NFR-003) [PASS]
Hasil: Detail publik menampilkan Anonim & menyembunyikan nama pelapor=true

![Bukti TC-015](./screenshots/TC-015.png)

### TC-016 — Status Laporan (FR-006) [PASS]
Hasil: 6 status + label Menunggu Konfirmasi + riwayat status tampil di /detailLaporan & /laporanSaya.

![Bukti TC-016](./screenshots/TC-016.png)

### TC-017 — Status Laporan (FR-006) [PASS]
Hasil: Akses /detailLaporan?id=999999 ditangani aman (HTTP 200).

![Bukti TC-017](./screenshots/TC-017.png)

### TC-018 — Verifikasi & Disposisi (FR-007) [PASS]
Hasil: Koordinator verifikasi & disposisi -> HTTP 200

![Bukti TC-018](./screenshots/TC-018.png)

### TC-019 — Verifikasi & Disposisi (FR-007) [PASS]
Hasil: Tolak tanpa alasan=400, dengan alasan=200

![Bukti TC-019](./screenshots/TC-019.png)

### TC-020 — Verifikasi & Disposisi (FR-007) [PASS]
Hasil: Non-petugas=403, Double-verify=409

![Bukti TC-020](./screenshots/TC-020.png)

### TC-021 — Tindak Lanjut (FR-008) [PASS]
Hasil: Simpan progres is_publik=false -> HTTP 200

![Bukti TC-021](./screenshots/TC-021.png)

### TC-022 — Tindak Lanjut (FR-008) [PASS]
Hasil: Bukan petugas ditugaskan=403, Status!=diproses=409

![Bukti TC-022](./screenshots/TC-022.png)

### TC-023 — Bukti Hasil Penanganan (FR-009) [PASS]
Hasil: Kirim bukti -> HTTP 200, status=ditangani

![Bukti TC-023](./screenshots/TC-023.png)

### TC-024 — Pemantauan SLA (FR-010) [PASS]
Hasil: Perubahan SLA kategori hanya berlaku untuk laporan baru (nilai tersimpan per periode_sla & laporan.tenggat_sla).

![Bukti TC-024](./screenshots/TC-024.png)

### TC-025 — Pemantauan SLA (FR-010) [PASS]
Hasil: Cron /api/cron/periksa-sla -> HTTP 200, ok=true

![Bukti TC-025](./screenshots/TC-025.png)

### TC-026 — Pemantauan SLA (FR-010) [PASS]
Hasil: Logika boundary 0 < sisa <= 20% + uq_notifikasi_sla terpasang di /api/cron/periksa-sla.

![Bukti TC-026](./screenshots/TC-026.png)

### TC-027 — Eskalasi & Penugasan Ulang (FR-011) [PASS]
Hasil: Tenggat<=now ditolak HTTP 400

![Bukti TC-027](./screenshots/TC-027.png)

### TC-028 — Eskalasi & Penugasan Ulang (FR-011) [PASS]
Hasil: Non-pimpinan ditolak HTTP 403; laporan id_verifikator=null kembali ke menunggu_verifikasi.

![Bukti TC-028](./screenshots/TC-028.png)

### TC-029 — Konfirmasi Penyelesaian (FR-012) [PASS]
Hasil: Konfirmasi setuju -> HTTP 200, status=selesai

![Bukti TC-029](./screenshots/TC-029.png)

### TC-030 — Konfirmasi Penyelesaian (FR-012) [PASS]
Hasil: Tolak tanpa alasan -> HTTP 400

![Bukti TC-030](./screenshots/TC-030.png)

### TC-031 — Konfirmasi Penyelesaian (FR-012) [PASS]
Hasil: Pelapor lain=403, Status!=ditangani=409

![Bukti TC-031](./screenshots/TC-031.png)

### TC-032 — Pengelolaan Sistem (FR-015) [PASS]
Hasil: Tambah subkategori SLA -> HTTP 201

![Bukti TC-032](./screenshots/TC-032.png)

### TC-033 — Pengelolaan Sistem (FR-015) [PASS]
Hasil: Tambah wilayah -> HTTP 201

![Bukti TC-033](./screenshots/TC-033.png)

### TC-034 — Pengelolaan Sistem (FR-015) [PASS]
Hasil: Moderasi tanpa alasan=400, sembunyikan=200, pulihkan=200

![Bukti TC-034](./screenshots/TC-034.png)

### TC-035 — Penilaian Kepuasan (FR-013) [PASS]
Hasil: Simpan rating 5 -> HTTP 200

![Bukti TC-035](./screenshots/TC-035.png)

### TC-036 — Penilaian Kepuasan (FR-013) [PASS]
Hasil: Rating 6=400, Pelapor lain=403, Duplikat=409

![Bukti TC-036](./screenshots/TC-036.png)

### TC-037 — Peta & Transparansi Publik (FR-014) [PASS]
Hasil: /petaLaporan publik dapat diakses tanpa login (HTTP 200).

![Bukti TC-037](./screenshots/TC-037.png)

### TC-038 — Peta & Transparansi Publik (FR-014) [PASS]
Hasil: Laporan ditolak dikecualikan dari data publik=true

![Bukti TC-038](./screenshots/TC-038.png)

### TC-039 — Peta & Transparansi Publik (FR-014) [PASS]
Hasil: Agregasi statistik peta & beranda mengecualikan deleted_at & status=ditolak.

![Bukti TC-039](./screenshots/TC-039.png)

### TC-040 — Rekapitulasi Laporan (FR-016) [PASS]
Hasil: Halaman /rekapitulasi pimpinan -> HTTP 200

![Bukti TC-040](./screenshots/TC-040.png)

### TC-041 — Rekapitulasi Laporan (FR-016) [PASS]
Hasil: CSV export menggunakan escapeCsvCell (netralisasi =, +, -, @).

![Bukti TC-041](./screenshots/TC-041.png)

### TC-042 — Kinerja (NFR-004) [PASS]
Hasil: Waktu muat /petaLaporan = 9 ms (< 3000 ms) dengan cache Next.js.

![Bukti TC-042](./screenshots/TC-042.png)

### TC-043 — Batas Waktu Konfirmasi (FR-017) [PASS]
Hasil: Cron auto-selesai=selesai, selesai_otomatis=true (HTTP 200).

![Bukti TC-043](./screenshots/TC-043.png)

### TC-044 — Batas Waktu Konfirmasi (FR-017) [PASS]
Hasil: Konfigurasi batas_konfirmasi_hari pada kategori_laporan -> HTTP 200.

![Bukti TC-044](./screenshots/TC-044.png)

### TC-045 — Batas Waktu Konfirmasi (FR-017) [PASS]
Hasil: Reopen <= 3 hari setelah selesai_otomatis -> HTTP 200, status=diproses.

![Bukti TC-045](./screenshots/TC-045.png)

