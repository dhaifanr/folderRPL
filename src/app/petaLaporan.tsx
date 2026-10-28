import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Peta & Statistik Laporan · Tada! Tanggap Sumedang",
  description:
    "Sebaran laporan dan kinerja penanganan di Kabupaten Sumedang. Data pribadi pelapor tidak ditampilkan.",
};

type FilterSelectProps = {
  label: string;
  options: readonly string[];
};

function FilterSelect({ label, options }: FilterSelectProps) {
  return (
    <label className="flex flex-1 flex-col items-start gap-[8px]">
      <span className="text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)]">
        {label}
      </span>
      <div className="relative flex w-full items-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)]">
        <select
          defaultValue={options[0]}
          className="w-full appearance-none bg-transparent py-[12px] pl-[16px] pr-[44px] text-[16px] font-normal leading-[24px] text-[var(--teks-samar)] focus:text-[var(--teks-utama)] focus:outline-none"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <img
          alt=""
          aria-hidden="true"
          src="/assets/ikon-chevron-bawah.svg"
          className="pointer-events-none absolute right-[16px] size-[20px] shrink-0"
        />
      </div>
    </label>
  );
}

function InteractiveMap() {
  return (
    <div
      className="relative h-[520px] w-full overflow-hidden rounded-[10px] border border-[var(--garis-default)] bg-[#ecefe7] lg:w-[856px] lg:shrink-0"
      data-name="Peta"
    >
      {/* River (Sungai) */}
      <div className="absolute inset-[-1px_-1px_calc(86.11%+0.72px)_-1px]">
        <div className="absolute inset-[-14%_-1.09%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/sungai.svg"
          />
        </div>
      </div>

      {/* Roads (Jalan) */}
      <div className="absolute inset-[-1px_-1px_calc(88.89%+0.78px)_-1px]">
        <div className="absolute inset-[-12.5%_-0.78%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/jalan-0.svg"
          />
        </div>
      </div>
      <div className="absolute inset-[-1px_calc(92.19%+0.84px)_-1px_-1px]">
        <div className="absolute inset-[-1.11%_-8%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/jalan-1.svg"
          />
        </div>
      </div>
      <div className="absolute inset-[-1px_calc(87.5%+0.75px)_-1px_-1px]">
        <div className="absolute inset-[-1.11%_-5%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/jalan-2.svg"
          />
        </div>
      </div>
      <div className="absolute inset-[-1px_-1px_calc(94.44%+0.89px)_-1px]">
        <div className="absolute inset-[-10%_-0.31%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/jalan-3.svg"
          />
        </div>
      </div>
      <div className="absolute inset-[-1px_calc(93.75%+0.88px)_-1px_-1px]">
        <div className="absolute inset-[-0.56%_-5%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/jalan-4.svg"
          />
        </div>
      </div>
      <div className="absolute inset-[-1px_-1px_calc(97.22%+0.94px)_-1px]">
        <div className="absolute inset-[-20%_-0.31%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/jalan-5.svg"
          />
        </div>
      </div>

      {/* Report Markers (Titik laporan) */}
      <button
        type="button"
        aria-label="Titik laporan 1"
        className="absolute left-[calc(50%-110px)] top-[calc(50%-75px)] size-[18px] -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src="/assets/titik-aktif.svg"
        />
      </button>
      <button
        type="button"
        aria-label="Titik laporan 2"
        className="absolute left-[calc(50%+65px)] top-[calc(50%-20px)] size-[18px] -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src="/assets/titik-1.svg"
        />
      </button>
      <button
        type="button"
        aria-label="Titik laporan 3"
        className="absolute left-[calc(50%-20px)] top-[calc(50%+20px)] size-[18px] -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src="/assets/titik-2.svg"
        />
      </button>
      <button
        type="button"
        aria-label="Titik laporan 4"
        className="absolute left-[calc(50%+200px)] top-[calc(50%-85px)] size-[18px] -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src="/assets/titik-3.svg"
        />
      </button>
      <button
        type="button"
        aria-label="Titik laporan 5"
        className="absolute left-[calc(50%-170px)] top-1/2 size-[18px] -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src="/assets/titik-4.svg"
        />
      </button>
      <button
        type="button"
        aria-label="Titik laporan 6"
        className="absolute left-[calc(50%+150px)] top-[calc(50%+50px)] size-[18px] -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src="/assets/titik-3.svg"
        />
      </button>

      {/* Zoom Controls */}
      <div className="absolute right-[9px] top-[11px] flex flex-col overflow-hidden rounded-[8px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)]">
        <button
          type="button"
          aria-label="Perbesar peta"
          className="flex size-[32px] items-center justify-center text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)] hover:bg-[var(--bg-lembut)]"
        >
          +
        </button>
        <button
          type="button"
          aria-label="Perkecil peta"
          className="flex size-[32px] items-center justify-center border-t border-[var(--garis-default)] text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)] hover:bg-[var(--bg-lembut)]"
        >
          −
        </button>
      </div>

      {/* Attribution */}
      <div className="absolute bottom-0 right-0 bg-[var(--bg-permukaan)] px-[6px] py-[2px]">
        <p className="text-[12px] font-medium leading-[16px] text-[var(--teks-sekunder)]">
          © OpenStreetMap
        </p>
      </div>
    </div>
  );
}

