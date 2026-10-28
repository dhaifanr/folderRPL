-- ==============================================================================
-- DOKUMENTASI PROYEK PERANGKAT LUNAK TADA! (Tanggap Sumedang)
-- SKEMA BASIS DATA SUPABASE (POSTGRESQL) BERDASARKAN DOKUMEN REVISI 3.0
-- Poin Acuan:
-- - 1.6 Data Requirements (DATA-001 s/d DATA-010)
-- - 2.4 Database Design / ERD (2.4.1 s/d 2.4.4)
-- ==============================================================================

-- 1. TABEL WILAYAH (Point 2.4.3.2 / DATA-008)
CREATE TABLE IF NOT EXISTS public.wilayah (
  id_wilayah BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama_wilayah VARCHAR(100) NOT NULL UNIQUE
);

-- 2. TABEL UNIT LAYANAN (Point 2.4.3.3 / DATA-009)
CREATE TABLE IF NOT EXISTS public.unit_layanan (
  id_unit_layanan BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama_unit VARCHAR(100) NOT NULL,
  id_wilayah BIGINT REFERENCES public.wilayah(id_wilayah) ON DELETE SET NULL,
  id_pimpinan BIGINT,      -- FK ke pengguna (diberi constraint setelah tabel pengguna dibuat)
  id_koordinator BIGINT    -- FK ke pengguna
);

