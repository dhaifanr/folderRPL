import Link from "next/link";

const TABS = [
  { kunci: "akun", label: "Akun pengguna", href: "/akunPengguna" },
  { kunci: "unit", label: "Unit layanan", href: "/unitLayanan" },
  { kunci: "wilayah", label: "Wilayah", href: "/wilayah" },
  { kunci: "moderasi", label: "Moderasi laporan", href: "/moderasi" },
] as const;

export default function TabAdmin({
  tabAktif,
}: {
  tabAktif: (typeof TABS)[number]["kunci"];
}) {
  return (
    <div
      className="flex w-full overflow-x-auto border-b border-[var(--garis-default)]"
      role="tablist"
      aria-label="Submenu Akun, Unit & Moderasi"
    >
      {TABS.map((tab) => {
        const aktif = tab.kunci === tabAktif;
        return (
          <Link
            key={tab.kunci}
            href={tab.href}
            role="tab"
            aria-selected={aktif}
            className={`shrink-0 px-4 py-3 text-[16px] leading-[24px] whitespace-nowrap transition-colors ${
              aktif
                ? "border-b-[3px] border-[var(--brand-500)] font-semibold text-[var(--brand-500)]"
                : "font-medium text-[var(--teks-sekunder)] hover:text-[var(--teks-utama)]"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
