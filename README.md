# Tada! · Tanggap Sumedang

Aplikasi pelaporan pengaduan masyarakat Kabupaten Sumedang berbasis web untuk melaporkan masalah fasilitas publik (infrastruktur jalan, penerangan jalan, kebersihan/sampah, dan drainase) dengan pemantauan batas waktu penanganan (**SLA**) secara transparan hingga tuntas.

---

## Tech Stack

| Lapisan | Teknologi |
| :--- | :--- |
| **Framework & Runtime** | Next.js `16.3.8` (App Router, Server Components, Turbopack) |
| **UI Library & Bahasa** | React `19.2.8`, TypeScript `5` |
| **Styling & Font** | Tailwind CSS `v4`, `Plus Jakarta Sans` & `Geist Mono` (`next/font/google`) |
| **Basis Data** | Supabase (PostgreSQL) via `@supabase/supabase-js ^2.118.0` |
| **Peta Interaktif** | Leaflet `1.9.4` + OpenStreetMap |
| **Autentikasi & Sesi** | Password hashing `scrypt` (`node:crypto`) + cookie sesi `httpOnly` (`tada_session`) |
| **Hosting & Deployment** | GitHub + Vercel + Supabase |

---

## Struktur Proyek

```text
folderRPL/
├── public/assets/              # Aset gambar (WebP) & ikon SVG lokal
├── supabase-schema.sql         # Skema tabel, relasi, constraint, & indeks PostgreSQL
├── next.config.ts              # Konfigurasi Next.js (AVIF/WebP, devIndicators)
├── .env.example                # Contoh variabel lingkungan Supabase
└── src/
    ├── app/
    │   ├── page.tsx            # Beranda publik + 5 laporan terbaru (LIFO stack)
    │   ├── petaLaporan/        # Peta sebaran penuh, filter, grafik & statistik publik
    │   ├── login/ & register/  # Autentikasi pengguna
    │   ├── buatLaporan/        # Form buat laporan + pemilih titik peta + kompresi foto
    │   ├── laporanSaya/        # Daftar laporan milik warga
    │   ├── detailLaporan/      # Detail laporan, konfirmasi hasil, & penilaian kepuasan
    │   ├── notifikasi/         # Kotak masuk notifikasi warga
    │   ├── profil/             # Pengaturan profil & kategori rentan warga
    │   ├── antreanVerifikasi/  # Antrean verifikasi petugas koordinator
    │   ├── verifikasiLaporan/  # Panel terima/disposisi atau tolak laporan
    │   ├── laporanTugas/       # Daftar tugas petugas lapangan
    │   ├── tindakLanjut/       # Update progres & kirim bukti hasil penanganan
    │   ├── registrasiBerbantuan/ # Pendaftaran/pelaporan berbantuan oleh petugas
    │   ├── laporanTereskalasi/ # Daftar laporan lewat tenggat (otomatis tereskalasi)
    │   ├── tugaskanUlang/      # Penugasan ulang petugas & tenggat SLA baru oleh pimpinan
    │   ├── rekapitulasi/       # Dashboard rekap kinerja unit, grafik, & unduh CSV
    │   ├── kategoriSla/        # Kelola kategori, subkategori, & batas waktu SLA
    │   ├── akunPengguna/       # Kelola akun pengguna, peran, unit, & status aktif
    │   ├── unitLayanan/        # Kelola unit layanan kecamatan/kabupaten
    │   ├── wilayah/            # Kelola daftar kecamatan
    │   ├── moderasi/           # Moderasi konten laporan (soft delete + alasan)
    │   └── api/                # Route Handlers REST API (auth, laporan, petugas, pimpinan, admin)
    ├── components/             # Komponen UI (Header per peran, PetaSebaran, PetaPicker, ModalPopUp, dll.)
    └── lib/                    # Helper Supabase, cache data publik, & otorisasi per peran
```

---

## Alur Penggunaan & Peran Pengguna

### Alur Status Laporan

```mermaid
flowchart LR
    A["Kirim Laporan<br/>(menunggu_verifikasi)"] -->|"Diterima & Disposisi<br/>Petugas Koordinator"| B["Diproses<br/>(diproses)"]
    A -->|"Ditolak"| X["Ditolak<br/>(ditolak)"]
    B -->|"Kirim Bukti Hasil<br/>Petugas Lapangan"| C["Menunggu Konfirmasi<br/>(ditangani)"]
    A -->|"Lewat Tenggat SLA"| E["Tereskalasi<br/>(tereskalasi)"]
    B -->|"Lewat Tenggat SLA"| E
    E -->|"Tugaskan Ulang<br/>Pimpinan"| B
    C -->|"Pelapor Setuju"| D["Selesai<br/>(selesai)"]
    C -->|"Pelapor Tolak<br/>(Periode SLA Perbaikan)"| B
```

### 1. Publik / Tamu (Belum Masuk)
- **Beranda (`/`)**: Melihat metrik ringkasan laporan kabupaten, alur kerja 4 langkah, dan peta 5 laporan terbaru.
- **Peta & Statistik (`/petaLaporan`)**: Melihat seluruh titik sebaran laporan, filter kecamatan/kategori/status, grafik kategori, dan rekap per kecamatan tanpa mengekspos data pribadi pelapor.

