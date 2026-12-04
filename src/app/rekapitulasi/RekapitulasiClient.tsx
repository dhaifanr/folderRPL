"use client";

import { useMemo, useState } from "react";
import { LABEL_STATUS, type StatusLaporan } from "@/lib/laporan";

export type RekapLaporanItem = {
  id: number;
  judul: string;
  status: string;
  kategoriGrup: "Jalan" | "Penerangan" | "Sampah" | "Drainase";
  kategoriPanjang: string;
  kategoriAsli: string;
  kecamatan: string;
  tanggalLapor: string;
  pernahTerlambat: boolean;
  durasiHari: number | null;
  rating: number | null;
};

const GRUP_URUT: {
  singkat: "Jalan" | "Penerangan" | "Sampah" | "Drainase";
  panjang: string;
}[] = [
  { singkat: "Jalan", panjang: "Infrastruktur" },
  { singkat: "Penerangan", panjang: "Penerangan jalan" },
  { singkat: "Sampah", panjang: "Kebersihan dan sampah" },
  { singkat: "Drainase", panjang: "Drainase" },
];

type Props = {
  items: RekapLaporanItem[];
  namaUnit: string;
  kecamatanList: string[];
};

export default function RekapitulasiClient({
  items,
  namaUnit,
  kecamatanList,
}: Props) {
  const [periode, setPeriode] = useState("semua");
  const [kategori, setKategori] = useState("semua");
  const [kecamatan, setKecamatan] = useState("semua");
  const [status, setStatus] = useState("semua");

  const tersaring = useMemo(() => {
    const now = Date.now();
    return items.filter((item) => {
      if (periode !== "semua" && item.tanggalLapor) {
        const diffDays =
          (now - new Date(item.tanggalLapor).getTime()) / (1000 * 60 * 60 * 24);
        if (periode === "7" && diffDays > 7) return false;
        if (periode === "30" && diffDays > 30) return false;
        if (periode === "90" && diffDays > 90) return false;
      }
      if (kategori !== "semua" && item.kategoriGrup !== kategori) return false;
      if (kecamatan !== "semua" && item.kecamatan !== kecamatan) return false;
      if (status !== "semua" && item.status !== status) return false;
      return true;
    });
  }, [items, periode, kategori, kecamatan, status]);

  const metrik = useMemo(() => {
    const masuk = tersaring.length;
    const selesai = tersaring.filter((i) => i.status === "selesai").length;
    const persenSelesai = masuk > 0 ? Math.round((selesai / masuk) * 100) : 0;
    const terlambat = tersaring.filter((i) => i.pernahTerlambat).length;
    const berRating = tersaring.filter((i) => i.rating != null);
    const rataRating =
      berRating.length > 0
        ? (
            berRating.reduce((acc, i) => acc + (i.rating || 0), 0) /
            berRating.length
          )
            .toFixed(1)
            .replace(".", ",")
        : "—";

    return {
      masuk: String(masuk),
      selesai: `${selesai} (${persenSelesai}%)`,
      terlambat: String(terlambat),
      labelKepuasan: `Kepuasan (${berRating.length} penilaian)`,
      nilaiKepuasan: berRating.length > 0 ? `${rataRating} / 5` : "—",
    };
  }, [tersaring]);

  // Grafik 1: Laporan per kategori
  const barKategori = useMemo(() => {
    const counts = GRUP_URUT.map((g) => ({
      label: g.singkat,
      count: tersaring.filter((i) => i.kategoriGrup === g.singkat).length,
    }));
    const max = Math.max(...counts.map((c) => c.count), 1);
    return counts.map((c) => ({
      ...c,
      heightPx: c.count === 0 ? 12 : Math.max(20, Math.round((c.count / max) * 136)),
    }));
  }, [tersaring]);

  // Grafik 2: Keterlambatan per minggu (4 minggu terakhir berdasarkan tanggal lapor)
  const barMinggu = useMemo(() => {
    const now = Date.now();
    const buckets = [0, 0, 0, 0];
    tersaring.forEach((item) => {
      if (!item.pernahTerlambat || !item.tanggalLapor) return;
      const ageDays =
        (now - new Date(item.tanggalLapor).getTime()) / (1000 * 60 * 60 * 24);
      if (ageDays <= 7) buckets[3]++;
      else if (ageDays <= 14) buckets[2]++;
      else if (ageDays <= 21) buckets[1]++;
      else buckets[0]++;
    });
    const max = Math.max(...buckets, 1);
    return buckets.map((count, idx) => ({
      label: `Minggu ${idx + 1}`,
      count,
      heightPx: count === 0 ? 12 : Math.max(20, Math.round((count / max) * 136)),
    }));
  }, [tersaring]);

  // Tabel Rekapitulasi per Kategori
  const tabelBaris = useMemo(() => {
    return GRUP_URUT.map((g) => {
      const grupItems = tersaring.filter((i) => i.kategoriGrup === g.singkat);
      const masuk = grupItems.length;
      const selesai = grupItems.filter((i) => i.status === "selesai").length;
      const terlambat = grupItems.filter((i) => i.pernahTerlambat).length;

      const durasiList = grupItems
        .map((i) => i.durasiHari)
        .filter((d): d is number => d != null);
      const rataDurasi =
        durasiList.length > 0
          ? `${(
              durasiList.reduce((a, b) => a + b, 0) / durasiList.length
            )
              .toFixed(1)
              .replace(".", ",")} hari`
          : "—";

      const ratingList = grupItems
        .map((i) => i.rating)
        .filter((r): r is number => r != null);
      const rataRating =
        ratingList.length > 0
          ? (ratingList.reduce((a, b) => a + b, 0) / ratingList.length)
              .toFixed(1)
              .replace(".", ",")
          : "—";

      return {
        kategori: g.panjang,
        masuk,
        selesai,
        terlambat,
        rataDurasi,
        rataRating,
      };
    });
  }, [tersaring]);

  function escapeCsvCell(val: string | number) {
    const str = String(val ?? "");
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  function handleUnduhCsv() {
    const header = [
      "Kategori",
      "Masuk",
      "Selesai",
      "Pernah Terlambat",
      "Rata-rata Penanganan",
      "Kepuasan",
    ];
    const rows = tabelBaris.map((r) => [
      escapeCsvCell(r.kategori),
      r.masuk,
      r.selesai,
      r.terlambat,
      escapeCsvCell(r.rataDurasi),
      escapeCsvCell(r.rataRating),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rekapitulasi-laporan-sumedang-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-6 pt-8 pb-12 lg:px-[80px]">
      {/* Header Judul + Unduh CSV */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-[32px] leading-[40px] font-extrabold text-[var(--teks-utama)]">
            Rekapitulasi laporan
          </h1>
          <p className="text-[16px] leading-[24px] text-[var(--teks-sekunder)]">
            Unit: {namaUnit}
          </p>
        </div>

        <button
          type="button"
          onClick={handleUnduhCsv}
          className="flex h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-6 text-[16px] leading-[24px] font-semibold text-white transition-colors hover:bg-[var(--brand-600)]"
        >
          Unduh CSV
        </button>
      </div>

      {/* 4 Filter Dropdown */}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <PilihanFilter
          id="rekap-periode"
          label="Periode"
          value={periode}
          onChange={setPeriode}
          opsi={[
            { value: "semua", label: "Semua waktu" },
            { value: "30", label: "30 hari terakhir" },
            { value: "7", label: "7 hari terakhir" },
            { value: "90", label: "90 hari terakhir" },
          ]}
        />
        <PilihanFilter
          id="rekap-kategori"
          label="Kategori"
          value={kategori}
          onChange={setKategori}
          opsi={[
            { value: "semua", label: "Semua kategori" },
            ...GRUP_URUT.map((g) => ({ value: g.singkat, label: g.panjang })),
          ]}
        />
        <PilihanFilter
          id="rekap-kecamatan"
          label="Kecamatan"
          value={kecamatan}
          onChange={setKecamatan}
          opsi={[
            { value: "semua", label: "Semua kecamatan" },
            ...kecamatanList.map((k) => ({ value: k, label: k })),
          ]}
        />
        <PilihanFilter
          id="rekap-status"
          label="Status"
          value={status}
          onChange={setStatus}
          opsi={[
            { value: "semua", label: "Semua status" },
            ...(Object.entries(LABEL_STATUS) as [StatusLaporan, string][]).map(
              ([value, label]) => ({ value, label })
            ),
          ]}
        />
      </div>

      {/* 4 Kartu Metrik Ringkasan */}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KartuMetrik label="Laporan masuk" nilai={metrik.masuk} />
        <KartuMetrik label="Selesai" nilai={metrik.selesai} />
        <KartuMetrik label="Pernah terlambat" nilai={metrik.terlambat} />
        <KartuMetrik label={metrik.labelKepuasan} nilai={metrik.nilaiKepuasan} />
      </div>

      {/* 2 Grafik Batang */}
      <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="flex flex-col gap-3 rounded-[20px] border border-white/80 bg-white/90 p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)] backdrop-blur-md">
          <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
            Laporan per kategori
          </h2>
          <div className="flex h-[220px] w-full items-end gap-4 pt-2 sm:gap-6">
            {barKategori.map((b) => (
              <div
                key={b.label}
                className="flex flex-1 flex-col items-center gap-1.5 min-w-0"
              >
                <span className="text-[14px] leading-[20px] font-semibold text-[var(--teks-utama)]">
                  {b.count}
                </span>
                <div
                  className="w-[44px] sm:w-[56px] rounded-t-[6px] bg-[var(--brand-500)] transition-all duration-300"
                  style={{ height: `${b.heightPx}px` }}
                />
                <span className="truncate text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                  {b.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-[20px] border border-white/80 bg-white/90 p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)] backdrop-blur-md">
          <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
            Keterlambatan per minggu
          </h2>
          <div className="flex h-[220px] w-full items-end gap-4 pt-2 sm:gap-6">
            {barMinggu.map((b) => (
              <div
                key={b.label}
                className="flex flex-1 flex-col items-center gap-1.5 min-w-0"
              >
                <span className="text-[14px] leading-[20px] font-semibold text-[var(--teks-utama)]">
                  {b.count}
                </span>
                <div
                  className="w-[44px] sm:w-[56px] rounded-t-[6px] bg-[var(--brand-500)] transition-all duration-300"
                  style={{ height: `${b.heightPx}px` }}
                />
                <span className="truncate text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                  {b.label}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Tabel Rekapitulasi Per Kategori */}
      <div className="w-full overflow-x-auto rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)]">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="bg-[var(--bg-lembut)] text-[14px] leading-[20px] font-semibold text-[var(--teks-sekunder)]">
              <th className="h-12 border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Kategori
              </th>
              <th className="h-12 w-[120px] border-b border-[var(--garis-default)] px-4 py-3 text-right font-semibold">
                Masuk
              </th>
              <th className="h-12 w-[120px] border-b border-[var(--garis-default)] px-4 py-3 text-right font-semibold">
                Selesai
              </th>
              <th className="h-12 w-[180px] border-b border-[var(--garis-default)] px-4 py-3 text-right font-semibold">
                Pernah terlambat
              </th>
              <th className="h-12 w-[220px] border-b border-[var(--garis-default)] px-4 py-3 text-right font-semibold">
                Rata-rata penanganan
              </th>
              <th className="h-12 w-[140px] border-b border-[var(--garis-default)] px-4 py-3 text-right font-semibold">
                Kepuasan
              </th>
            </tr>
          </thead>
          <tbody>
            {tabelBaris.map((row) => (
              <tr
                key={row.kategori}
                className="bg-[var(--bg-permukaan)] transition-colors hover:bg-[var(--bg-halaman)]"
              >
                <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                  {row.kategori}
                </td>
                <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-right text-[16px] leading-[24px] text-[var(--teks-utama)]">
                  {row.masuk}
                </td>
                <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-right text-[16px] leading-[24px] text-[var(--teks-utama)]">
                  {row.selesai}
                </td>
                <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-right text-[16px] leading-[24px] text-[var(--teks-utama)]">
                  {row.terlambat}
                </td>
                <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-right text-[16px] leading-[24px] text-[var(--teks-utama)]">
                  {row.rataDurasi}
                </td>
                <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-right text-[16px] leading-[24px] text-[var(--teks-utama)]">
                  {row.rataRating}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

function KartuMetrik({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-[48px] border border-white/80 bg-white/85 px-7 py-5 shadow-[0_8px_28px_rgba(15,23,42,0.06)] backdrop-blur-md">
      <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">{label}</p>
      <p className="text-[24px] leading-[32px] font-bold text-[var(--teks-utama)]">
        {nilai}
      </p>
    </div>
  );
}

function PilihanFilter({
  id,
  label,
  value,
  onChange,
  opsi,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  opsi: { value: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[48px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] py-3 pl-4 pr-10 text-[16px] leading-[24px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
        >
          {opsi.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <img
          alt=""
          src="/assets/petugas/ikon-chevron-bawah.svg"
          width={20}
          height={20}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
        />
      </div>
    </div>
  );
}
