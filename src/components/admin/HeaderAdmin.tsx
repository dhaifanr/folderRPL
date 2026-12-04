"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ModalPopUp from "@/components/ModalPopUp";

const MENU = [
  { kunci: "kategori", label: "Kategori & SLA", href: "/kategoriSla" },
  { kunci: "akunUnit", label: "Akun & Unit", href: "/akunPengguna" },
  { kunci: "moderasi", label: "Moderasi", href: "/moderasi" },
] as const;

type HeaderAdminProps = {
  menuAktif: (typeof MENU)[number]["kunci"];
  nama: string;
};

/** Header peran Administrator (komponen Figma "Header", node 170:5248 / 170:5281 / 170:5380). */
export default function HeaderAdmin({ menuAktif, nama }: HeaderAdminProps) {
  const router = useRouter();
  const [keluar, setKeluar] = useState(false);
  const [konfirmasiKeluar, setKonfirmasiKeluar] = useState(false);

  async function handleKeluar() {
    if (keluar) return;
    setKeluar(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } catch {
      // Tetap alihkan ke halaman masuk
    } finally {
      setKonfirmasiKeluar(false);
      setKeluar(false);
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <>
      <ModalPopUp
        terbuka={konfirmasiKeluar}
        tipe="keluar_akun"
        memproses={keluar}
        onTutup={() => setKonfirmasiKeluar(false)}
        onKonfirmasiUtama={() => setKonfirmasiKeluar(false)}
        onKonfirmasiSekunder={handleKeluar}
      />

      <header className="relative z-20 w-full shrink-0 border-b border-[var(--garis-default)] bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-4 sm:px-8">
          <div className="flex h-full items-center gap-6 sm:gap-10">
            <Link
              href="/kategoriSla"
              className="flex items-baseline gap-2 whitespace-nowrap"
            >
              <span className="text-xl leading-7 font-bold text-[var(--brand-500)]">
                Tada!
              </span>
              <span className="hidden text-sm leading-5 text-[var(--teks-sekunder)] sm:inline">
                Tanggap Sumedang
              </span>
            </Link>

            <nav className="flex h-full gap-1 sm:gap-2" aria-label="Menu Administrator">
              {MENU.map((m) => {
                const aktif = m.kunci === menuAktif;
                return (
                  <Link
                    key={m.kunci}
                    href={m.href}
                    aria-current={aktif ? "page" : undefined}
                    className={`flex h-full items-center px-2.5 sm:px-3 text-sm sm:text-base leading-6 whitespace-nowrap transition-colors ${
                      aktif
                        ? "border-b-[3px] border-[var(--brand-500)] font-semibold text-[var(--brand-500)]"
                        : "font-medium text-[var(--teks-sekunder)] hover:text-[var(--teks-utama)]"
                    }`}
                  >
                    {m.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/moderasi"
              aria-label="Lihat notifikasi"
              className="flex size-11 items-center justify-center rounded-[10px] hover:bg-[var(--bg-lembut)]"
            >
              <img alt="" src="/assets/petugas/ikon-lonceng.svg" width={20} height={20} />
            </Link>

            <div className="flex items-center gap-2 px-2">
              <div className="flex size-8 items-center justify-center rounded-full bg-[var(--peran-admin,#9f1239)]">
                <img alt="" src="/assets/petugas/ikon-pengguna.svg" width={18} height={18} />
              </div>
              <div className="hidden flex-col whitespace-nowrap sm:flex">
                <span className="max-w-[160px] truncate text-sm leading-5 font-semibold text-[var(--teks-utama)]">
                  {nama}
                </span>
                <span className="text-xs leading-4 font-medium text-[var(--teks-sekunder)]">
                  Administrator
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setKonfirmasiKeluar(true)}
              disabled={keluar}
              aria-label="Keluar dari akun"
              title="Keluar"
              className="flex size-11 cursor-pointer items-center justify-center rounded-[10px] hover:bg-[var(--bg-lembut)] disabled:opacity-50"
            >
              <img alt="" src="/assets/petugas/ikon-keluar.svg" width={20} height={20} />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
