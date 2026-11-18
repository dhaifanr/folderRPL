"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import BadgeStatus from "@/components/petugas/BadgeStatus";
import LabelSla from "@/components/petugas/LabelSla";
import type { KondisiSla, StatusLaporan } from "@/lib/laporan";

export type BarisTereskalasi = {
  id: number;
  kode: string;
  judul: string;
  petugas: string | null;
  kategori: string;
  wilayah: string;
  status: StatusLaporan;
  sla: { kondisi: KondisiSla; teks: string };
  tanggalLapor: string | null;
};

const SEMUA = "";
const PER_HALAMAN = 20;

type Props = {
  baris: BarisTereskalasi[];
  namaUnit: string;
};

export default function LaporanTereskalasiClient({ baris, namaUnit }: Props) {
  const [kategori, setKategori] = useState(SEMUA);
  const [wilayah, setWilayah] = useState(SEMUA);
  const [periode, setPeriode] = useState("30");
  const [halaman, setHalaman] = useState(0);

  const opsiKategori = useMemo(
    () => [...new Set(baris.map((b) => b.kategori))].sort(),
    [baris]
  );

  const opsiWilayah = useMemo(
    () => [...new Set(baris.map((b) => b.wilayah))].sort(),
    [baris]
  );

  const tersaring = useMemo(() => {
    const sekarang = Date.now();
    const batasHari = periode === "semua" ? null : Number(periode);
    return baris.filter((b) => {
      if (kategori !== SEMUA && b.kategori !== kategori) return false;
      if (wilayah !== SEMUA && b.wilayah !== wilayah) return false;
      if (batasHari && b.tanggalLapor) {
        const selisihHari =
          (sekarang - new Date(b.tanggalLapor).getTime()) / (1000 * 60 * 60 * 24);
        if (selisihHari > batasHari) return false;
      }
      return true;
    });
  }, [baris, kategori, wilayah, periode]);

  const totalHalaman = Math.max(1, Math.ceil(tersaring.length / PER_HALAMAN));
  const halamanAman = Math.min(halaman, totalHalaman - 1);
  const awal = halamanAman * PER_HALAMAN;
  const tampil = tersaring.slice(awal, awal + PER_HALAMAN);

  function ubahFilter(setter: (v: string) => void) {
    return (v: string) => {
      setter(v);
      setHalaman(0);
    };
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-6 pt-8 pb-12 lg:px-[80px]">
      {/* Judul Halaman */}
      <div className="flex flex-col gap-1">
        <h1 className="text-[32px] leading-[40px] font-extrabold text-[var(--teks-utama)]">
          Laporan tereskalasi
        </h1>
        <p className="text-[16px] leading-[24px] text-[var(--teks-sekunder)]">
          Unit: {namaUnit} · {baris.length} laporan lewat tenggat
        </p>
      </div>

      {/* 3 Filter Dropdown */}
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
        <PilihanFilter
          id="filter-kategori"
          label="Kategori"
          value={kategori}
          onChange={ubahFilter(setKategori)}
          opsi={[
            { value: SEMUA, label: "Semua kategori" },
            ...opsiKategori.map((k) => ({ value: k, label: k })),
          ]}
        />
        <PilihanFilter
          id="filter-wilayah"
          label="Wilayah"
          value={wilayah}
          onChange={ubahFilter(setWilayah)}
          opsi={[
            { value: SEMUA, label: "Semua kecamatan" },
            ...opsiWilayah.map((w) => ({ value: w, label: w })),
          ]}
        />
        <PilihanFilter
          id="filter-periode"
          label="Periode"
          value={periode}
          onChange={ubahFilter(setPeriode)}
          opsi={[
            { value: "30", label: "30 hari terakhir" },
            { value: "7", label: "7 hari terakhir" },
            { value: "90", label: "90 hari terakhir" },
            { value: "semua", label: "Semua waktu" },
          ]}
        />
      </div>

      {/* Tabel Laporan Tereskalasi */}
      <div className="w-full overflow-x-auto rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)]">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="bg-[var(--bg-lembut)] text-[14px] leading-[20px] font-semibold text-[var(--teks-sekunder)]">
              <th className="h-12 w-[140px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                ID
              </th>
              <th className="h-12 border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Judul / petugas sebelumnya
              </th>
              <th className="h-12 w-[200px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Status
              </th>
              <th className="h-12 w-[160px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Terlambat
              </th>
              <th className="h-12 w-[180px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {tampil.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="bg-[var(--bg-permukaan)] px-4 py-12 text-center text-[15px] text-[var(--teks-sekunder)]"
                >
                  Tidak ada laporan tereskalasi yang sesuai dengan filter.
                </td>
              </tr>
            ) : (
              tampil.map((row) => (
                <tr
                  key={row.id}
                  className="bg-[var(--bg-permukaan)] transition-colors hover:bg-[var(--bg-halaman)]"
                >
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)] whitespace-nowrap">
                    {row.kode}
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                    <span className="font-medium">{row.judul}</span>{" "}
                    <span className="text-[var(--teks-sekunder)]">
                      / {row.petugas || "belum ditugaskan"}
                    </span>
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                    <BadgeStatus status={row.status} />
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                    <LabelSla kondisi={row.sla.kondisi} teks={row.sla.teks} />
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                    <Link
                      href={`/tugaskanUlang?id=${row.id}`}
                      className="inline-flex h-10 items-center justify-center rounded-[10px] px-2 text-[16px] leading-[24px] font-semibold text-[var(--brand-500)] transition-colors hover:bg-[var(--bg-brand-lembut)] whitespace-nowrap"
                    >
                      Tugaskan ulang
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
          {tersaring.length === 0
            ? "Menampilkan 0 dari 0 laporan"
            : `Menampilkan ${awal + 1}–${Math.min(
                awal + tampil.length,
                tersaring.length
              )} dari ${tersaring.length} laporan`}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={halamanAman === 0}
            onClick={() => setHalaman((p) => Math.max(0, p - 1))}
            className="flex h-[48px] cursor-pointer items-center justify-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-[24px] text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)] transition-colors hover:bg-[var(--bg-lembut)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Sebelumnya
          </button>
          <button
            type="button"
            disabled={halamanAman >= totalHalaman - 1}
            onClick={() => setHalaman((p) => Math.min(totalHalaman - 1, p + 1))}
            className="flex h-[48px] cursor-pointer items-center justify-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-[24px] text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)] transition-colors hover:bg-[var(--bg-lembut)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </main>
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
