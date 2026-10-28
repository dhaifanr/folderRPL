import Link from "next/link";
import Tombol from "./Tombol";

const MENU = [
  { kunci: "beranda", label: "Beranda", href: "/" },
  { kunci: "peta", label: "Peta & Statistik", href: "/?page=petaLaporan" },
];

/**
 * Header publik (komponen Figma "Header").
 * `menuAktif` menentukan menu yang diberi garis bawah.
 */
export default function Header({ menuAktif = "beranda" }) {
  return (
    <header className="flex h-16 w-full shrink-0 items-center justify-between border-b border-garis-default bg-bg-brand-lembut px-4 sm:px-8">
      <div className="flex h-full items-center gap-10">
        <Link href="/" className="flex items-baseline gap-2 whitespace-nowrap">
          <span className="text-xl leading-7 font-bold text-teks-brand">
            Tada!
          </span>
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
        <Tombol href="/login" varian="sekunder" ukuran="sm">
          Masuk
        </Tombol>
        <Tombol href="/register" ukuran="sm">
          Daftar
        </Tombol>
      </div>
    </header>
  );
}
