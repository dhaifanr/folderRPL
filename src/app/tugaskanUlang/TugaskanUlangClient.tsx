"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BadgeStatus from "@/components/petugas/BadgeStatus";
import LabelSla from "@/components/petugas/LabelSla";
import type { KondisiSla, StatusLaporan } from "@/lib/laporan";

export type PeriodeSlaBaris = {
  periode: string;
  mulai: string;
  tenggat: string;
  berakhir: string;
  terlambat: string;
};

export type RiwayatBaris = {
  status: string;
  waktu: string;
  catatan?: string;
  aktif?: boolean;
};

export type OpsiPetugas = {
  id: number;
  nama: string;
  unit: string;
};

type Props = {
  idLaporan: number;
  kode: string;
  judul: string;
  deskripsi: string;
  status: StatusLaporan;
  sla: { kondisi: KondisiSla; teks: string };
  metaTeks: string;
  fotoList: { id: number; url: string; label: string }[];
  periodeSla: PeriodeSlaBaris[];
  riwayat: RiwayatBaris[];
  opsiPetugas: OpsiPetugas[];
  petugasSebelumnya: string;
  tenggatLama: string;
  namaUnit: string;
};

function defaultTenggatInput() {
  const target = new Date(Date.now() + 48 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(
    target.getDate()
  )}T${pad(target.getHours())}:${pad(target.getMinutes())}`;
}

export default function TugaskanUlangClient({
  idLaporan,
  kode,
  judul,
  deskripsi,
  status,
  sla,
  metaTeks,
  fotoList,
  periodeSla,
  riwayat,
  opsiPetugas,
  petugasSebelumnya,
  tenggatLama,
  namaUnit,
}: Props) {
  const router = useRouter();
  const [idPetugas, setIdPetugas] = useState("");
  const [tenggatBaru, setTenggatBaru] = useState(defaultTenggatInput);
  const [alasan, setAlasan] = useState("");
  const [memproses, setMemproses] = useState(false);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [berhasil, setBerhasil] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPesanError(null);

    if (!idPetugas) {
      setPesanError("Pilih petugas penanggung jawab terlebih dahulu.");
      return;
    }
    if (!tenggatBaru) {
      setPesanError("Tentukan tenggat baru penanganan.");
      return;
    }
    if (!alasan.trim()) {
      setPesanError("Isi alasan penugasan ulang sebelum menyimpan.");
      return;
    }

    setMemproses(true);
    try {
      const res = await fetch("/api/pimpinan/tugaskan-ulang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_laporan: idLaporan,
          id_petugas: Number(idPetugas),
          tenggat_baru: new Date(tenggatBaru).toISOString(),
          alasan: alasan.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPesanError(data.message || "Gagal menyimpan penugasan ulang.");
        return;
      }
      setBerhasil(true);
      router.refresh();
    } catch {
      setPesanError("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
    } finally {
      setMemproses(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-6 pt-8 pb-12 lg:px-[80px]">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px] leading-[20px]">
        <Link
          href="/laporanTereskalasi"
          className="text-[var(--brand-500)] hover:underline"
        >
          Laporan tereskalasi
        </Link>
        <span className="text-[var(--teks-samar)]">/</span>
        <span className="text-[var(--brand-500)]">{kode}</span>
      </nav>

      {/* Header Laporan */}
      <div className="flex flex-col gap-3">
        <h1 className="text-[32px] leading-[40px] font-extrabold text-[var(--teks-utama)]">
          {judul}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <BadgeStatus status={berhasil ? "diproses" : status} />
          <LabelSla kondisi={sla.kondisi} teks={sla.teks} />
        </div>
        <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">{metaTeks}</p>
      </div>

      {/* Konten 2 Kolom */}
      <div className="flex w-full flex-col items-start gap-6 lg:flex-row">
        {/* Kolom Kiri */}
        <div className="flex w-full flex-1 flex-col gap-6 min-w-0">
          {/* Card Foto */}
          <section className="flex flex-col gap-4 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)]">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
              Foto
            </h2>
            {fotoList.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {fotoList.map((f) => (
                  <div
                    key={f.id}
                    className="relative h-[160px] overflow-hidden rounded-[10px] bg-[var(--bg-lembut)]"
                  >
                    <img
                      src={f.url}
                      alt={f.label}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="flex h-[160px] flex-col items-center justify-center gap-1.5 rounded-[10px] bg-[var(--bg-lembut)]"
                  >
                    <img
                      alt=""
                      src="/assets/petugas/ikon-gambar.svg"
                      width={32}
                      height={32}
                    />
                    <span className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                      Foto laporan {n}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Card Deskripsi */}
          <section className="flex flex-col gap-3 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)]">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
              Deskripsi
            </h2>
            <p className="text-[16px] leading-[24px] text-[var(--teks-sekunder)]">
              {deskripsi}
            </p>
          </section>

          {/* Card Periode SLA */}
          <section className="flex flex-col gap-3 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)]">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
              Periode SLA
            </h2>
            <div className="w-full overflow-x-auto rounded-[12px] border border-[var(--garis-default)]">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="bg-[var(--bg-lembut)] text-[14px] leading-[20px] font-semibold text-[var(--teks-sekunder)]">
                    <th className="h-12 border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                      Periode
                    </th>
                    <th className="h-12 w-[140px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                      Mulai
                    </th>
                    <th className="h-12 w-[140px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                      Tenggat
                    </th>
                    <th className="h-12 w-[140px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                      Berakhir
                    </th>
                    <th className="h-12 w-[115px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                      Terlambat
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {periodeSla.map((p, idx) => (
                    <tr key={idx} className="bg-[var(--bg-permukaan)]">
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[15px] leading-[22px] text-[var(--teks-utama)]">
                        {p.periode}
                      </td>
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[15px] leading-[22px] text-[var(--teks-utama)] whitespace-nowrap">
                        {p.mulai}
                      </td>
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[15px] leading-[22px] text-[var(--teks-utama)] whitespace-nowrap">
                        {p.tenggat}
                      </td>
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[15px] leading-[22px] text-[var(--teks-utama)] whitespace-nowrap">
                        {p.berakhir}
                      </td>
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[15px] leading-[22px] text-[var(--teks-utama)] whitespace-nowrap">
                        {p.terlambat}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Card Riwayat Penanganan */}
          <section className="flex flex-col gap-3 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)]">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
              Riwayat penanganan
            </h2>
            {riwayat.length === 0 ? (
              <p className="text-[14px] text-[var(--teks-sekunder)]">
                Belum ada riwayat penanganan tercatat.
              </p>
            ) : (
              <div className="flex flex-col">
                {riwayat.map((item, idx) => {
                  const terakhir = idx === riwayat.length - 1;
                  return (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="flex flex-col items-center self-stretch pt-1.5">
                        <img
                          alt=""
                          src={
                            item.aktif
                              ? "/assets/petugas/titik-riwayat-aktif.svg"
                              : "/assets/timeline-dot-gray.svg"
                          }
                          width={14}
                          height={14}
                          className="shrink-0"
                        />
                        {!terakhir && (
                          <div className="mt-1 w-[2px] flex-1 bg-[var(--garis-tegas)]" />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col gap-0.5 pb-5">
                        <p
                          className={`text-[16px] leading-[24px] font-semibold ${
                            item.aktif
                              ? "text-[var(--brand-500)]"
                              : "text-[var(--teks-utama)]"
                          }`}
                        >
                          {item.status}
                        </p>
                        <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                          {item.waktu}
                        </p>
                        {item.catatan && (
                          <p className="text-[16px] leading-[24px] text-[var(--teks-utama)]">
                            {item.catatan}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Kolom Kanan */}
        <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[400px]">
          {/* Panel Penugasan Ulang */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 rounded-[12px] border-2 border-[var(--brand-500)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)]"
          >
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
              Penugasan ulang
            </h2>
            <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
              Tetapkan petugas dan tenggat baru. Keterlambatan periode lama tetap tercatat.
            </p>

            {berhasil && (
              <div className="rounded-[10px] border border-emerald-200 bg-emerald-50 p-3 text-[14px] text-emerald-900">
                <p className="font-semibold">Penugasan ulang berhasil disimpan.</p>
                <Link
                  href="/laporanTereskalasi"
                  className="mt-1 inline-block font-semibold text-[var(--brand-500)] hover:underline"
                >
                  Kembali ke daftar laporan tereskalasi →
                </Link>
              </div>
            )}

            {pesanError && (
              <div className="rounded-[10px] border border-red-200 bg-red-50 p-3 text-[14px] text-[var(--teks-bahaya)]">
                {pesanError}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label
                htmlFor="petugas-select"
                className="flex gap-1 text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
              >
                <span>Petugas penanggung jawab</span>
                <span className="text-[var(--teks-bahaya)]">*</span>
              </label>
              <div className="relative">
                <select
                  id="petugas-select"
                  value={idPetugas}
                  onChange={(e) => setIdPetugas(e.target.value)}
                  disabled={berhasil || memproses}
                  className="h-[48px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] py-3 pl-4 pr-10 text-[16px] leading-[24px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none disabled:opacity-60"
                >
                  <option value="">Pilih petugas di unit ini</option>
                  {opsiPetugas.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nama} ({p.unit})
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

            <div className="flex flex-col gap-2">
              <label
                htmlFor="tenggat-baru"
                className="flex gap-1 text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
              >
                <span>Tenggat baru</span>
                <span className="text-[var(--teks-bahaya)]">*</span>
              </label>
              <input
                id="tenggat-baru"
                type="datetime-local"
                value={tenggatBaru}
                onChange={(e) => setTenggatBaru(e.target.value)}
                disabled={berhasil || memproses}
                className="h-[48px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none disabled:opacity-60"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="alasan-ulang"
                className="flex gap-1 text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
              >
                <span>Alasan penugasan ulang</span>
                <span className="text-[var(--teks-bahaya)]">*</span>
              </label>
              <textarea
                id="alasan-ulang"
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
                disabled={berhasil || memproses}
                placeholder="Contoh: petugas sebelumnya cuti"
                className="h-[120px] w-full resize-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)] placeholder:text-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={berhasil || memproses}
              className="mt-1 flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-6 text-[16px] leading-[24px] font-semibold text-white transition-colors hover:bg-[var(--brand-600)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {memproses ? "Menyimpan…" : "Tugaskan ulang"}
            </button>
          </form>

          {/* Info Laporan */}
          <section className="flex flex-col gap-3 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)]">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
              Info laporan
            </h2>
            <div className="flex items-center justify-between gap-4 text-[14px] leading-[20px]">
              <span className="text-[var(--teks-sekunder)]">Petugas sebelumnya</span>
              <span className="font-semibold text-[var(--teks-utama)] text-right">
                {petugasSebelumnya}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 text-[14px] leading-[20px]">
              <span className="text-[var(--teks-sekunder)]">Tenggat lama</span>
              <span className="font-semibold text-[var(--teks-utama)] text-right">
                {tenggatLama}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 text-[14px] leading-[20px]">
              <span className="text-[var(--teks-sekunder)]">Unit</span>
              <span className="font-semibold text-[var(--teks-utama)] text-right">
                {namaUnit}
              </span>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
