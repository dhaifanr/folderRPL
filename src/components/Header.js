import Link from "next/link";

const MENU = [
  { kunci: "beranda", label: "Beranda", href: "/" },
  { kunci: "peta", label: "Peta & Statistik", href: "/petaLaporan" },
];

/**
 * Header publik (komponen Figma "Header").
 * `menuAktif` menentukan menu yang diberi garis bawah.
 */
export default function Header({ menuAktif = "beranda" }) {
  return (
    <header className="relative z-20 w-full shrink-0 border-b border-[var(--garis-default)] bg-white/70 backdrop-blur-md">
      <div className="mx-auto flex h-[64px] w-full max-w-[1440px] items-center justify-between px-6 lg:px-[80px]">
        <div className="flex h-full items-center gap-[40px]">
          <Link href="/" className="flex items-baseline gap-[8px] whitespace-nowrap">
            <span className="text-[20px] font-bold leading-[28px] text-[var(--brand-500)]">
              Tada!
            </span>
            <span className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
              Tanggap Sumedang
            </span>
          </Link>

          <nav className="flex h-full items-center gap-[8px]" aria-label="Menu Utama">
            {MENU.map((m) => {
              const aktif = m.kunci === menuAktif;
              return (
                <Link
                  key={m.kunci}
                  href={m.href}
                  aria-current={aktif ? "page" : undefined}
                  className={`flex h-full items-center whitespace-nowrap px-[12px] text-[16px] leading-[24px] transition-colors ${
                    aktif
                      ? "border-b-[3px] border-[var(--brand-500)] font-semibold text-[var(--brand-500)]"
                      : "font-medium text-[var(--teks-sekunder)] hover:text-[var(--brand-500)]"
                  }`}
                >
                  {m.label}
                </Link>
              );
            })}
          </nav>
        </div>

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
      </div>
    </header>
  );
}
