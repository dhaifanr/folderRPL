"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ModalPopUp from "./ModalPopUp";

type HeaderWargaProps = {
  menuAktif?: "beranda" | "peta" | "laporanSaya" | "buatLaporan" | "profil" | "notifikasi";
  nama?: string;
  peran?: string;
  isLoggedIn?: boolean;
  transparan?: boolean;
};

export default function HeaderWarga({
  menuAktif = "laporanSaya",
  nama = "Warga",
  peran = "Warga",
  isLoggedIn = true,
  transparan = false,
}: HeaderWargaProps) {
  const router = useRouter();
  const [loadingKeluar, setLoadingKeluar] = useState(false);
  const [popUpKeluarTerbuka, setPopUpKeluarTerbuka] = useState(false);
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

  async function handleKeluar() {
    if (loadingKeluar) return;
    setLoadingKeluar(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } catch {
      // Abaikan error jaringan dan tetap alihkan ke login
    } finally {
      setPopUpKeluarTerbuka(false);
      setLoadingKeluar(false);
      router.push("/login");
      router.refresh();
    }
  }

  const menuItems = isLoggedIn
    ? [
        { key: "beranda", label: "Beranda", href: "/" },
        { key: "peta", label: "Peta & Statistik", href: "/petaLaporan" },
        { key: "laporanSaya", label: "Laporan Saya", href: "/laporanSaya" },
        { key: "buatLaporan", label: "Buat Laporan", href: "/buatLaporan" },
      ]
    : [
        { key: "beranda", label: "Beranda", href: "/" },
        { key: "peta", label: "Peta & Statistik", href: "/petaLaporan" },
      ];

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

      <header
        className={
          modeRamah
            ? "relative z-20 w-full shrink-0 border-b-2 border-slate-900 bg-white text-slate-900"
            : transparan
            ? "relative z-20 w-full shrink-0 border-b border-white/20 bg-white/10 backdrop-blur-[4px]"
            : "relative z-20 w-full shrink-0 border-b border-[var(--garis-default)] bg-white/70 backdrop-blur-md"
        }
      >
        <div
          className={`mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-6 lg:px-[80px] ${
            modeRamah ? "min-h-[76px] flex-wrap py-3" : "h-[64px]"
          }`}
        >
          {/* Sisi Kiri: Logo & Navigasi */}
          <div className={`flex items-center ${modeRamah ? "flex-wrap gap-6" : "h-full gap-[32px]"}`}>
            <Link href="/" className="flex items-baseline gap-[8px] whitespace-nowrap">
              <span className="text-[20px] font-bold leading-[28px] text-[var(--brand-500)]">
                Tada!
              </span>
              <span
                className={`hidden text-[14px] font-normal leading-[20px] sm:inline ${
                  modeRamah
                    ? "text-slate-800"
                    : transparan
                    ? "text-white"
                    : "text-[var(--teks-sekunder)]"
                }`}
              >
                Tanggap Sumedang
              </span>
            </Link>

            <nav className={`flex items-center ${modeRamah ? "flex-wrap gap-2" : "h-full gap-[6px]"}`} aria-label="Menu Utama">
              {menuItems.map((item) => {
                const aktif = menuAktif === item.key;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={aktif ? "page" : undefined}
                    className={`flex items-center whitespace-nowrap px-[12px] text-[16px] leading-[24px] transition-colors ${
                      modeRamah ? "min-h-[48px] rounded-lg" : "h-full"
                    } ${
                      aktif
                        ? modeRamah
                          ? "border-2 border-slate-900 bg-slate-900 font-bold text-white"
                          : "border-b-[3px] border-[var(--brand-500)] font-semibold text-[var(--brand-500)]"
                        : modeRamah
                        ? "font-semibold text-slate-900 hover:bg-slate-100"
                        : transparan
                        ? "font-medium text-white hover:text-[var(--brand-500)]"
                        : "font-medium text-[var(--teks-sekunder)] hover:text-[var(--teks-utama)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Sisi Kanan: Mode Ramah + User / Masuk & Daftar */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={toggleModeRamah}
              aria-pressed={modeRamah}
              title="Aktifkan Mode Ramah (teks besar, kontras tinggi, 1 kolom)"
              className={`whitespace-nowrap rounded-lg border px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                modeRamah
                  ? "border-slate-900 bg-slate-900 text-white"
                  : transparan
                  ? "border-slate-300 bg-white/90 text-slate-900 shadow-xs hover:bg-white"
                  : "border-[var(--garis-tegas)] bg-[var(--bg-lembut)] text-[var(--teks-utama)] hover:bg-[var(--bg-permukaan)]"
              }`}
            >
              {modeRamah ? "Mode Ramah: Aktif" : "Mode Ramah"}
            </button>
            {isLoggedIn ? (
              <div className="flex items-center gap-4">
              {/* Tombol Notifikasi */}
              <Link
                href="/notifikasi"
                aria-label="Lihat notifikasi"
                title="Notifikasi"
                className={`flex size-10 items-center justify-center rounded-lg transition-colors ${
                  transparan && !modeRamah
                    ? "bg-white/80 text-slate-800 hover:bg-white"
                    : menuAktif === "notifikasi"
                    ? "bg-[var(--bg-brand-lembut)] text-[var(--brand-500)]"
                    : "text-[var(--teks-sekunder)] hover:bg-[var(--bg-lembut)] hover:text-[var(--teks-utama)]"
                }`}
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
                    d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                  />
                </svg>
              </Link>

              {/* Profil Pengguna (Klik untuk Pengaturan Profil) */}
              <Link
                href="/profil"
                title="Pengaturan Profil"
                className={`flex items-center gap-3 rounded-lg px-2 py-1 transition-colors ${
                  transparan && !modeRamah
                    ? "bg-white/80 hover:bg-white"
                    : menuAktif === "profil"
                    ? "bg-[var(--bg-brand-lembut)]"
                    : "hover:bg-[var(--bg-lembut)]"
                }`}
              >
                <div className="flex size-9 items-center justify-center rounded-full bg-[var(--brand-500)] text-white shadow-xs">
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
                  <span
                    className={`max-w-[140px] truncate text-sm font-semibold leading-5 ${
                      transparan && !modeRamah ? "text-slate-900" : "text-[var(--teks-utama)]"
                    }`}
                  >
                    {nama}
                  </span>
                  <span
                    className={`text-xs leading-4 ${
                      transparan && !modeRamah ? "text-slate-600" : "text-[var(--teks-sekunder)]"
                    }`}
                  >
                    {peran}
                  </span>
                </div>
              </Link>

              {/* Tombol Keluar / Logout */}
              <button
                type="button"
                onClick={() => setPopUpKeluarTerbuka(true)}
                disabled={loadingKeluar}
                aria-label="Keluar dari akun"
                title="Keluar"
                className={`flex size-10 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:opacity-50 ${
                  transparan && !modeRamah
                    ? "bg-white/80 text-slate-800 hover:bg-red-50 hover:text-red-700"
                    : "text-[var(--teks-sekunder)] hover:bg-red-50 hover:text-[var(--teks-bahaya)]"
                }`}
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
          ) : (
            <div className="flex items-center gap-[8px]">
              <Link
                href="/login"
                className="flex h-[40px] items-center justify-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-[16px] text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)] transition-colors hover:bg-[var(--bg-lembut)]"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="flex h-[40px] items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-[16px] text-[16px] font-semibold leading-[24px] text-white shadow-sm transition-opacity hover:opacity-90"
              >
                Daftar
              </Link>
            </div>
          )}
          </div>
        </div>
      </header>
    </>
  );
}
