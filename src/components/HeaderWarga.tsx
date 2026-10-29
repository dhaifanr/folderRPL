"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ModalPopUp from "./ModalPopUp";

type HeaderWargaProps = {
  menuAktif?: "laporanSaya" | "buatLaporan" | "profil";
  nama?: string;
  peran?: string;
};

export default function HeaderWarga({
  menuAktif = "laporanSaya",
  nama = "Renadi Wilantara",
  peran = "Warga",
}: HeaderWargaProps) {
  const router = useRouter();
  const [loadingKeluar, setLoadingKeluar] = useState(false);
  const [popUpKeluarTerbuka, setPopUpKeluarTerbuka] = useState(false);

  async function handleKeluar() {
    if (loadingKeluar) return;
    setLoadingKeluar(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } catch {
      // Abaikan error jaringan dan tetap alihkan ke login
    } finally {
      setPopUpKeluarTerbuka(false);
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <>
      {/* Pop-up · Keluar akun (Figma node 135:6444) */}
      <ModalPopUp
        terbuka={popUpKeluarTerbuka}
        tipe="keluar_akun"
        memproses={loadingKeluar}
        onTutup={() => setPopUpKeluarTerbuka(false)}
        onKonfirmasiUtama={() => setPopUpKeluarTerbuka(false)}
        onKonfirmasiSekunder={handleKeluar}
      />

      <header className="w-full shrink-0 border-b border-[var(--garis-default)] bg-[var(--bg-permukaan)]">
        <div className="mx-auto flex h-[64px] w-full max-w-[1440px] items-center justify-between px-6 lg:px-[80px]">
          {/* Sisi Kiri: Logo & Navigasi Warga */}
          <div className="flex h-full items-center gap-[40px]">
          <Link href="/" className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="text-xl font-bold leading-7 text-[var(--brand-500)]">
              Tada!
            </span>
            <span className="hidden text-sm leading-5 text-[var(--teks-sekunder)] sm:inline">
              Tanggap Sumedang
            </span>
          </Link>

          <nav className="flex h-full gap-2">
            <Link
              href="/laporanSaya"
              aria-current={menuAktif === "laporanSaya" ? "page" : undefined}
              className={`flex h-full items-center whitespace-nowrap px-3 text-base leading-6 transition-colors ${
                menuAktif === "laporanSaya"
                  ? "border-b-[3px] border-[var(--brand-500)] font-semibold text-[var(--brand-500)]"
                  : "font-medium text-[var(--teks-sekunder)] hover:text-[var(--teks-utama)]"
              }`}
            >
              Laporan Saya
            </Link>
            <Link
              href="/buatLaporan"
              aria-current={menuAktif === "buatLaporan" ? "page" : undefined}
              className={`flex h-full items-center whitespace-nowrap px-3 text-base leading-6 transition-colors ${
                menuAktif === "buatLaporan"
                  ? "border-b-[3px] border-[var(--brand-500)] font-semibold text-[var(--brand-500)]"
                  : "font-medium text-[var(--teks-sekunder)] hover:text-[var(--teks-utama)]"
              }`}
            >
              Buat Laporan
            </Link>
          </nav>
        </div>

        {/* Sisi Kanan: Lonceng Notifikasi, Profil, & Tombol Keluar */}
        <div className="flex items-center gap-4">
          {/* Tombol Notifikasi */}
          <button
            type="button"
            aria-label="Lihat notifikasi"
            className="flex size-10 items-center justify-center rounded-lg text-[var(--teks-sekunder)] transition-colors hover:bg-[var(--bg-lembut)] hover:text-[var(--teks-utama)]"
          >
            <img
              alt=""
              aria-hidden="true"
              src="/assets/icon-bell.svg"
              className="size-5"
            />
          </button>

          {/* Profil Pengguna (Klik untuk Pengaturan Profil - Story Case 2.6) */}
          <Link
            href="/profil"
            title="Pengaturan Profil"
            className={`flex items-center gap-3 rounded-lg px-2 py-1 transition-colors hover:bg-[var(--bg-lembut)] ${
              menuAktif === "profil" ? "bg-[var(--bg-brand-lembut)]" : ""
            }`}
          >
            <div className="flex size-9 items-center justify-center rounded-full bg-[var(--brand-500)] text-white">
              <svg
                className="size-5"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            </div>
            <div className="hidden flex-col text-left sm:flex">
              <span className="max-w-[140px] truncate text-sm font-semibold leading-5 text-[var(--teks-utama)]">
                {nama}
              </span>
              <span className="text-xs leading-4 text-[var(--teks-sekunder)]">
                {peran}
              </span>
            </div>
          </Link>

          {/* Tombol Keluar / Logout (Memicu Pop-up Keluar Akun) */}
          <button
            type="button"
            onClick={() => setPopUpKeluarTerbuka(true)}
            disabled={loadingKeluar}
            aria-label="Keluar dari akun"
            title="Keluar"
            className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-[var(--teks-sekunder)] transition-colors hover:bg-red-50 hover:text-[var(--teks-bahaya)] disabled:opacity-50"
          >
            <svg
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"
              />
            </svg>
          </button>
        </div>
        </div>
      </header>
    </>
  );
}
