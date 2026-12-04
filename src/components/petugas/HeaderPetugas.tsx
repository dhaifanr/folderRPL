"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const MENU = [
  { kunci: "antrean", label: "Antrean Verifikasi", href: "/antreanVerifikasi" },
  { kunci: "tugas", label: "Laporan Tugas", href: "/laporanTugas" },
  { kunci: "registrasi", label: "Registrasi Berbantuan", href: "/registrasiBerbantuan" },
] as const;

type HeaderPetugasProps = {
  menuAktif: (typeof MENU)[number]["kunci"];
  nama: string;
};

/** Header peran Petugas (komponen Figma "Header", node 159:4736). */
export default function HeaderPetugas({ menuAktif, nama }: HeaderPetugasProps) {
  const router = useRouter();
  const [keluar, setKeluar] = useState(false);

  async function handleKeluar() {
    if (keluar) return;
    setKeluar(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } catch {
      // Tetap alihkan ke halaman masuk
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <header className="relative z-20 flex h-16 w-full shrink-0 items-center justify-between border-b border-garis-default bg-white/70 px-4 backdrop-blur-md sm:px-8">
      <div className="flex h-full items-center gap-10">
        <Link href="/antreanVerifikasi" className="flex items-baseline gap-2 whitespace-nowrap">
          <span className="text-xl leading-7 font-bold text-teks-brand">Tada!</span>
          <span className="hidden text-sm leading-5 text-teks-sekunder sm:inline">
            Tanggap Sumedang
          </span>
        </Link>

        <nav className="hidden h-full gap-2 md:flex">
          {MENU.map((m) => {
            const aktif = m.kunci === menuAktif;
            return (
              <Link
                key={m.kunci}
                href={m.href}
                aria-current={aktif ? "page" : undefined}
                className={`flex h-full items-center px-3 text-base leading-6 whitespace-nowrap ${
                  aktif
                    ? "border-b-3 border-aksi-utama font-semibold text-teks-brand"
                    : "font-medium text-teks-sekunder hover:text-teks-utama"
                }`}
              >
                {m.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Lihat notifikasi"
          className="flex size-11 items-center justify-center rounded-sudut-md hover:bg-bg-lembut"
        >
          <img alt="" src="/assets/petugas/ikon-lonceng.svg" width={20} height={20} />
        </button>

        <div className="flex items-center gap-2 px-2">
          <div className="flex size-8 items-center justify-center rounded-full bg-peran-petugas">
            <img alt="" src="/assets/petugas/ikon-pengguna.svg" width={18} height={18} />
          </div>
          <div className="hidden flex-col whitespace-nowrap sm:flex">
            <span className="max-w-[160px] truncate text-sm leading-5 font-semibold text-teks-utama">
              {nama}
            </span>
            <span className="text-xs leading-4 font-medium text-teks-sekunder">Petugas</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleKeluar}
          disabled={keluar}
          aria-label="Keluar dari akun"
          title="Keluar"
          className="flex size-11 items-center justify-center rounded-sudut-md hover:bg-bg-lembut disabled:opacity-50"
        >
          <img alt="" src="/assets/petugas/ikon-keluar.svg" width={20} height={20} />
        </button>
      </div>
    </header>
  );
}
