"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import BadgeStatus from "@/components/petugas/BadgeStatus";
import LabelSla from "@/components/petugas/LabelSla";
import { LABEL_STATUS, type KondisiSla, type StatusLaporan } from "@/lib/laporan";

export type BarisTugas = {
  id: number;
  kode: string;
  judul: string;
  kategori: string;
  wilayah: string;
  status: StatusLaporan;
  sla: { kondisi: KondisiSla; teks: string };
};

const SEMUA = "";
const PER_HALAMAN = 20;

export default function LaporanTugasClient({
  baris,
  namaPetugas,
}: {
  baris: BarisTugas[];
  namaPetugas: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<string>(SEMUA);
  const [kategori, setKategori] = useState(SEMUA);
  const [wilayah, setWilayah] = useState(SEMUA);
  const [halaman, setHalaman] = useState(0);

  const opsiKategori = useMemo(
    () => [...new Set(baris.map((b) => b.kategori))].sort(),
    [baris]
  );

  const opsiWilayah = useMemo(
    () => [...new Set(baris.map((b) => b.wilayah))].sort(),
    [baris]
  );

  const tersaring = useMemo(
    () =>
      baris.filter(
        (b) =>
          (status === SEMUA || b.status === status) &&
          (kategori === SEMUA || b.kategori === kategori) &&
          (wilayah === SEMUA || b.wilayah === wilayah)
      ),
    [baris, status, kategori, wilayah]
  );

  const jumlahAktif = baris.filter(
    (b) => b.status === "diproses" || b.status === "tereskalasi"
  ).length;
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
      <div className="flex flex-col gap-1">
        <h1 className="text-[32px] leading-[40px] font-extrabold text-[var(--teks-utama)]">
          Laporan tugas
        </h1>
        <p className="text-[16px] leading-[24px] text-[var(--teks-sekunder)]">
          {namaPetugas} · {jumlahAktif} laporan aktif
        </p>
      </div>

      {/* 3 Filter */}
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
        <PilihanFilter
          id="tugas-status"
          label="Status"
          value={status}
          onChange={ubahFilter(setStatus)}
          opsi={[
            { value: SEMUA, label: "Semua status" },
            ...Object.entries(LABEL_STATUS).map(([value, label]) => ({ value, label })),
          ]}
        />
        <PilihanFilter
          id="tugas-kategori"
          label="Kategori"
          value={kategori}
          onChange={ubahFilter(setKategori)}
          opsi={[
            { value: SEMUA, label: "Semua kategori" },
            ...opsiKategori.map((k) => ({ value: k, label: k })),
          ]}
        />
        <PilihanFilter
          id="tugas-wilayah"
          label="Wilayah"
          value={wilayah}
          onChange={ubahFilter(setWilayah)}
          opsi={[
            { value: SEMUA, label: "Semua wilayah" },
            ...opsiWilayah.map((w) => ({ value: w, label: w })),
          ]}
        />
      </div>

      {/* Tabel Laporan Tugas */}
      <div className="w-full overflow-x-auto rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)]">
        <table className="w-full min-w-[860px] border-collapse text-left">
          <thead>
            <tr className="bg-[var(--bg-lembut)] text-[14px] leading-[20px] font-semibold text-[var(--teks-sekunder)]">
              <th className="h-12 w-[140px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                ID
              </th>
              <th className="h-12 border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Judul
              </th>
              <th className="h-12 w-[200px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Kategori
              </th>
              <th className="h-12 w-[240px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Status
              </th>
              <th className="h-12 w-[180px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Tenggat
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
                  Belum ada laporan tugas yang ditugaskan kepada Anda.
                </td>
              </tr>
            ) : (
              tampil.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => router.push(`/tindakLanjut?id=${row.id}`)}
                  className="cursor-pointer bg-[var(--bg-permukaan)] transition-colors hover:bg-[var(--bg-halaman)]"
                >
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] font-medium text-[var(--brand-500)] whitespace-nowrap">
                    {row.kode}
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                    {row.judul}
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                    {row.kategori}
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                    <BadgeStatus status={row.status} />
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                    {row.status === "ditangani" ? (
                      <span className="text-[16px] leading-[24px] text-[var(--teks-utama)]">
                        Menunggu pelapor
                      </span>
                    ) : (
                      <LabelSla kondisi={row.sla.kondisi} teks={row.sla.teks} />
                    )}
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
