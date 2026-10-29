"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import PetaSebaran, {
  DATA_TITIK_SUMEDANG,
  TitikLaporan,
} from "@/components/PetaSebaran";

const FILTERS = [
  {
    key: "kecamatan",
    label: "Kecamatan",
    options: ["Semua kecamatan", "Jatinangor", "Cimanggung", "Tanjungsari"],
  },
  {
    key: "kategori",
    label: "Kategori",
    options: [
      "Semua kategori",
      "Penerangan Jalan",
      "Jalan Rusak",
      "Kebersihan",
      "Drainase",
    ],
  },
  {
    key: "status",
    label: "Status",
    options: [
      "Semua status",
      "Diproses",
      "Menunggu Konfirmasi",
      "Tereskalasi",
      "Menunggu Verifikasi",
      "Selesai",
    ],
  },
  {
    key: "periode",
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

export default function PetaLaporanClient() {
  const [filterKecamatan, setFilterKecamatan] = useState("Semua kecamatan");
  const [filterKategori, setFilterKategori] = useState("Semua kategori");
  const [filterStatus, setFilterStatus] = useState("Semua status");
  const [filterPeriode, setFilterPeriode] = useState("30 hari terakhir");

  // Titik laporan yang sedang dipilih untuk kartu di kanan peta
  const [selectedTitik, setSelectedTitik] = useState<TitikLaporan>(
    DATA_TITIK_SUMEDANG[0] // #TDA-0018
  );

  // Filter titik laporan secara dinamis
  const filteredTitik = useMemo(() => {
    return DATA_TITIK_SUMEDANG.filter((item) => {
      if (
        filterKecamatan !== "Semua kecamatan" &&
        item.kecamatan !== filterKecamatan
      ) {
        return false;
      }
      if (
        filterKategori !== "Semua kategori" &&
        !item.kategori.toLowerCase().includes(filterKategori.toLowerCase().slice(0, 4))
      ) {
        return false;
      }
      if (filterStatus !== "Semua status" && item.status !== filterStatus) {
        return false;
      }
      return true;
    });
  }, [filterKecamatan, filterKategori, filterStatus]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-brand-lembut)]">
      {/* Header Publik Tada! */}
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
                href="/petaLaporan"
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

      {/* Main Content (node 71:4066) */}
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
          {/* Kecamatan */}
          <label className="flex flex-1 flex-col items-start gap-[8px]">
            <span className="text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)]">
              Kecamatan
            </span>
            <div className="relative flex w-full items-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)]">
              <select
                value={filterKecamatan}
                onChange={(e) => setFilterKecamatan(e.target.value)}
                className="w-full appearance-none bg-transparent py-[12px] pl-[16px] pr-[44px] text-[16px] font-normal leading-[24px] text-[var(--teks-utama)] focus:outline-none"
              >
                {FILTERS[0].options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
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

          {/* Kategori */}
          <label className="flex flex-1 flex-col items-start gap-[8px]">
            <span className="text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)]">
              Kategori
            </span>
            <div className="relative flex w-full items-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)]">
              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className="w-full appearance-none bg-transparent py-[12px] pl-[16px] pr-[44px] text-[16px] font-normal leading-[24px] text-[var(--teks-utama)] focus:outline-none"
              >
                {FILTERS[1].options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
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

          {/* Status */}
          <label className="flex flex-1 flex-col items-start gap-[8px]">
            <span className="text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)]">
              Status
            </span>
            <div className="relative flex w-full items-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)]">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full appearance-none bg-transparent py-[12px] pl-[16px] pr-[44px] text-[16px] font-normal leading-[24px] text-[var(--teks-utama)] focus:outline-none"
              >
                {FILTERS[2].options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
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

          {/* Periode */}
          <label className="flex flex-1 flex-col items-start gap-[8px]">
            <span className="text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)]">
              Periode
            </span>
            <div className="relative flex w-full items-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)]">
              <select
                value={filterPeriode}
                onChange={(e) => setFilterPeriode(e.target.value)}
                className="w-full appearance-none bg-transparent py-[12px] pl-[16px] pr-[44px] text-[16px] font-normal leading-[24px] text-[var(--teks-utama)] focus:outline-none"
              >
                {FILTERS[3].options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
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
        </section>

        {/* Map Real & Selected Report Detail Card (node 71:4075) */}
        <section className="flex w-full flex-col items-start gap-[24px] lg:flex-row">
          {/* Peta Real OpenStreetMap Sebaran Laporan */}
          <div className="w-full lg:w-[856px] lg:shrink-0">
            <PetaSebaran
              titikList={filteredTitik}
              selectedId={selectedTitik.id}
              onSelectTitik={(t) => setSelectedTitik(t)}
              className="h-[520px] w-full"
            />
          </div>

          {/* Kartu Detail Laporan Terpilih (node 71:4078) */}
          <aside className="flex w-full shrink-0 flex-col items-start gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-[0px_1px_2px_0px_rgba(15,23,41,0.04),0px_1px_3px_0px_rgba(15,23,41,0.06)] lg:w-[400px]">
            <p className="text-[16px] font-semibold leading-[24px] text-[var(--teks-sekunder)]">
              Laporan terpilih
            </p>

            {/* Status & SLA Badges */}
            <div className="flex flex-wrap items-start gap-[8px]">
              <span
                className={`inline-flex items-center rounded-[999px] px-[12px] py-[4px] text-[14px] font-semibold leading-[20px] ${
                  selectedTitik.status === "Diproses"
                    ? "bg-[var(--status-diproses-bg)] text-[var(--status-diproses-teks)]"
                    : selectedTitik.status === "Tereskalasi"
                    ? "bg-orange-100 text-orange-900"
                    : selectedTitik.status === "Menunggu Konfirmasi"
                    ? "bg-purple-100 text-purple-800"
                    : selectedTitik.status === "Selesai"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-[var(--status-menunggu-bg)] text-[var(--status-menunggu-teks)]"
                }`}
              >
                {selectedTitik.status}
              </span>

              {selectedTitik.slaTeks && (
                <span
                  className={`inline-flex items-center gap-[4px] rounded-[6px] px-[8px] py-[4px] text-[14px] font-semibold leading-[20px] ${
                    selectedTitik.slaTeks.includes("Terlambat")
                      ? "bg-red-50 text-red-800 border border-red-200"
                      : selectedTitik.slaTeks.includes("jam")
                      ? "bg-[var(--sla-mendekati-bg)] text-[var(--sla-mendekati-teks)]"
                      : "bg-[var(--sla-aman-bg)] text-[var(--sla-aman-teks)]"
                  }`}
                >
                  <img
                    alt=""
                    aria-hidden="true"
                    src={
                      selectedTitik.slaTeks.includes("jam")
                        ? "/assets/icon-clock-yellow.svg"
                        : "/assets/icon-clock-green.svg"
                    }
                    className="size-[16px] shrink-0"
                  />
                  {selectedTitik.slaTeks}
                </span>
              )}
            </div>

            <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)] line-clamp-2">
              {selectedTitik.judul}
            </h2>

            <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
              {selectedTitik.kategori} · {selectedTitik.desa || selectedTitik.kecamatan}
            </p>

            {/* Foto Placeholder */}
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
              href="/detailLaporan"
              className="flex h-[48px] w-full items-center justify-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-[24px] text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)] transition-colors hover:bg-[var(--bg-lembut)]"
            >
              Lihat detail
            </Link>
          </aside>
        </section>

        {/* Aggregate Statistics Row (node 71:4086) */}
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
          {/* Laporan per kategori */}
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

          {/* Laporan per kecamatan */}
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

        {/* Vulnerable Group Summary */}
        <section className="flex w-full flex-wrap items-center gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[20px] shadow-[0px_1px_2px_0px_rgba(15,23,41,0.04),0px_1px_3px_0px_rgba(15,23,41,0.06)]">
          <h2 className="text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)]">
            Pelapor dari kelompok rentan
          </h2>
          <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
            32 laporan (24% dari total) berasal dari pelapor lansia, disabilitas, atau ibu hamil. Prioritas penanganan otomatis aktif.
          </p>
        </section>
      </main>
    </div>
  );
}

