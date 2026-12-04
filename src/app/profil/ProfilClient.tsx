"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import HeaderWarga from "@/components/HeaderWarga";
import Tombol from "@/components/Tombol";
import ModalPopUp from "@/components/ModalPopUp";

type ProfilProps = {
  idPengguna?: number;
  initialNama: string;
  initialSurel: string;
  initialTelepon: string;
  initialPeran: string;
  initialKategoriRentan: string;
};

export default function ProfilClient({
  idPengguna,
  initialNama,
  initialSurel,
  initialTelepon,
  initialPeran,
  initialKategoriRentan,
}: ProfilProps) {
  const router = useRouter();
  const [nama, setNama] = useState(initialNama);
  const [nomorTelepon, setNomorTelepon] = useState(initialTelepon);
  const [kategoriRentan, setKategoriRentan] = useState(initialKategoriRentan);
  const [memproses, setMemproses] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [popUpTersimpan, setPopUpTersimpan] = useState(false);

  async function handleSimpanProfil(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!nama.trim()) {
      setErrorMsg("Nama lengkap wajib diisi.");
      return;
    }

    setMemproses(true);
    try {
      const res = await fetch("/api/profil", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_pengguna: idPengguna,
          nama: nama.trim(),
          nomor_telepon: nomorTelepon.trim(),
          kategori_rentan: kategoriRentan || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Gagal menyimpan perubahan profil.");
      }

      setPopUpTersimpan(true);
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat menyimpan profil.");
    } finally {
      setMemproses(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-brand-lembut)]">
      {/* Header Warga */}
      <HeaderWarga menuAktif="profil" nama={nama} peran={initialPeran} />

      {/* Pop-up 2.6 · Profil tersimpan (Figma node 151:7100) */}
      <ModalPopUp
        terbuka={popUpTersimpan}
        tipe="profil_tersimpan"
        onTutup={() => setPopUpTersimpan(false)}
        onKonfirmasiUtama={() => setPopUpTersimpan(false)}
      />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-[24px] px-6 pb-[48px] pt-[32px] lg:px-[80px]">
        {/* Breadcrumb Navigasi */}
        <nav
          aria-label="Navigasi rekam jejak"
          className="flex items-center gap-[8px] text-[14px] leading-[20px]"
        >
          <Link
            href="/laporanSaya"
            className="font-medium text-[var(--brand-500)] transition-colors hover:underline"
          >
            Laporan saya
          </Link>
          <span className="text-[var(--teks-sekunder)]">/</span>
          <span className="font-semibold text-[var(--teks-utama)]">
            Profil saya
          </span>
        </nav>

        <h1 className="text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
          Pengaturan profil
        </h1>

        <div className="flex w-full flex-col items-start gap-[24px] lg:flex-row">
          {/* Form Pengaturan Profil */}
          <form
            onSubmit={handleSimpanProfil}
            className="flex w-full flex-1 flex-col gap-[24px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 shadow-sm sm:p-8"
          >
            {errorMsg && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col gap-[16px]">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Informasi akun warga
              </h2>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="profil-nama"
                  className="text-[14px] font-semibold leading-[20px] text-[var(--teks-utama)]"
                >
                  Nama lengkap
                </label>
                <input
                  id="profil-nama"
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="h-[44px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-white px-[14px] text-[15px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="profil-surel"
                  className="text-[14px] font-semibold leading-[20px] text-[var(--teks-utama)]"
                >
                  Alamat surel (Email)
                </label>
                <input
                  id="profil-surel"
                  type="email"
                  value={initialSurel}
                  disabled
                  className="h-[44px] w-full cursor-not-allowed rounded-[10px] border border-[var(--garis-default)] bg-[var(--bg-lembut)] px-[14px] text-[15px] text-[var(--teks-sekunder)]"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="profil-telepon"
                  className="text-[14px] font-semibold leading-[20px] text-[var(--teks-utama)]"
                >
                  Nomor telepon / WhatsApp
                </label>
                <input
                  id="profil-telepon"
                  type="tel"
                  value={nomorTelepon}
                  onChange={(e) => setNomorTelepon(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="h-[44px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-white px-[14px] text-[15px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="profil-rentan"
                  className="text-[14px] font-semibold leading-[20px] text-[var(--teks-utama)]"
                >
                  Kategori kelompok rentan (opsional)
                </label>
                <select
                  id="profil-rentan"
                  value={kategoriRentan}
                  onChange={(e) => setKategoriRentan(e.target.value)}
                  className="h-[44px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-white px-[14px] text-[15px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
                >
                  <option value="">Tidak termasuk kelompok rentan</option>
                  <option value="lansia">Lansia (Lanjut Usia)</option>
                  <option value="ibu_hamil">Ibu Hamil</option>
                  <option value="anak">Anak-anak</option>
                  <option value="disabilitas">Penyandang Disabilitas</option>
                </select>
                <span className="text-[13px] text-[var(--teks-sekunder)]">
                  Laporan dari kelompok rentan dicatat khusus dalam statistik pelayanan inklusif Kabupaten Sumedang.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[var(--garis-default)] pt-4">
              <Tombol href="/laporanSaya" varian="sekunder">
                Batal
              </Tombol>
              <Tombol type="submit" varian="utama" disabled={memproses}>
                {memproses ? "Menyimpan..." : "Simpan perubahan"}
              </Tombol>
            </div>
          </form>

          {/* Kartu Ringkasan Akun */}
          <aside className="flex w-full shrink-0 flex-col gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm lg:w-[360px]">
            <div className="flex items-center gap-4">
              <div className="flex size-14 items-center justify-center rounded-full bg-[var(--brand-500)] text-white">
                <svg
                  className="size-7"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="text-[18px] font-bold text-[var(--teks-utama)]">
                  {nama || "Warga"}
                </span>
                <span className="text-[14px] text-[var(--teks-sekunder)]">
                  Peran: {initialPeran}
                </span>
              </div>
            </div>

            <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
              Data profil Anda digunakan untuk memudahkan koordinasi tindak lanjut laporan pengaduan masyarakat di Kabupaten Sumedang.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