### 2. Warga / Pelapor (`peran: "warga"`)
- Masuk diarahkan ke **`/laporanSaya`**.
- **Buat Laporan (`/buatLaporan`)**: Mengisi judul, kategori & subkategori (SLA otomatis mengikuti kategori), deskripsi, menandai koordinat di peta Leaflet, mengunggah foto (dikompresi otomatis di browser), serta memilih opsi anonim.
- **Laporan Saya (`/laporanSaya`)** & **Detail Laporan (`/detailLaporan`)**: Memantau progres, melihat riwayat, mengonfirmasi hasil saat status `Menunggu Konfirmasi` (**Sesuai** → `Selesai`, atau **Tidak Sesuai** → kembali `Diproses`), serta memberi rating kepuasan 1–5 bintang.
- **Notifikasi (`/notifikasi`)**: Melihat pemberitahuan konfirmasi atau penolakan laporan dan menandai sudah dibaca.
- **Profil (`/profil`)**: Mengubah nama, nomor telepon, dan status kelompok rentan (`lansia`, `anak`, `ibu_hamil`).

### 3. Petugas (`peran: "petugas"`)
- Masuk diarahkan ke **`/antreanVerifikasi`**.
- **Antrean Verifikasi (`/antreanVerifikasi`) & Verifikasi Laporan (`/verifikasiLaporan`)**: Koordinator unit melihat laporan masuk di wilayahnya (atau seluruh wilayah jika unit tingkat kabupaten), lalu meneruskan ke petugas pelaksana atau menolak dengan alasan.
- **Laporan Tugas (`/laporanTugas`) & Tindak Lanjut (`/tindakLanjut`)**: Petugas lapangan mencatat progres pengerjaan (*tidak memperpanjang tenggat*) dan mengirim foto bukti + catatan hasil saat selesai.
- **Registrasi Berbantuan (`/registrasiBerbantuan`)**: Membantu warga yang membutuhkan pendampingan untuk mendaftar atau melapor.

### 4. Pimpinan (`peran: "pimpinan"`)
- Masuk diarahkan ke **`/laporanTereskalasi`**.
- **Laporan Tereskalasi (`/laporanTereskalasi`)**: Sistem otomatis memindahkan laporan aktif yang melewati `tenggat_sla` ke status `tereskalasi` dan mencatatnya di riwayat & periode SLA.
- **Tugaskan Ulang (`/tugaskanUlang`)**: Meninjau histori periode SLA lama lalu menetapkan petugas baru, tenggat baru, dan alasan penugasan ulang.
- **Rekapitulasi (`/rekapitulasi`)**: Memantau metrik kinerja, grafik laporan per kategori, grafik keterlambatan mingguan, tabel ringkasan, dan fitur **Unduh CSV**.

### 5. Administrator (`peran: "administrator"`)
- Masuk diarahkan ke **`/kategoriSla`**.
- **Kategori & SLA (`/kategoriSla`)**: Mengelola kategori utama, subkategori, dan durasi batas waktu SLA (jam).
- **Akun Pengguna (`/akunPengguna`)**: Menambah akun petugas/pimpinan/admin, mengubah peran & unit layanan, serta mengaktifkan/menonaktifkan akun.
- **Unit Layanan (`/unitLayanan`)**: Mengatur unit kecamatan maupun kabupaten beserta pimpinan dan koordinatornya.
- **Wilayah (`/wilayah`)**: Menambah, mengubah, dan menghapus wilayah kecamatan (terproteksi jika sudah terpakai laporan/unit).
- **Moderasi Laporan (`/moderasi`)**: Menyembunyikan laporan dari tampilan publik (*soft delete* via `deleted_at`) wajib disertai alasan moderasi, atau menampilkannya kembali.

---

## Skema Basis Data

Skema lengkap tersedia pada [`supabase-schema.sql`](supabase-schema.sql) dan mencakup 10 tabel utama:
1. `wilayah`
2. `unit_layanan`
3. `pengguna`
4. `kategori_laporan`
5. `laporan`
6. `lampiran_laporan`
7. `riwayat_status`
8. `penilaian_kepuasan`
9. `periode_sla`
10. `notifikasi`

---

## Menjalankan Secara Lokal

1. **Instal dependensi**:
   ```bash
   npm install
   ```
2. **Siapkan variabel lingkungan**:
   Salin `.env.example` menjadi `.env.local` lalu isi dengan kredensial proyek Supabase Anda:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-id>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-public-key>
   ```
3. **Siapkan database Supabase**:
   Jalankan seluruh isi [`supabase-schema.sql`](supabase-schema.sql) pada **SQL Editor** di dashboard Supabase.
4. **Jalankan server pengembangan** atau **produksi lokal**:
   ```bash
   # Mode development
   npm run dev

   # Mode production (disarankan untuk uji performa)
   npm run build
   npm start
   ```
   Buka `http://localhost:3000`.

---

## Panduan Deployment (GitHub + Vercel + Supabase)

1. **Push kode ke GitHub**:
   Pastikan `.env.local` tidak ikut ter-commit (sudah diabaikan di `.gitignore`):
   ```bash
   git add .
   git commit -m "chore: siap deploy"
   git push origin main
   ```
2. **Import proyek di Vercel**:
   - Masuk ke [vercel.com](https://vercel.com/) → **Add New Project** → pilih repositori GitHub proyek ini.
   - Biarkan **Framework Preset** (`Next.js`), **Build Command** (`next build`), dan **Output Directory** (`.next`) pada pengaturan bawaan.
3. **Tambahkan Environment Variables di Vercel**:
   Masuk ke **Project Settings → Environment Variables**, lalu tambahkan untuk *Production*, *Preview*, dan *Development*:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. **Optimasi Region (Disarankan)**:
   - Pastikan region database **Supabase** berada di **Singapore (`ap-southeast-1`)**.
   - Atur **Functions Region** di **Vercel → Project Settings → Functions** ke **Singapore (`sin1`)** agar latensi query database minimal.
5. **Deploy**:
   Klik **Deploy**. Setiap *push* berikutnya ke branch `main` akan otomatis memicu deployment baru di Vercel.