const FILTERS = [
  {
    label: "Kecamatan",
    options: ["Semua kecamatan", "Jatinangor", "Cimanggung", "Tanjungsari"],
  },
  {
    label: "Kategori",
    options: [
      "Semua kategori",
      "Penerangan Jalan",
      "Jalan & Jembatan",
      "Sampah & Kebersihan",
      "Drainase",
    ],
  },
  {
    label: "Status",
    options: ["Semua status", "Diproses", "Diverifikasi", "Selesai"],
  },
  {
    label: "Periode",
    options: [
      "30 hari terakhir",
      "7 hari terakhir",
      "90 hari terakhir",
      "Semua waktu",
    ],
  },
] as const;

const STATISTICS = [
  { label: "Total laporan", value: "134" },
  { label: "Selesai", value: "96" },
  { label: "Pernah terlambat", value: "21" },
  { label: "Kepuasan (58 penilaian)", value: "4,3 / 5" },
] as const;

const CATEGORY_BARS = [
  { label: "Jalan", value: "62", heightClass: "h-[136px]" },
  { label: "Penerangan", value: "31", heightClass: "h-[68px]" },
  { label: "Sampah", value: "24", heightClass: "h-[53px]" },
  { label: "Drainase", value: "17", heightClass: "h-[37px]" },
] as const;

const DISTRICT_REPORTS = [
  { district: "Jatinangor", total: "78", completed: "61" },
  { district: "Cimanggung", total: "31", completed: "20" },
  { district: "Tanjungsari", total: "25", completed: "15" },
] as const;

