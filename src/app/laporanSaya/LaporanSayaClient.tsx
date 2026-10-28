"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import HeaderWarga from "@/components/HeaderWarga";

export type LaporanItem = {
  id: string;
  kode: string;
  judul: string;
  kategori: string;
  kecamatan: string;
  status:
    | "Menunggu Konfirmasi"
    | "Diproses"
    | "Tereskalasi"
    | "Menunggu Verifikasi"
    | "Selesai";
  slaTeks: string;
  slaTipe: "aman" | "mendekati" | "terlambat" | "selesai";
  penanggungJawab: string;
  linkDetail: string;
};

const DATA_LAPORAN_DEFAULT: LaporanItem[] = [
  {
    id: "1",
    kode: "#TDA-0012",
    judul: "Jalan berlubang di depan SDN Cibeusi",
    kategori: "Jalan Rusak",
    kecamatan: "Jatinangor",
    status: "Menunggu Konfirmasi",
    slaTeks: "Sisa 2 hari",
    slaTipe: "aman",
    penanggungJawab: "Dinas PUPR",
    linkDetail: "/?page=detailLaporan&id=TDA-0012",
  },
  {
    id: "2",
    kode: "#TDA-0018",
    judul: "Lampu jalan mati di Jl. Raya Jatinangor",
    kategori: "Penerangan Jalan",
    kecamatan: "Jatinangor",
    status: "Diproses",
    slaTeks: "Sisa 5 jam",
    slaTipe: "mendekati",
    penanggungJawab: "Kec. Jatinangor",
    linkDetail: "/?page=detailLaporan",
  },
  {
    id: "3",
    kode: "#TDA-0021",
    judul: "Sampah menumpuk di Pasar Tanjungsari",
    kategori: "Kebersihan",
    kecamatan: "Tanjungsari",
    status: "Tereskalasi",
    slaTeks: "Terlambat 3 jam",
    slaTipe: "terlambat",
    penanggungJawab: "DLH",
    linkDetail: "/?page=detailLaporan&id=TDA-0021",
  },
  {
    id: "4",
    kode: "#TDA-0025",
    judul: "Saluran air tersumbat di Desa Sayang",
    kategori: "Drainase",
    kecamatan: "Jatinangor",
    status: "Menunggu Verifikasi",
    slaTeks: "Sisa 3 hari",
    slaTipe: "aman",
    penanggungJawab: "Belum ditugaskan",
    linkDetail: "/?page=detailLaporan&id=TDA-0025",
  },
  {
    id: "5",
    kode: "#TDA-0007",
    judul: "Pohon tumbang di Jl. Cikeruh",
    kategori: "Jalan Rusak",
    kecamatan: "Jatinangor",
    status: "Selesai",
    slaTeks: "Selesai",
    slaTipe: "selesai",
    penanggungJawab: "Dinas PUPR",
    linkDetail: "/?page=detailLaporan&id=TDA-0007",
  },
];

type Props = {
  namaPengguna?: string;
  peranPengguna?: string;
};

