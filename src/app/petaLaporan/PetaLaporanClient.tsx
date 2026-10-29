"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import PetaSebaran, { TitikLaporan } from "@/components/PetaSebaran";

export type StatistikItem = {
  label: string;
  value: string;
};

export type CategoryBarItem = {
  label: string;
  value: string;
  heightPx: number;
};

export type DistrictReportItem = {
  district: string;
  total: string;
  completed: string;
};

type Props = {
  initialTitikList: TitikLaporan[];
  statistics: StatistikItem[];
  categoryBars: CategoryBarItem[];
  districtReports: DistrictReportItem[];
  rentanCount: number;
  persenRentan: number;
};

export default function PetaLaporanClient({
  initialTitikList = [],
  statistics = [],
  categoryBars = [],
  districtReports = [],
  rentanCount = 0,
  persenRentan = 0,
}: Props) {
  const [titikList, setTitikList] = useState<TitikLaporan[]>(initialTitikList);
  const [filterKecamatan, setFilterKecamatan] = useState("Semua kecamatan");
  const [filterKategori, setFilterKategori] = useState("Semua kategori");
  const [filterStatus, setFilterStatus] = useState("Semua status");

  // Tarik data terbaru dari API saat client mount agar titik selalu up-to-date
  useEffect(() => {
    let aktif = true;
    async function muatTerbaru() {
      try {
        const res = await fetch("/api/laporan");
        if (!res.ok) return;
        const resJson = await res.json();
        if (aktif && resJson.success && Array.isArray(resJson.data) && resJson.data.length > 0) {
          const titikApi: TitikLaporan[] = resJson.data.map((r: any) => ({
            id: String(r.id),
            kode: r.kode,
            judul: r.judul,
            kategori: r.kategori,
            subkategori: r.kategori,
            kecamatan: r.kecamatan,
            status: r.status,
            slaTeks: r.slaTeks,
            lat: typeof r.lat === "number" ? r.lat : -6.9328,
            lng: typeof r.lng === "number" ? r.lng : 107.7745,
            alamat: r.alamat || r.kecamatan,
          }));
          setTitikList(titikApi);
        }
      } catch {
        // Abaikan
      }
    }
    muatTerbaru();
    return () => {
      aktif = false;
    };
  }, []);

  // Opsi Kecamatan Dinamis
  const opsiKecamatan = useMemo(() => {
    const s = new Set<string>(["Semua kecamatan"]);
    districtReports.forEach((d) => s.add(d.district));
    titikList.forEach((t) => {
      if (t.kecamatan) s.add(t.kecamatan);
    });
    return Array.from(s);
  }, [districtReports, titikList]);

  // Opsi Kategori Dinamis
  const opsiKategori = useMemo(() => {
    const s = new Set<string>([
      "Semua kategori",
      "Infrastruktur Jalan & Jembatan",
      "Penerangan Jalan Umum",
      "Kebersihan & Persampahan",
      "Saluran Air & Drainase",
    ]);
    titikList.forEach((t) => {
      if (t.kategori) s.add(t.kategori);
    });
    return Array.from(s);
  }, [titikList]);

  // Filter titik laporan secara dinamis
  const filteredTitik = useMemo(() => {
    return titikList.filter((item) => {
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
  }, [titikList, filterKecamatan, filterKategori, filterStatus]);

  // Titik laporan terpilih
  const [selectedTitik, setSelectedTitik] = useState<TitikLaporan | null>(null);

  const activeTitik = selectedTitik || filteredTitik[0] || null;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-brand-lembut)]">
      {/* Header Publik Tada! */}
      <header className="w-full border-b border-[var(--garis-default)] bg-[var(--bg-permukaan)]">
        <div className="mx-auto flex h-[64px] w-full max-w-[1440px] items-center justify-between px-6 lg:px-[80px]">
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
              className="flex h-[40px] items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-[16px] text-[16px] font-semibold leading-[24px] text-white transition-opacity hover:opacity-90"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-[24px] px-6 pb-[48px] pt-[32px] lg:px-[80px]">
        {/* Page Heading */}
        <section className="flex w-full flex-col items-start gap-[8px]">
          <h1 className="text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
            Peta &amp; statistik laporan
          </h1>
          <p className="text-[16px] font-normal leading-[24px] text-[var(--teks-sekunder)]">
            Sebaran laporan dan kinerja penanganan di Kabupaten Sumedang. Data
            pribadi pelapor tidak ditampilkan.
          </p>
        </section>

        {/* Filter Row */}
        <section
          aria-label="Filter laporan"
          className="grid w-full grid-cols-1 items-end gap-[16px] sm:grid-cols-2 lg:grid-cols-3"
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
                className="h-[50px] w-full appearance-none bg-transparent pl-4 pr-10 text-[16px] text-[var(--teks-utama)] focus:outline-none"
              >
                {opsiKecamatan.map((opt) => (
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
                className="h-[50px] w-full appearance-none bg-transparent pl-4 pr-10 text-[16px] text-[var(--teks-utama)] focus:outline-none"
              >
                {opsiKategori.map((opt) => (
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
                className="h-[50px] w-full appearance-none bg-transparent pl-4 pr-10 text-[16px] text-[var(--teks-utama)] focus:outline-none"
              >
                <option value="Semua status">Semua status</option>
                <option value="Diproses">Diproses</option>
                <option value="Menunggu Konfirmasi">Menunggu Konfirmasi</option>
                <option value="Tereskalasi">Tereskalasi</option>
                <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                <option value="Selesai">Selesai</option>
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

        {/* Map Real & Selected Report Detail Card */}
        <section className="flex w-full flex-col items-start gap-[24px] lg:flex-row">
          {/* Peta Real OpenStreetMap Sebaran Laporan */}
          <div className="w-full lg:w-[856px] lg:shrink-0">
            <PetaSebaran
              titikList={filteredTitik}
              selectedId={activeTitik?.id}
              onSelectTitik={(t) => setSelectedTitik(t)}
              className="h-[520px] w-full"
            />
          </div>

          {/* Kartu Detail Laporan Terpilih */}
          <aside className="flex w-full shrink-0 flex-col items-start gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm lg:w-[400px]">
            <p className="text-[16px] font-semibold leading-[24px] text-[var(--teks-sekunder)]">
              Laporan terpilih
            </p>

            {activeTitik ? (
              <>
                <div className="flex flex-wrap items-start gap-[8px]">
                  <span
                    className={`inline-flex items-center rounded-[999px] px-[12px] py-[4px] text-[14px] font-semibold leading-[20px] ${
                      activeTitik.status === "Diproses"
                        ? "bg-blue-100 text-blue-800"
                        : activeTitik.status === "Tereskalasi"
                        ? "bg-orange-100 text-orange-900"
                        : activeTitik.status === "Menunggu Konfirmasi"
                        ? "bg-purple-100 text-purple-800"
                        : activeTitik.status === "Selesai"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {activeTitik.status}
                  </span>

                  {activeTitik.slaTeks && (
                    <span
                      className={`inline-flex items-center gap-[4px] rounded-[6px] px-[8px] py-[4px] text-[14px] font-semibold leading-[20px] ${
                        activeTitik.slaTeks.includes("Terlambat")
                          ? "bg-red-50 text-red-800 border border-red-200"
                          : activeTitik.slaTeks.includes("jam")
                          ? "bg-amber-50 text-amber-900 border border-amber-200"
                          : "bg-emerald-50 text-emerald-900 border border-emerald-200"
                      }`}
                    >
                      {activeTitik.slaTeks}
                    </span>
                  )}
                </div>

                <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)] line-clamp-2">
                  {activeTitik.judul}
                </h2>

                <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                  {activeTitik.kategori} · {activeTitik.desa || activeTitik.kecamatan}
                </p>

                {/* Foto / Placeholder */}
                <div className="flex h-[180px] w-full flex-col items-center justify-center gap-[6px] rounded-[10px] bg-slate-100">
                  <img
                    alt=""
                    aria-hidden="true"
                    src="/assets/ikon-gambar.svg"
                    className="size-[32px] shrink-0 opacity-60"
                  />
                  <span className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                    {activeTitik.alamat || "Kabupaten Sumedang"}
                  </span>
                </div>

                <Link
                  href={`/detailLaporan?id=${activeTitik.id}`}
                  className="flex h-[48px] w-full items-center justify-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-[24px] text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)] transition-colors hover:bg-slate-50"
                >
                  Lihat detail
                </Link>
              </>
            ) : (
              <div className="py-12 text-center text-slate-500 w-full">
                Tidak ada laporan yang sesuai dengan filter.
              </div>
            )}
          </aside>
        </section>

        {/* Aggregate Statistics Row */}
        <section
          aria-label="Statistik agregat"
          className="grid w-full grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-4"
        >
          {statistics.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-start gap-[4px] rounded-[16px] border border-[var(--garis-default)] bg-white/85 p-[24px] shadow-sm backdrop-blur-sm"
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

        {/* Category Bar Chart & District Table */}
        <section className="grid w-full grid-cols-1 items-start gap-[24px] lg:grid-cols-2">
          {/* Laporan per kategori */}
          <div className="flex w-full flex-col items-start gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
            <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
              Laporan per kategori
            </h2>

            <div
              className="flex h-[240px] w-full items-end gap-[24px] pt-[8px]"
              role="img"
              aria-label="Grafik batang laporan per kategori dari database"
            >
              {categoryBars.map((bar) => (
                <div
                  key={bar.label}
                  className="flex flex-1 flex-col items-center gap-[6px]"
                >
                  <span className="text-[14px] font-semibold leading-[20px] text-[var(--teks-utama)]">
                    {bar.value}
                  </span>
                  <div
                    style={{ height: `${bar.heightPx}px` }}
                    className="w-[56px] rounded-t-[6px] bg-[var(--brand-500)] transition-all"
                  />
                  <span className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Laporan per kecamatan */}
          <div className="flex w-full flex-col items-start gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
            <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
              Laporan per kecamatan
            </h2>

            <div className="w-full overflow-hidden rounded-[12px] border border-[var(--garis-default)]">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="h-[48px] border-b border-[var(--garis-default)] bg-slate-50">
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
                  {districtReports.map((row) => (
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
        <section className="flex w-full flex-wrap items-center gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[20px] shadow-sm">
          <h2 className="text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)]">
            Pelapor dari kelompok rentan
          </h2>
          <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
            {rentanCount} laporan ({persenRentan}% dari total) berasal dari pelapor lansia, disabilitas, atau ibu hamil. Prioritas penanganan otomatis aktif.
          </p>
        </section>
      </main>
    </div>
  );
}
