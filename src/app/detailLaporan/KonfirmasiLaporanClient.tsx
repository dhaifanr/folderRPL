"use client";

import { useState } from "react";
import Link from "next/link";
import HeaderWarga from "@/components/HeaderWarga";
import Tombol from "@/components/Tombol";
import PetaSebaran from "@/components/PetaSebaran";

export type PeriodeItem = {
  periode: string;
  mulai: string;
  tenggat: string;
  berakhir: string;
  terlambat: string;
};

export type RiwayatItem = {
  status: string;
  waktu: string;
  catatan?: string;
  aktif?: boolean;
};

export type KonfirmasiProps = {
  namaPengguna?: string;
  peranPengguna?: string;
  idLaporan: string;
  kodeLaporan: string;
  judulLaporan: string;
  kategori: string;
  lokasi: string;
  tanggalLapor: string;
  slaTeks: string;
  lat: number;
  lng: number;
  initialPeriodeList?: PeriodeItem[];
  initialRiwayatList?: RiwayatItem[];
};

export default function KonfirmasiLaporanClient({
  namaPengguna = "Warga",
  peranPengguna = "Warga",
  idLaporan,
  kodeLaporan,
  judulLaporan,
  kategori,
  lokasi,
  tanggalLapor,
  slaTeks,
  lat,
  lng,
  initialPeriodeList = [],
  initialRiwayatList = [],
}: KonfirmasiProps) {
  // State konfirmasi
  const [alasanTidakSesuai, setAlasanTidakSesuai] = useState("");
  const [statusLaporan, setStatusLaporan] = useState<
    "Menunggu Konfirmasi" | "Selesai" | "Diproses"
  >("Menunggu Konfirmasi");
  const [loadingAksi, setLoadingAksi] = useState(false);
  const [pesanFeedback, setPesanFeedback] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);

  const [periodeList] = useState<PeriodeItem[]>(initialPeriodeList);
  const [riwayatList, setRiwayatList] = useState<RiwayatItem[]>(initialRiwayatList);

  async function handleAksiKonfirmasi(tindakan: "setuju" | "tolak") {
    setPesanFeedback(null);

    if (tindakan === "tolak" && !alasanTidakSesuai.trim()) {
      setPesanFeedback({
        tipe: "error",
        teks: "Harap isi alasan penolakan pada kotak di bawah jika memilih Tidak Sesuai.",
      });
      return;
    }

    setLoadingAksi(true);

    try {
      const res = await fetch("/api/laporan/konfirmasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kodeLaporan: kodeLaporan,
          idLaporan: idLaporan,
          tindakan: tindakan,
          alasan: tindakan === "tolak" ? alasanTidakSesuai : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Gagal memproses konfirmasi laporan.");
      }

      if (tindakan === "setuju") {
        setStatusLaporan("Selesai");
        setPesanFeedback({
          tipe: "sukses",
          teks: "Hasil penanganan telah disetujui. Laporan kini berstatus Selesai.",
        });
        const wktSekarang = new Date().toLocaleString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
        setRiwayatList((prev) => [
          {
            status: "Selesai",
            waktu: `${wktSekarang} · ${namaPengguna} (Pelapor)`,
            catatan: "Pelapor menyetujui hasil penanganan.",
            aktif: true,
          },
          ...prev.map((r) => ({ ...r, aktif: false })),
        ]);
      } else {
        setStatusLaporan("Diproses");
        setPesanFeedback({
          tipe: "sukses",
          teks: "Laporan dikembalikan ke petugas untuk perbaikan.",
        });
        const wktSekarang = new Date().toLocaleString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
        setRiwayatList((prev) => [
          {
            status: "Diproses (Perbaikan)",
            waktu: `${wktSekarang} · ${namaPengguna} (Pelapor)`,
            catatan: `Penolakan pelapor: "${alasanTidakSesuai}"`,
            aktif: true,
          },
          ...prev.map((r) => ({ ...r, aktif: false })),
        ]);
      }
    } catch (err: any) {
      setPesanFeedback({
        tipe: "error",
        teks: err.message || "Terjadi kesalahan saat memproses permintaan.",
      });
    } finally {
      setLoadingAksi(false);
    }
  }

  const titikMap = [
    {
      id: idLaporan,
      kode: kodeLaporan,
      judul: judulLaporan,
      kategori,
      status: statusLaporan,
      lat,
      lng,
      desa: lokasi,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-brand-lembut)]">
      {/* Header Warga */}
      <HeaderWarga
        menuAktif="laporanSaya"
        nama={namaPengguna}
        peran={peranPengguna}
      />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-[24px] px-6 pb-[48px] pt-[32px] lg:px-[80px]">
        {/* Breadcrumb Navigasi */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-[8px] text-[14px] leading-[20px]"
        >
          <Link
            href="/laporanSaya"
            className="font-medium text-[var(--brand-500)] transition-colors hover:underline"
          >
            Laporan saya
          </Link>
          <span className="text-[var(--teks-sekunder)]">/</span>
          <span className="font-semibold text-[var(--brand-500)]">
            {kodeLaporan}
          </span>
        </nav>

        {/* Baris Judul & Status Badge */}
        <section className="flex w-full flex-col items-start gap-[12px]">
          <h1 className="text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
            {judulLaporan}
          </h1>

          <div className="flex flex-wrap items-center gap-[8px]">
            <span
              className={`inline-flex items-center rounded-full px-[12px] py-[4px] text-[14px] font-semibold leading-[20px] ${
                statusLaporan === "Menunggu Konfirmasi"
                  ? "bg-purple-100 text-purple-800"
                  : statusLaporan === "Selesai"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-blue-100 text-blue-800"
              }`}
            >
              {statusLaporan}
            </span>

            {statusLaporan === "Menunggu Konfirmasi" && (
              <span className="inline-flex items-center gap-[4px] rounded-[6px] bg-[var(--sla-aman-bg)] px-[8px] py-[4px] text-[14px] font-semibold leading-[20px] text-[var(--sla-aman-teks)]">
                <img
                  alt=""
                  aria-hidden="true"
                  src="/assets/icon-clock-green.svg"
                  className="size-[16px] shrink-0"
                />
                {slaTeks}
              </span>
            )}
          </div>

          <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
            {kodeLaporan} · {kategori} · {lokasi} · Dilaporkan {tanggalLapor}
          </p>
        </section>

        {/* Alert Feedback */}
        {pesanFeedback && (
          <div
            role="alert"
            className={`flex w-full items-center justify-between rounded-[10px] p-[16px] text-[15px] font-medium ${
              pesanFeedback.tipe === "sukses"
                ? "border border-emerald-300 bg-emerald-50 text-emerald-900"
                : "border border-red-300 bg-red-50 text-red-900"
            }`}
          >
            <span>{pesanFeedback.teks}</span>
            <button
              onClick={() => setPesanFeedback(null)}
              className="font-bold underline ml-4 hover:opacity-80"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Layout Utama 2 Kolom */}
        <div className="flex w-full flex-col items-start gap-[24px] lg:flex-row">
          {/* Kolom Kiri: Bukti Foto, Lokasi Peta, Periode SLA, Riwayat */}
          <div className="flex flex-1 flex-col gap-[24px] w-full">
            {/* Kartu Bukti Foto */}
            <section className="flex w-full flex-col gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Bukti penanganan
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[16px]">
                {/* Foto Awal */}
                <div className="flex flex-col gap-2">
                  <span className="text-[14px] font-semibold text-[var(--teks-sekunder)]">
                    Foto Awal Pelapor
                  </span>
                  <div className="flex h-[180px] w-full flex-col items-center justify-center gap-2 rounded-[10px] bg-slate-100 border border-slate-200">
                    <img
                      alt=""
                      src="/assets/ikon-gambar.svg"
                      className="size-8 opacity-60"
                    />
                    <span className="text-[13px] text-slate-500">
                      Foto saat laporan dikirim
                    </span>
                  </div>
                </div>

                {/* Foto Hasil Penanganan */}
                <div className="flex flex-col gap-2">
                  <span className="text-[14px] font-semibold text-[var(--brand-500)]">
                    Foto Hasil Tindak Lanjut Petugas
                  </span>
                  <div className="flex h-[180px] w-full flex-col items-center justify-center gap-2 rounded-[10px] bg-emerald-50/60 border border-emerald-200">
                    <img
                      alt=""
                      src="/assets/ikon-gambar.svg"
                      className="size-8 opacity-80"
                    />
                    <span className="text-[13px] font-medium text-emerald-800">
                      Telah ditangani oleh Petugas
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Peta Lokasi */}
            <section className="flex w-full flex-col gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Lokasi penanganan
              </h2>
              <PetaSebaran
                titikList={titikMap}
                center={[lat, lng]}
                zoom={16}
                className="h-[280px] w-full"
              />
            </section>

            {/* Riwayat Penanganan */}
            <section className="flex w-full flex-col gap-[8px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Riwayat status penanganan
              </h2>

              <div className="mt-4 flex flex-col w-full">
                {riwayatList.length === 0 ? (
                  <p className="text-[14px] text-slate-500 py-4">Belum ada catatan riwayat status.</p>
                ) : (
                  riwayatList.map((item, index) => {
                    const isLast = index === riwayatList.length - 1;
                    return (
                      <div
                        key={`${item.status}-${index}`}
                        className="flex gap-[12px] items-start w-full"
                      >
                        <div className="flex flex-col items-center pt-[6px] shrink-0">
                          <img
                            alt=""
                            src={
                              item.aktif
                                ? "/assets/timeline-dot-blue.svg"
                                : "/assets/timeline-dot-gray.svg"
                            }
                            className="size-[14px] shrink-0"
                          />
                          {!isLast && (
                            <div className="w-[2px] min-h-[48px] flex-1 bg-[var(--garis-tegas)] my-[4px]" />
                          )}
                        </div>

                        <div className={`flex flex-1 flex-col gap-[2px] ${!isLast ? "pb-[20px]" : "pb-0"}`}>
                          <p
                            className={`text-[16px] font-semibold leading-[24px] ${
                              item.aktif
                                ? "text-[var(--brand-500)]"
                                : "text-[var(--teks-utama)]"
                            }`}
                          >
                            {item.status}
                          </p>
                          <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                            {item.waktu}
                          </p>
                          {item.catatan && (
                            <p className="text-[16px] font-normal leading-[24px] text-[var(--teks-utama)] mt-1">
                              {item.catatan}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          {/* Kolom Kanan: Kotak Aksi Konfirmasi */}
          <aside className="flex w-full flex-col gap-[16px] lg:w-[400px] shrink-0">
            {statusLaporan === "Menunggu Konfirmasi" ? (
              <div className="flex w-full flex-col gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
                <h2 className="text-[20px] font-bold leading-[28px] text-[var(--teks-utama)]">
                  Konfirmasi hasil penanganan
                </h2>
                <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                  Periksa foto bukti dan pekerjaan di lapangan. Apakah masalah sudah terselesaikan dengan baik?
                </p>

                <div className="flex flex-col gap-3 pt-2">
                  <Tombol
                    onClick={() => handleAksiKonfirmasi("setuju")}
                    disabled={loadingAksi}
                    varian="utama"
                    className="w-full justify-center h-12 text-[16px] bg-emerald-600 hover:bg-emerald-700"
                  >
                    {loadingAksi ? "Memproses..." : "Sesuai, Selesaikan Laporan"}
                  </Tombol>

                  <div className="flex flex-col gap-2 pt-2">
                    <label
                      htmlFor="alasan-tolak"
                      className="text-[14px] font-semibold text-[var(--teks-utama)]"
                    >
                      Jika belum selesai, tulis alasannya:
                    </label>
                    <textarea
                      id="alasan-tolak"
                      rows={3}
                      value={alasanTidakSesuai}
                      onChange={(e) => setAlasanTidakSesuai(e.target.value)}
                      placeholder="Contoh: Aspal masih berlubang di sisi kanan..."
                      className="w-full rounded-[10px] border border-[var(--garis-tegas)] p-3 text-[14px] focus:border-[var(--brand-500)] focus:outline-none"
                    />
                    <Tombol
                      onClick={() => handleAksiKonfirmasi("tolak")}
                      disabled={loadingAksi}
                      varian="bahaya"
                      className="w-full justify-center h-11 text-[15px]"
                    >
                      {loadingAksi ? "Memproses..." : "Tidak Sesuai, Minta Perbaikan"}
                    </Tombol>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
                <h2 className="text-[18px] font-bold leading-[26px] text-[var(--teks-utama)]">
                  Status Laporan: {statusLaporan}
                </h2>
                <p className="text-[14px] text-[var(--teks-sekunder)]">
                  Laporan telah Anda respons. Anda dapat memantau kembali riwayat penanganan di halaman Laporan Saya.
                </p>
                <Link
                  href="/laporanSaya"
                  className="mt-2 inline-flex h-11 items-center justify-center rounded-[8px] bg-[var(--brand-500)] px-4 text-[14px] font-semibold text-white hover:bg-blue-600"
                >
                  Kembali ke Laporan Saya
                </Link>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