export default function LaporanSayaClient({
  namaPengguna = "Renadi Wilantara",
  peranPengguna = "Warga",
}: Props) {
  const [cari, setCari] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua status");
  const [filterKategori, setFilterKategori] = useState("Semua kategori");
  const [filterKecamatan, setFilterKecamatan] = useState("Semua kecamatan");

  const hasilFilter = useMemo(() => {
    return DATA_LAPORAN_DEFAULT.filter((item) => {
      // Filter teks cari (judul / kode)
      if (cari.trim()) {
        const query = cari.toLowerCase();
        const cocokJudul = item.judul.toLowerCase().includes(query);
        const cocokKode = item.kode.toLowerCase().includes(query);
        if (!cocokJudul && !cocokKode) return false;
      }
      // Filter status
      if (filterStatus !== "Semua status" && item.status !== filterStatus) {
        return false;
      }
      // Filter kategori
      if (
        filterKategori !== "Semua kategori" &&
        item.kategori !== filterKategori
      ) {
        return false;
      }
      // Filter kecamatan
      if (
        filterKecamatan !== "Semua kecamatan" &&
        item.kecamatan !== filterKecamatan
      ) {
        return false;
      }
      return true;
    });
  }, [cari, filterStatus, filterKategori, filterKecamatan]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-brand-lembut)]">
      {/* Header Khusus Warga Sesuai Desain WF-05 */}
      <HeaderWarga
        menuAktif="laporanSaya"
        nama={namaPengguna}
        peran={peranPengguna}
      />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-[24px] px-6 pb-[48px] pt-[32px] lg:px-[80px]">
        {/* Baris Judul & Tombol Buat Laporan (node 71:4198) */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
              Laporan saya
            </h1>
            <p className="text-[16px] font-normal leading-[24px] text-[var(--teks-sekunder)]">
              5 laporan · 1 menunggu konfirmasi kamu
            </p>
          </div>

          <Link
            href="/buatLaporan"
            className="inline-flex h-[48px] items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-6 text-[16px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-500)]"
          >
            Buat laporan
          </Link>
        </section>

        {/* Filter Input Grid (node 71:4203) */}
        <section
          aria-label="Filter laporan saya"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {/* Input Cari */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="filter-cari"
              className="text-[16px] font-semibold leading-6 text-[var(--teks-utama)]"
            >
              Cari
            </label>
            <input
              id="filter-cari"
              type="text"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Judul atau kode laporan"
              className="h-[50px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 text-[16px] text-[var(--teks-utama)] placeholder-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none"
            />
          </div>

          {/* Select Status */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="filter-status"
              className="text-[16px] font-semibold leading-6 text-[var(--teks-utama)]"
            >
              Status
            </label>
            <div className="relative flex items-center">
              <select
                id="filter-status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="h-[50px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] pl-4 pr-10 text-[16px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
              >
                <option value="Semua status">Semua status</option>
                <option value="Menunggu Konfirmasi">Menunggu Konfirmasi</option>
                <option value="Diproses">Diproses</option>
                <option value="Tereskalasi">Tereskalasi</option>
                <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                <option value="Selesai">Selesai</option>
              </select>
              <img
                alt=""
                aria-hidden="true"
                src="/assets/ikon-chevron-bawah.svg"
                className="pointer-events-none absolute right-4 size-5"
              />
            </div>
          </div>

          {/* Select Kategori */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="filter-kategori"
              className="text-[16px] font-semibold leading-6 text-[var(--teks-utama)]"
            >
              Kategori
            </label>
            <div className="relative flex items-center">
              <select
                id="filter-kategori"
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className="h-[50px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] pl-4 pr-10 text-[16px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
              >
                <option value="Semua kategori">Semua kategori</option>
                <option value="Jalan Rusak">Jalan Rusak</option>
                <option value="Penerangan Jalan">Penerangan Jalan</option>
                <option value="Kebersihan">Kebersihan</option>
                <option value="Drainase">Drainase</option>
              </select>
              <img
                alt=""
                aria-hidden="true"
                src="/assets/ikon-chevron-bawah.svg"
                className="pointer-events-none absolute right-4 size-5"
              />
            </div>
          </div>

          {/* Select Kecamatan */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="filter-kecamatan"
              className="text-[16px] font-semibold leading-6 text-[var(--teks-utama)]"
            >
              Kecamatan
            </label>
            <div className="relative flex items-center">
              <select
                id="filter-kecamatan"
                value={filterKecamatan}
                onChange={(e) => setFilterKecamatan(e.target.value)}
                className="h-[50px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] pl-4 pr-10 text-[16px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
              >
                <option value="Semua kecamatan">Semua kecamatan</option>
                <option value="Jatinangor">Jatinangor</option>
                <option value="Cimanggung">Cimanggung</option>
                <option value="Tanjungsari">Tanjungsari</option>
              </select>
              <img
                alt=""
                aria-hidden="true"
                src="/assets/ikon-chevron-bawah.svg"
                className="pointer-events-none absolute right-4 size-5"
              />
            </div>
          </div>
        </section>

        {/* Tabel Laporan Saya (node 71:4208) */}
        <section className="w-full overflow-hidden rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left">
              <thead>
                <tr className="h-12 border-b border-[var(--garis-default)] bg-slate-50/70 text-[14px] font-semibold text-[var(--teks-sekunder)]">
                  <th className="px-4 py-3 w-[140px]">Kode</th>
                  <th className="px-4 py-3">Judul</th>
                  <th className="px-4 py-3 w-[180px]">Kategori</th>
                  <th className="px-4 py-3 w-[220px]">Status</th>
                  <th className="px-4 py-3 w-[160px]">Sisa waktu</th>
                  <th className="px-4 py-3 w-[200px]">Penanggung jawab</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--garis-default)] text-[14px]">
                {hasilFilter.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-[var(--teks-sekunder)]"
                    >
                      Tidak ada laporan yang sesuai dengan filter.
                    </td>
                  </tr>
                ) : (
                  hasilFilter.map((row) => (
                    <tr
                      key={row.id}
                      className="h-12 transition-colors hover:bg-slate-50/60"
                    >
                      {/* Kode Laporan */}
                      <td className="px-4 py-3 font-semibold text-[var(--brand-500)]">
                        <Link
                          href={row.linkDetail}
                          className="hover:underline focus-visible:outline-none"
                        >
                          {row.kode}
                        </Link>
                      </td>

                      {/* Judul Laporan */}
                      <td className="px-4 py-3 font-medium text-[var(--teks-utama)]">
                        <Link
                          href={row.linkDetail}
                          className="hover:text-[var(--brand-500)] transition-colors"
                        >
                          {row.judul}
                        </Link>
                      </td>

                      {/* Kategori */}
                      <td className="px-4 py-3 text-[var(--teks-sekunder)]">
                        {row.kategori}
                      </td>

                      {/* Badge Status (node 71:4221 dll) */}
                      <td className="px-4 py-3">
                        <StatusBadge status={row.status} />
                      </td>

                      {/* Label SLA (node 71:4223 dll) */}
                      <td className="px-4 py-3">
                        <SlaBadge tipe={row.slaTipe} teks={row.slaTeks} />
                      </td>

                      {/* Penanggung Jawab */}
                      <td className="px-4 py-3 text-[var(--teks-utama)]">
                        {row.penanggungJawab}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Baris Pagination (node 71:4260) */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] leading-5 text-[var(--teks-sekunder)]">
            Menampilkan 1–{hasilFilter.length} dari {hasilFilter.length} laporan
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled
              className="inline-flex h-10 items-center justify-center rounded-[8px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] px-4 text-[14px] font-semibold text-[var(--teks-samar)] opacity-60 cursor-not-allowed"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled
              className="inline-flex h-10 items-center justify-center rounded-[8px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] px-4 text-[14px] font-semibold text-[var(--teks-samar)] opacity-60 cursor-not-allowed"
            >
              Berikutnya
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status:
    | "Menunggu Konfirmasi"
    | "Diproses"
    | "Tereskalasi"
    | "Menunggu Verifikasi"
    | "Selesai";
}) {
  switch (status) {
    case "Menunggu Konfirmasi":
      return (
        <span className="inline-flex items-center rounded-full bg-purple-100 px-3 py-1 text-[13px] font-semibold text-purple-800">
          Menunggu Konfirmasi
        </span>
      );
    case "Diproses":
      return (
        <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-[13px] font-semibold text-blue-800">
          Diproses
        </span>
      );
    case "Tereskalasi":
      return (
        <span className="inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-[13px] font-semibold text-orange-900">
          Tereskalasi
        </span>
      );
    case "Menunggu Verifikasi":
      return (
        <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-[13px] font-semibold text-amber-900">
          Menunggu Verifikasi
        </span>
      );
    case "Selesai":
      return (
        <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-[13px] font-semibold text-emerald-800">
          Selesai
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-[13px] font-semibold text-slate-800">
          {status}
        </span>
      );
  }
}

function SlaBadge({
  tipe,
  teks,
}: {
  tipe: "aman" | "mendekati" | "terlambat" | "selesai";
  teks: string;
}) {
  if (tipe === "selesai") {
    return <span className="text-[14px] text-slate-500">{teks}</span>;
  }

  if (tipe === "terlambat") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-red-50 px-2.5 py-1 text-[13px] font-semibold text-red-800 border border-red-200/60">
        <svg
          className="size-3.5 shrink-0"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
            clipRule="evenodd"
          />
        </svg>
        {teks}
      </span>
    );
  }

  if (tipe === "mendekati") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-amber-50 px-2.5 py-1 text-[13px] font-semibold text-amber-900 border border-amber-200/60">
        <img
          alt=""
          aria-hidden="true"
          src="/assets/icon-clock-yellow.svg"
          className="size-3.5 shrink-0"
        />
        {teks}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-emerald-50 px-2.5 py-1 text-[13px] font-semibold text-emerald-900 border border-emerald-200/60">
      <img
        alt=""
        aria-hidden="true"
        src="/assets/icon-clock-green.svg"
        className="size-3.5 shrink-0"
      />
      {teks}
    </span>
  );
}

