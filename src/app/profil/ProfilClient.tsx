"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import HeaderWarga from "@/components/HeaderWarga";
import Tombol from "@/components/Tombol";
import ModalPopUp from "@/components/ModalPopUp";
import AtmosphericGlow from "@/components/AtmosphericGlow";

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
  const [modeRamah, setModeRamah] = useState(false);

  useEffect(() => {
    const aktif = localStorage.getItem("tada_mode_ramah") === "1";
    setModeRamah(aktif);
    document.documentElement.classList.toggle("mode-ramah", aktif);
  }, []);

  function toggleModeRamah() {
    const next = !modeRamah;
    setModeRamah(next);
    localStorage.setItem("tada_mode_ramah", next ? "1" : "0");
    document.documentElement.classList.toggle("mode-ramah", next);
  }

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
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      {/* Header Warga */}
      <HeaderWarga menuAktif="profil" nama={nama} peran={initialPeran} />

      {/* Pop-up 2.6 · Profil tersimpan (Figma node 151:7100) */}
      <ModalPopUp
        terbuka={popUpTersimpan}
        tipe="profil_tersimpan"
        onTutup={() => setPopUpTersimpan(false)}
        onKonfirmasiUtama={() => setPopUpTersimpan(false)}
      />

      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-[24px] px-6 pb-[48px] pt-[32px] lg:px-[80px]">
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

          {/* Kartu Ringkasan Akun & Mode Ramah (Figma 519:6367) */}
          <aside className="flex w-full shrink-0 flex-col gap-[20px] rounded-[20px] border border-white/80 bg-white/95 p-[24px] shadow-[0_8px_28px_rgba(15,23,42,0.06)] backdrop-blur-md lg:w-[380px]">
            <div className="flex flex-col gap-3 rounded-[16px] border-2 border-[#0c4a6e] bg-[#eff6ff] p-5">
              <h2 className="text-[20px] font-bold leading-[28px] text-[#0f172a]">
                Mode Ramah
              </h2>
              <p className="text-[14px] leading-[20px] text-[#1e293b]">
                Aktif otomatis untuk lansia, anak-anak, ibu hamil, dan penyandang disabilitas. Dapat dimatikan kapan saja.
              </p>
              <ul className="flex flex-col gap-1.5 text-[14px] font-semibold text-[#0f172a]">
                <li>✓ Teks besar (minimal 20 px)</li>
                <li>✓ Kontras tinggi 7:1</li>
                <li>✓ Satu pertanyaan per langkah</li>
                <li>✓ Tombol besar (minimal 48 px)</li>
                <li>✓ Mendukung pembaca layar</li>
              </ul>
              <button
                type="button"
                onClick={toggleModeRamah}
                aria-pressed={modeRamah}
                className={`mt-1 flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] px-4 text-[16px] font-bold transition-colors ${
                  modeRamah
                    ? "bg-[#0c4a6e] text-white hover:bg-[#075985]"
                    : "border-2 border-[#0c4a6e] bg-white text-[#0c4a6e] hover:bg-blue-100"
                }`}
              >
                {modeRamah ? "Mode Ramah: Aktif" : "Aktifkan Mode Ramah"}
              </button>
            </div>

            <div className="flex items-center gap-4 border-t border-[var(--garis-default)] pt-4">
              <div className="flex size-12 items-center justify-center rounded-full bg-[var(--brand-500)] text-white">
                <svg
                  className="size-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="text-[16px] font-bold text-[var(--teks-utama)]">
                  {nama || "Warga"}
                </span>
                <span className="text-[14px] text-[var(--teks-sekunder)]">
                  Peran: {initialPeran}
                </span>
              </div>
            </div>

            <p className="text-[13px] leading-[18px] text-[var(--teks-sekunder)]">
              Peran dan unit hanya bisa diubah Administrator. Data profil digunakan untuk koordinasi tindak lanjut laporan.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
