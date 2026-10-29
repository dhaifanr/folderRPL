"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import BadgeStatus from "@/components/petugas/BadgeStatus";
import LabelSla from "@/components/petugas/LabelSla";
import Tombol from "@/components/Tombol";
import { LABEL_STATUS, type KondisiSla, type StatusLaporan } from "@/lib/laporan";

export type BarisAntrean = {
  id: number;
  kode: string;
  judul: string;
  petugas: string | null;
  kategori: string;
  wilayah: string;
  status: StatusLaporan;
  sla: { kondisi: KondisiSla; teks: string };
};

const SEMUA = "";
const PER_HALAMAN = 20;

type Props = {
  baris: BarisAntrean[];
  wilayah: string[];
  bukanKoordinator: boolean;
};

export default function AntreanVerifikasiClient({ baris, wilayah, bukanKoordinator }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<string>("menunggu_verifikasi");
  const [kategori, setKategori] = useState(SEMUA);
  const [filterWilayah, setFilterWilayah] = useState(wilayah.length === 1 ? wilayah[0] : SEMUA);
  const [halaman, setHalaman] = useState(0);

  const opsiKategori = useMemo(
    () => [...new Set(baris.map((b) => b.kategori))].sort(),
    [baris]
  );

  const tersaring = useMemo(
    () =>
      baris.filter(
        (b) =>
          (status === SEMUA || b.status === status) &&
          (kategori === SEMUA || b.kategori === kategori) &&
          (filterWilayah === SEMUA || b.wilayah === filterWilayah)
      ),
    [baris, status, kategori, filterWilayah]
  );

  const jumlahMenunggu = baris.filter((b) => b.status === "menunggu_verifikasi").length;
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

  const keteranganWilayah = wilayah.length === 1 ? `Kec. ${wilayah[0]}` : `${wilayah.length} wilayah`;

  return (
    <main className="flex w-full flex-col gap-6 px-4 pt-8 pb-12 sm:px-20">
      <div className="flex flex-col gap-1">
        <h1 className="text-[32px] leading-10 font-extrabold text-teks-utama">Antrean verifikasi</h1>
        <p className="text-base leading-6 text-teks-sekunder">
          {bukanKoordinator
            ? "Akun Anda belum ditetapkan sebagai koordinator unit layanan."
            : `${keteranganWilayah} · ${jumlahMenunggu} laporan menunggu verifikasi`}
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
        <PilihanFilter
          id="filter-status"
          label="Status"
          value={status}
          onChange={ubahFilter(setStatus)}
          opsi={[
            { value: SEMUA, label: "Semua status" },
            ...Object.entries(LABEL_STATUS).map(([value, label]) => ({ value, label })),
          ]}
        />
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
          value={filterWilayah}
          onChange={ubahFilter(setFilterWilayah)}
          opsi={[
            ...(wilayah.length > 1 ? [{ value: SEMUA, label: "Semua wilayah" }] : []),
            ...wilayah.map((w) => ({ value: w, label: w })),
          ]}
        />
      </div>

      <div className="w-full overflow-x-auto rounded-sudut-lg border border-garis-default">
        <table className="w-full min-w-[900px] border-collapse text-left">
          <thead>
            <tr className="bg-bg-lembut text-sm leading-5 font-semibold text-teks-sekunder">
              <Kepala className="w-[140px]">ID</Kepala>
              <Kepala>Judul / petugas</Kepala>
              <Kepala className="w-[200px]">Kategori</Kepala>
              <Kepala className="w-[240px]">Status</Kepala>
              <Kepala className="w-[180px]">Tenggat</Kepala>
            </tr>
          </thead>
          <tbody className="bg-bg-permukaan text-base leading-6 text-teks-utama">
            {tampil.map((b) => {
              const href = `/verifikasiLaporan?id=${b.id}`;
              return (
                <tr
                  key={b.id}
                  onClick={() => router.push(href)}
                  className="h-12 cursor-pointer border-b border-garis-default last:border-b-0 hover:bg-bg-halaman"
                >
                  <td className="px-4 whitespace-nowrap">
                    <Link href={href} className="hover:underline" onClick={(e) => e.stopPropagation()}>
                      {b.kode}
                    </Link>
                  </td>
                  <td className="px-4">
                    {b.judul} / {b.petugas ?? "belum ditugaskan"}
                  </td>
                  <td className="px-4 whitespace-nowrap">{b.kategori}</td>
                  <td className="px-4">
                    <BadgeStatus status={b.status} />
                  </td>
                  <td className="px-4">
                    <LabelSla kondisi={b.sla.kondisi} teks={b.sla.teks} />
                  </td>
                </tr>
              );
            })}
            {tampil.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-teks-sekunder">
                  Tidak ada laporan yang cocok dengan filter ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <p className="text-sm leading-5 text-teks-sekunder">
          {tersaring.length === 0
            ? "Menampilkan 0 laporan"
            : `Menampilkan ${awal + 1}–${awal + tampil.length} dari ${tersaring.length} laporan`}{" "}
          · {PER_HALAMAN} baris per halaman
        </p>
        <div className="flex gap-2">
          <Tombol
            varian="sekunder"
            disabled={halamanAman === 0}
            onClick={() => setHalaman(halamanAman - 1)}
            className="disabled:opacity-50"
          >
            Sebelumnya
          </Tombol>
          <Tombol
            varian="sekunder"
            disabled={halamanAman >= totalHalaman - 1}
            onClick={() => setHalaman(halamanAman + 1)}
            className="disabled:opacity-50"
          >
            Berikutnya
          </Tombol>
        </div>
      </div>
    </main>
  );
}

function Kepala({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <th scope="col" className={`h-12 border-b border-garis-default px-4 ${className}`}>
      {children}
    </th>
  );
}

type PilihanFilterProps = {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  opsi: { value: string; label: string }[];
};

function PilihanFilter({ id, label, value, onChange, opsi }: PilihanFilterProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-base leading-6 font-semibold text-teks-utama">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full cursor-pointer appearance-none rounded-sudut-md border border-garis-tegas bg-bg-permukaan py-3 pr-11 pl-4 text-base leading-6 text-teks-utama outline-none focus:border-aksi-utama focus:ring-2 focus:ring-aksi-utama/30"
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
          className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
        />
      </div>
    </div>
  );
}