-- 3. TABEL PENGGUNA (Point 2.4.3.1 / DATA-001)
CREATE TABLE IF NOT EXISTS public.pengguna (
  id_pengguna BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- Integrasi Supabase Auth
  nama VARCHAR(100) NOT NULL,
  surel VARCHAR(100) NOT NULL UNIQUE,
  nomor_telepon VARCHAR(20),
  kata_sandi_tersandi VARCHAR(255),
  peran VARCHAR(30) NOT NULL DEFAULT 'warga' 
    CHECK (peran IN ('warga', 'petugas', 'pimpinan', 'administrator')),
  status_akun VARCHAR(20) NOT NULL DEFAULT 'aktif' 
    CHECK (status_akun IN ('aktif', 'nonaktif')),
  kategori_rentan VARCHAR(30) 
    CHECK (kategori_rentan IN ('lansia', 'anak', 'ibu_hamil') OR kategori_rentan IS NULL),
  id_unit_layanan BIGINT REFERENCES public.unit_layanan(id_unit_layanan) ON DELETE SET NULL,
  tanggal_daftar TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tambahkan foreign key circular dari unit_layanan ke pengguna
ALTER TABLE public.unit_layanan
  ADD CONSTRAINT fk_unit_pimpinan FOREIGN KEY (id_pimpinan) REFERENCES public.pengguna(id_pengguna) ON DELETE SET NULL,
  ADD CONSTRAINT fk_unit_koordinator FOREIGN KEY (id_koordinator) REFERENCES public.pengguna(id_pengguna) ON DELETE SET NULL;

-- 4. TABEL KATEGORI LAPORAN (Point 2.4.3.4 / DATA-005)
CREATE TABLE IF NOT EXISTS public.kategori_laporan (
  id_kategori BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_kategori_induk BIGINT REFERENCES public.kategori_laporan(id_kategori) ON DELETE CASCADE,
  nama_kategori VARCHAR(100) NOT NULL,
  batas_waktu_sla_jam INT CHECK (batas_waktu_sla_jam >= 1 OR batas_waktu_sla_jam IS NULL)
);

-- 5. TABEL LAPORAN (Point 2.4.3.5 / DATA-002)
CREATE TABLE IF NOT EXISTS public.laporan (
  id_laporan BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_pelapor BIGINT NOT NULL REFERENCES public.pengguna(id_pengguna) ON DELETE RESTRICT,
  id_petugas BIGINT REFERENCES public.pengguna(id_pengguna) ON DELETE SET NULL,
  id_pimpinan BIGINT REFERENCES public.pengguna(id_pengguna) ON DELETE SET NULL,
  id_kategori BIGINT NOT NULL REFERENCES public.kategori_laporan(id_kategori) ON DELETE RESTRICT,
  id_wilayah BIGINT NOT NULL REFERENCES public.wilayah(id_wilayah) ON DELETE RESTRICT,
  judul VARCHAR(150) NOT NULL,
  deskripsi TEXT NOT NULL,
  latitude DECIMAL(10, 7) NOT NULL CHECK (latitude >= -90 AND latitude <= 90),
  longitude DECIMAL(10, 7) NOT NULL CHECK (longitude >= -180 AND longitude <= 180),
  alamat_deskriptif VARCHAR(255),
  status VARCHAR(30) NOT NULL DEFAULT 'menunggu_verifikasi' 
    CHECK (status IN ('menunggu_verifikasi', 'diproses', 'ditangani', 'tereskalasi', 'ditolak', 'selesai')),
  tanggal_lapor TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  tenggat_sla TIMESTAMPTZ NOT NULL,
  is_anonim BOOLEAN NOT NULL DEFAULT FALSE,
  waktu_verifikasi TIMESTAMPTZ,
  id_verifikator BIGINT REFERENCES public.pengguna(id_pengguna) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ, -- Soft delete moderasi
  alasan_moderasi VARCHAR(255)
);

-- 6. TABEL LAMPIRAN LAPORAN (Point 2.4.3.6 / DATA-003)
CREATE TABLE IF NOT EXISTS public.lampiran_laporan (
  id_lampiran BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_laporan BIGINT NOT NULL REFERENCES public.laporan(id_laporan) ON DELETE CASCADE,
  jenis_lampiran VARCHAR(30) NOT NULL 
    CHECK (jenis_lampiran IN ('bukti_awal', 'bukti_tindak_lanjut')),
  nama_berkas VARCHAR(255) NOT NULL,
  path_berkas VARCHAR(255) NOT NULL,
  ukuran INT NOT NULL CHECK (ukuran <= 5242880), -- Maksimum 5 MB per foto
  waktu_unggah TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. TABEL RIWAYAT STATUS (Point 2.4.3.7 / DATA-004)
CREATE TABLE IF NOT EXISTS public.riwayat_status (
  id_riwayat BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_laporan BIGINT NOT NULL REFERENCES public.laporan(id_laporan) ON DELETE CASCADE,
  status_lama VARCHAR(30),
  status_baru VARCHAR(30) NOT NULL,
  id_pelaku BIGINT REFERENCES public.pengguna(id_pengguna) ON DELETE SET NULL, -- NULL jika tindakan sistem/scheduler
  catatan TEXT,
  is_publik BOOLEAN NOT NULL DEFAULT FALSE,
  waktu_perubahan TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. TABEL PENILAIAN KEPUASAN (Point 2.4.3.8 / DATA-006)
CREATE TABLE IF NOT EXISTS public.penilaian_kepuasan (
  id_penilaian BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_laporan BIGINT NOT NULL UNIQUE REFERENCES public.laporan(id_laporan) ON DELETE CASCADE,
  id_pelapor BIGINT NOT NULL REFERENCES public.pengguna(id_pengguna) ON DELETE RESTRICT,
  rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  ulasan TEXT,
  waktu_penilaian TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. TABEL PERIODE SLA (Point 2.4.3.9 / DATA-010)
CREATE TABLE IF NOT EXISTS public.periode_sla (
  id_periode_sla BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_laporan BIGINT NOT NULL REFERENCES public.laporan(id_laporan) ON DELETE CASCADE,
  urutan_periode INT NOT NULL CHECK (urutan_periode >= 1),
  jenis_periode VARCHAR(30) NOT NULL 
    CHECK (jenis_periode IN ('awal', 'tindak_lanjut', 'perbaikan')),
  waktu_mulai TIMESTAMPTZ NOT NULL,
  durasi_sla_jam DECIMAL(10, 2) NOT NULL CHECK (durasi_sla_jam > 0),
  tenggat TIMESTAMPTZ NOT NULL,
  waktu_akhir TIMESTAMPTZ,
  waktu_eskalasi TIMESTAMPTZ,
  id_penetap BIGINT REFERENCES public.pengguna(id_pengguna) ON DELETE SET NULL,
  alasan VARCHAR(255),
  CONSTRAINT uq_laporan_urutan_periode UNIQUE (id_laporan, urutan_periode)
);

-- 10. TABEL NOTIFIKASI (Point 2.4.3.10 / DATA-007)
CREATE TABLE IF NOT EXISTS public.notifikasi (
  id_notifikasi BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_penerima BIGINT NOT NULL REFERENCES public.pengguna(id_pengguna) ON DELETE CASCADE,
  id_laporan BIGINT NOT NULL REFERENCES public.laporan(id_laporan) ON DELETE CASCADE,
  id_periode_sla BIGINT REFERENCES public.periode_sla(id_periode_sla) ON DELETE CASCADE,
  jenis VARCHAR(30) NOT NULL 
    CHECK (jenis IN ('peringatan_sla', 'eskalasi', 'penolakan', 'konfirmasi_diminta', 'konfirmasi_ditolak', 'penugasan')),
  isi VARCHAR(255) NOT NULL,
  waktu_kirim TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sudah_dibaca BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT uq_notifikasi_sla UNIQUE (id_laporan, id_periode_sla, jenis, id_penerima)
);

-- ==============================================================================
-- INDEKS PERFORMA & KEBUTUHAN QUERY (Point 2.4.4 / NFR-004)
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_laporan_status_tenggat ON public.laporan(status, tenggat_sla);
CREATE INDEX IF NOT EXISTS idx_laporan_pelapor_tanggal ON public.laporan(id_pelapor, tanggal_lapor);
CREATE INDEX IF NOT EXISTS idx_laporan_petugas_status ON public.laporan(id_petugas, status);
CREATE INDEX IF NOT EXISTS idx_laporan_wilayah_kategori ON public.laporan(id_wilayah, id_kategori);
CREATE INDEX IF NOT EXISTS idx_periode_sla_laporan_akhir ON public.periode_sla(id_laporan, waktu_akhir);
CREATE INDEX IF NOT EXISTS idx_riwayat_laporan_perubahan ON public.riwayat_status(id_laporan, waktu_perubahan);
CREATE INDEX IF NOT EXISTS idx_notifikasi_penerima_status ON public.notifikasi(id_penerima, sudah_dibaca, waktu_kirim);

-- ==============================================================================
-- DATA AWAL PILOT SUMEDANG & JATINANGOR (Point 1.3 Scope & Batasan)
-- ==============================================================================
INSERT INTO public.wilayah (nama_wilayah) VALUES
('Jatinangor'),
('Cimanggung'),
('Tanjungsari')
ON CONFLICT (nama_wilayah) DO NOTHING;

-- Kategori Utama (Point 2.4.3.4: Induk kosong dari batas_waktu_sla_jam)
INSERT INTO public.kategori_laporan (nama_kategori, batas_waktu_sla_jam) VALUES
('Infrastruktur Jalan & Jembatan', NULL),
('Penerangan Jalan Umum', NULL),
('Kebersihan & Persampahan', NULL),
('Saluran Air & Drainase', NULL);

-- Subkategori Ber-SLA (Point 2.4.3.4: Subkategori wajib memiliki batas waktu SLA >= 1 jam)
INSERT INTO public.kategori_laporan (id_kategori_induk, nama_kategori, batas_waktu_sla_jam) VALUES
(1, 'Jalan Berlubang / Rusak', 24),
(1, 'Jembatan Rusak', 72),
(2, 'Lampu Jalan Mati', 48),
(3, 'Sampah Menumpuk Liar', 24),
(4, 'Drainase Tersumbat / Banjir', 24);