export default function PetaLaporanPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-brand-lembut)]">
      {/* Header (node 135:6661) */}
      <header className="w-full border-b border-[var(--garis-default)] bg-[var(--bg-permukaan)]">
        <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between px-6 lg:px-[32px]">
          <div className="flex h-full items-center gap-[40px]">
            <Link
              href="/"
              className="flex items-baseline gap-[8px] whitespace-nowrap"
            >
              <span className="text-[20px] font-bold leading-[28px] text-[var(--brand-500)]">
                Tada!
              </span>
              <span className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                Tanggap Sumedang
              </span>
            </Link>

            <nav
              className="flex h-full items-center gap-[8px]"
              aria-label="Menu Utama"
            >
              <Link
                href="/"
                className="flex h-full items-center px-[12px] text-[16px] font-medium leading-[24px] text-[var(--teks-sekunder)] transition-colors hover:text-[var(--brand-500)]"
              >
                Beranda
              </Link>
              <Link
                href="/?page=petaLaporan"
                aria-current="page"
                className="flex h-full items-center border-b-[3px] border-[var(--brand-500)] px-[12px] text-[16px] font-semibold leading-[24px] text-[var(--brand-500)]"
              >
                Peta &amp; Statistik
              </Link>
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
              className="flex h-[40px] items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-[16px] text-[16px] font-semibold leading-[24px] text-[var(--teks-di-brand)] transition-opacity hover:opacity-90"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content (Isi - node 71:4066) */}
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-[24px] px-6 pb-[48px] pt-[32px] lg:px-[80px]">
        {/* Page Heading (node 71:4067) */}
        <section className="flex w-full flex-col items-start gap-[8px]">
          <h1 className="text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
            Peta &amp; statistik laporan
          </h1>
          <p className="text-[16px] font-normal leading-[24px] text-[var(--teks-sekunder)]">
            Sebaran laporan dan kinerja penanganan di Kabupaten Sumedang. Data
            pribadi pelapor tidak ditampilkan.
          </p>
        </section>

        {/* Filter Row (node 71:4070) */}
        <section
          aria-label="Filter laporan"
          className="grid w-full grid-cols-1 items-end gap-[16px] sm:grid-cols-2 lg:grid-cols-4"
        >
          {FILTERS.map((filter) => (
            <FilterSelect
              key={filter.label}
              label={filter.label}
              options={filter.options}
            />
          ))}
        </section>

        {/* Map & Selected Report Detail Card (node 71:4075) */}
        <section className="flex w-full flex-col items-start gap-[24px] lg:flex-row">
          <InteractiveMap />

          <aside className="flex w-full shrink-0 flex-col items-start gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-[0px_1px_2px_0px_rgba(15,23,41,0.04),0px_1px_3px_0px_rgba(15,23,41,0.06)] lg:w-[400px]">
            <p className="text-[16px] font-semibold leading-[24px] text-[var(--teks-sekunder)]">
              Laporan terpilih
            </p>

            {/* Status & SLA Badges (node 71:4079) */}
            <div className="flex flex-wrap items-start gap-[8px]">
              <span className="inline-flex items-center rounded-[999px] bg-[var(--status-diproses-bg)] px-[12px] py-[4px] text-[14px] font-semibold leading-[20px] text-[var(--status-diproses-teks)]">
                Diproses
              </span>
              <span className="inline-flex items-center gap-[4px] rounded-[6px] bg-[var(--sla-aman-bg)] px-[8px] py-[4px] text-[14px] font-semibold leading-[20px] text-[var(--sla-aman-teks)]">
                <img
                  alt=""
                  aria-hidden="true"
                  src="/assets/ikon-sla.svg"
                  className="size-[16px] shrink-0"
                />
                Sisa 2 hari
              </span>
            </div>

            <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
              Lampu jalan mati di Jl. Raya Jatinangor
            </h2>

            <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
              Penerangan Jalan · Desa Cikeruh
            </p>

            {/* Foto Placeholder (node 32:308) */}
            <div className="flex h-[180px] w-full flex-col items-center justify-center gap-[6px] rounded-[10px] bg-[var(--bg-lembut)]">
              <img
                alt=""
                aria-hidden="true"
                src="/assets/ikon-gambar.svg"
                className="size-[32px] shrink-0"
              />
              <span className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                Foto laporan
              </span>
            </div>

            <Link
              href="/?page=detailLaporan"
              className="flex h-[48px] w-full items-center justify-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-[24px] text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)] transition-colors hover:bg-[var(--bg-lembut)]"
            >
              Lihat detail
            </Link>
          </aside>
        </section>

        {/* Aggregate Statistics Row (Statistik - node 71:4086) */}
        <section
          aria-label="Statistik agregat"
          className="grid w-full grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-4"
        >
          {STATISTICS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-start gap-[4px] rounded-[16px] border border-[var(--garis-default)] bg-white/85 p-[24px] shadow-[0px_1px_2px_rgba(15,23,41,0.04),0px_1px_3px_rgba(15,23,41,0.06)] backdrop-blur-sm"
            >
              <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                {stat.label}
              </p>
              <p className="text-[24px] font-bold leading-[32px] text-[var(--teks-utama)]">
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Category Bar Chart & District Table (node 71:4091) */}
        <section className="grid w-full grid-cols-1 items-start gap-[24px] lg:grid-cols-2">
          {/* Laporan per kategori (node 71:4092) */}
          <div className="flex w-full flex-col items-start gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-[0px_1px_2px_0px_rgba(15,23,41,0.04),0px_1px_3px_0px_rgba(15,23,41,0.06)]">
            <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
              Laporan per kategori
            </h2>

            <div
              className="flex h-[240px] w-full items-end gap-[24px] pt-[8px]"
              role="img"
              aria-label="Grafik batang laporan per kategori: Jalan 62, Penerangan 31, Sampah 24, Drainase 17"
            >
              {CATEGORY_BARS.map((bar) => (
                <div
                  key={bar.label}
                  className="flex flex-1 flex-col items-center gap-[6px]"
                >
                  <span className="text-[14px] font-semibold leading-[20px] text-[var(--teks-utama)]">
                    {bar.value}
                  </span>
                  <div
                    className={`w-[56px] rounded-t-[6px] bg-[var(--brand-500)] ${bar.heightClass}`}
                  />
                  <span className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Laporan per kecamatan (node 71:4095) */}
          <div className="flex w-full flex-col items-start gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-[0px_1px_2px_0px_rgba(15,23,41,0.04),0px_1px_3px_0px_rgba(15,23,41,0.06)]">
            <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
              Laporan per kecamatan
            </h2>

            <div className="w-full overflow-hidden rounded-[12px] border border-[var(--garis-default)]">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="h-[48px] border-b border-[var(--garis-default)] bg-[var(--bg-lembut)]">
                    <th className="px-[16px] py-[12px] text-[14px] font-semibold leading-[20px] text-[var(--teks-sekunder)]">
                      Kecamatan
                    </th>
                    <th className="w-[110px] px-[16px] py-[12px] text-[14px] font-semibold leading-[20px] text-[var(--teks-sekunder)]">
                      Laporan
                    </th>
                    <th className="w-[110px] px-[16px] py-[12px] text-[14px] font-semibold leading-[20px] text-[var(--teks-sekunder)]">
                      Selesai
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {DISTRICT_REPORTS.map((row) => (
                    <tr
                      key={row.district}
                      className="h-[48px] border-b border-[var(--garis-default)] bg-[var(--bg-permukaan)] last:border-b-0"
                    >
                      <td className="px-[16px] py-[12px] text-[16px] font-normal leading-[24px] text-[var(--teks-utama)]">
                        {row.district}
                      </td>
                      <td className="w-[110px] px-[16px] py-[12px] text-right text-[16px] font-normal leading-[24px] text-[var(--teks-utama)]">
                        {row.total}
                      </td>
                      <td className="w-[110px] px-[16px] py-[12px] text-right text-[16px] font-normal leading-[24px] text-[var(--teks-utama)]">
                        {row.completed}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Vulnerable Group Summary (node 71:4114) */}
        <section className="flex w-full flex-wrap items-center gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[20px] shadow-[0px_1px_2px_0px_rgba(15,23,41,0.04),0px_1px_3px_0px_rgba(15,23,41,0.06)]">
          <h2 className="text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)]">
            Pelapor dari kelompok rentan
          </h2>
          <span className="inline-flex shrink-0 items-center rounded-[999px] bg-[var(--bg-brand-lembut)] px-[12px] py-[4px] text-[14px] font-semibold leading-[20px] text-[var(--brand-500)]">
            18% dari pelapor
          </span>
          <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
            Lansia 9% · Ibu hamil 6% · Anak-anak 3%. Hanya data agregat.
            Laporan ditolak dan laporan yang disembunyikan tidak tampil di peta
            publik.
          </p>
        </section>
      </main>
    </div>
  );
}
