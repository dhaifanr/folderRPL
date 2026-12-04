"use client";

import { useState } from "react";
import Link from "next/link";
import HeaderWarga from "@/components/HeaderWarga";
import Tombol from "@/components/Tombol";
import PetaSebaran from "@/components/PetaSebaran";
import ModalPopUp, { TipePopUp } from "@/components/ModalPopUp";
import KartuPenilaian from "@/components/KartuPenilaian";
import AtmosphericGlow from "@/components/AtmosphericGlow";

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
  deskripsiLaporan?: string;
  kategori: string;
  lokasi: string;
  tanggalLapor: string;
  tenggatTeks?: string;
  pelaporNama?: string;
  slaTeks: string;
  lat: number;
  lng: number;
  fotoBukti?: string | null;
  initialStatus?: string;
  initialRating?: number | null;
  initialUlasan?: string | null;
  selesaiOtomatis?: boolean;
  initialPeriodeList?: PeriodeItem[];
  initialRiwayatList?: RiwayatItem[];
};

export default function KonfirmasiLaporanClient({
  namaPengguna = "Warga",
  peranPengguna = "Warga",
  idLaporan,
  kodeLaporan,
  judulLaporan,
  deskripsiLaporan,
  kategori,
  lokasi,
  tanggalLapor,
  tenggatTeks = "-",
  pelaporNama = "Disembunyikan dari publik",
  slaTeks,
  lat,
  lng,
  fotoBukti = null,
  initialStatus = "Menunggu Konfirmasi",
  initialRating = null,
  initialUlasan = null,
  selesaiOtomatis = false,
  initialRiwayatList = [],
}: KonfirmasiProps) {
  const [alasanTidakSesuai, setAlasanTidakSesuai] = useState("");
  const [statusLaporan, setStatusLaporan] = useState<string>(initialStatus);
  const [loadingAksi, setLoadingAksi] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [popUpAktif, setPopUpAktif] = useState<TipePopUp | null>(null);

  async function handleReopen() {
    setErrorMsg(null);
    setLoadingAksi(true);
    try {
      const res = await fetch("/api/laporan/konfirmasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_laporan: idLaporan,
          tindakan: "reopen",
          alasan: "Pelapor membuka kembali laporan yang diselesaikan otomatis.",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal membuka ulang laporan.");
      setStatusLaporan("Diproses");
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal membuka ulang laporan.");
    } finally {
      setLoadingAksi(false);
    }
  }

  const [riwayatList, setRiwayatList] = useState<RiwayatItem[]>(initialRiwayatList);

  async function handleAksiKonfirmasi(tindakan: "setuju" | "tolak") {
    setErrorMsg(null);

    if (tindakan === "tolak" && !alasanTidakSesuai.trim()) {
      setErrorMsg(
        "Harap isi alasan ketidaksesuaian pada kotak di bawah sebelum mengembalikan ke petugas."
      );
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

      const wktSekarang = new Date().toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      if (tindakan === "setuju") {
        setStatusLaporan("Selesai");
        setPopUpAktif("hasil_sesuai");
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
        setPopUpAktif("hasil_tidak_sesuai");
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
      setErrorMsg(err.message || "Terjadi kesalahan saat memproses permintaan.");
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
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      {/* Header Warga */}
      <HeaderWarga
        menuAktif="laporanSaya"
        nama={namaPengguna}
        peran={peranPengguna}
      />

      {/* Pop-up 2.3 · Hasil sesuai (129:6310) & Hasil tidak sesuai (129:6329) */}
      {popUpAktif && (
        <ModalPopUp
          terbuka={Boolean(popUpAktif)}
          tipe={popUpAktif}
          onTutup={() => setPopUpAktif(null)}
          onKonfirmasiUtama={() => setPopUpAktif(null)}
        />
      )}

      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-[24px] px-6 pb-[48px] pt-[32px] lg:px-[80px]">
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
                  : statusLaporan === "Tereskalasi"
                  ? "bg-orange-100 text-orange-900"
                  : statusLaporan === "Menunggu Verifikasi"
                  ? "bg-amber-100 text-amber-900"
                  : "bg-blue-100 text-blue-800"
              }`}
            >
              {statusLaporan}
            </span>

            <span className="inline-flex items-center gap-[4px] rounded-[6px] bg-[var(--sla-aman-bg)] px-[8px] py-[4px] text-[14px] font-semibold leading-[20px] text-[var(--sla-aman-teks)]">
              <img
                alt=""
                aria-hidden="true"
                src="/assets/icon-clock-green.svg"
                className="size-[16px] shrink-0"
              />
              {statusLaporan === "Selesai" ? "Selesai" : slaTeks}
            </span>
          </div>

          <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
            {kodeLaporan} · {kategori} · {lokasi} · Dilaporkan {tanggalLapor}
          </p>
          {/* Banner Selesai (otomatis) + Buka Ulang Laporan (FR-017 / Figma 519:6400) */}
          {statusLaporan === "Selesai" && selesaiOtomatis && (
            <div className="mt-2 flex w-full flex-col items-start gap-3 rounded-[16px] border border-white/80 bg-white/95 p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
              <h2 className="text-[20px] font-bold leading-[28px] text-[var(--teks-utama)]">
                Selesai (otomatis)
              </h2>
              <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                Anda belum mengonfirmasi selama 7 hari (pengingat dikirim pada hari ke-3 dan ke-6), sehingga laporan diselesaikan otomatis. Jika hasil belum sesuai, Anda dapat membuka ulang dalam 3 hari.
              </p>
              <button
                type="button"
                disabled={loadingAksi}
                onClick={handleReopen}
                className="flex min-h-[48px] cursor-pointer items-center justify-center rounded-[10px] bg-[#0c4a6e] px-5 text-[15px] font-bold text-white transition-colors hover:bg-[#075985] disabled:opacity-50"
              >
                {loadingAksi ? "Memproses…" : "Buka ulang laporan"}
              </button>
            </div>
          )}
        </section>

        {/* Alert Error */}
        {errorMsg && (
          <div
            role="alert"
            className="flex w-full items-center justify-between rounded-[10px] border border-red-300 bg-red-50 p-[16px] text-[15px] font-medium text-red-900"
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="ml-4 font-bold underline hover:opacity-80"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Layout Utama 2 Kolom */}
        <div className="flex w-full flex-col items-start gap-[24px] lg:flex-row">
          {/* Kolom Kiri: Foto, Deskripsi, Lokasi Peta, Riwayat */}
          <div className="flex w-full flex-1 flex-col gap-[24px]">
            {/* Kartu Bukti Foto */}
            <section className="flex w-full flex-col gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Foto bukti laporan &amp; penanganan
              </h2>

              <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
                {/* Foto Awal */}
                <div className="flex flex-col gap-2">
                  <span className="text-[14px] font-semibold text-[var(--teks-sekunder)]">
                    Foto Awal Pelapor
                  </span>
                  {fotoBukti ? (
                    <div className="relative h-[180px] w-full overflow-hidden rounded-[10px] border border-slate-200 bg-slate-100">
                      <img
                        alt="Foto awal laporan"
                        src={fotoBukti}
                        className="size-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-[180px] w-full flex-col items-center justify-center gap-2 rounded-[10px] border border-slate-200 bg-slate-100">
                      <img
                        alt=""
                        src="/assets/ikon-gambar.svg"
                        className="size-8 opacity-60"
                      />
                      <span className="text-[13px] text-slate-500">
                        Foto saat laporan dikirim
                      </span>
                    </div>
                  )}
                </div>

                {/* Foto Hasil Penanganan */}
                <div className="flex flex-col gap-2">
                  <span className="text-[14px] font-semibold text-[var(--brand-500)]">
                    Foto Hasil Tindak Lanjut Petugas
                  </span>
                  <div className="flex h-[180px] w-full flex-col items-center justify-center gap-2 rounded-[10px] border border-emerald-200 bg-emerald-50/60">
                    <img
                      alt=""
                      src="/assets/ikon-gambar.svg"
                      className="size-8 opacity-80"
                    />
                    <span className="text-[13px] font-medium text-emerald-800">
                      Dokumentasi tindak lanjut lapangan
                    </span>
                  </div>
                </div>
              </div>
              {/* Banner Selesai (otomatis) + Buka Ulang Laporan (FR-017 / Figma 519:6400) */}
          {statusLaporan === "Selesai" && selesaiOtomatis && (
            <div className="mt-2 flex w-full flex-col items-start gap-3 rounded-[16px] border border-white/80 bg-white/95 p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
              <h2 className="text-[20px] font-bold leading-[28px] text-[var(--teks-utama)]">
                Selesai (otomatis)
              </h2>
              <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                Anda belum mengonfirmasi selama 7 hari (pengingat dikirim pada hari ke-3 dan ke-6), sehingga laporan diselesaikan otomatis. Jika hasil belum sesuai, Anda dapat membuka ulang dalam 3 hari.
              </p>
              <button
                type="button"
                disabled={loadingAksi}
                onClick={handleReopen}
                className="flex min-h-[48px] cursor-pointer items-center justify-center rounded-[10px] bg-[#0c4a6e] px-5 text-[15px] font-bold text-white transition-colors hover:bg-[#075985] disabled:opacity-50"
              >
                {loadingAksi ? "Memproses…" : "Buka ulang laporan"}
              </button>
            </div>
          )}
        </section>

            {/* Deskripsi Laporan */}
            {deskripsiLaporan && (
              <section className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
                <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                  Deskripsi
                </h2>
                <p className="whitespace-pre-line text-[16px] font-normal leading-[24px] text-[var(--teks-sekunder)]">
                  {deskripsiLaporan}
                </p>
                {/* Banner Selesai (otomatis) + Buka Ulang Laporan (FR-017 / Figma 519:6400) */}
          {statusLaporan === "Selesai" && selesaiOtomatis && (
            <div className="mt-2 flex w-full flex-col items-start gap-3 rounded-[16px] border border-white/80 bg-white/95 p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
              <h2 className="text-[20px] font-bold leading-[28px] text-[var(--teks-utama)]">
                Selesai (otomatis)
              </h2>
              <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                Anda belum mengonfirmasi selama 7 hari (pengingat dikirim pada hari ke-3 dan ke-6), sehingga laporan diselesaikan otomatis. Jika hasil belum sesuai, Anda dapat membuka ulang dalam 3 hari.
              </p>
              <button
                type="button"
                disabled={loadingAksi}
                onClick={handleReopen}
                className="flex min-h-[48px] cursor-pointer items-center justify-center rounded-[10px] bg-[#0c4a6e] px-5 text-[15px] font-bold text-white transition-colors hover:bg-[#075985] disabled:opacity-50"
              >
                {loadingAksi ? "Memproses…" : "Buka ulang laporan"}
              </button>
            </div>
          )}
        </section>
            )}

            {/* Peta Lokasi */}
            <section className="flex w-full flex-col gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                  Lokasi kejadian
                </h2>
                <span className="text-xs text-[var(--teks-sekunder)]">
                  Koordinat: {Number(lat).toFixed(5)}, {Number(lng).toFixed(5)}
                </span>
              </div>
              <PetaSebaran
                titikList={titikMap}
                selectedId={idLaporan}
                center={[lat, lng]}
                zoom={16}
                className="h-[280px] w-full"
              />
              {/* Banner Selesai (otomatis) + Buka Ulang Laporan (FR-017 / Figma 519:6400) */}
          {statusLaporan === "Selesai" && selesaiOtomatis && (
            <div className="mt-2 flex w-full flex-col items-start gap-3 rounded-[16px] border border-white/80 bg-white/95 p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
              <h2 className="text-[20px] font-bold leading-[28px] text-[var(--teks-utama)]">
                Selesai (otomatis)
              </h2>
              <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                Anda belum mengonfirmasi selama 7 hari (pengingat dikirim pada hari ke-3 dan ke-6), sehingga laporan diselesaikan otomatis. Jika hasil belum sesuai, Anda dapat membuka ulang dalam 3 hari.
              </p>
              <button
                type="button"
                disabled={loadingAksi}
                onClick={handleReopen}
                className="flex min-h-[48px] cursor-pointer items-center justify-center rounded-[10px] bg-[#0c4a6e] px-5 text-[15px] font-bold text-white transition-colors hover:bg-[#075985] disabled:opacity-50"
              >
                {loadingAksi ? "Memproses…" : "Buka ulang laporan"}
              </button>
            </div>
          )}
        </section>

            {/* Riwayat Penanganan */}
            <section className="flex w-full flex-col gap-[8px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Riwayat status penanganan
              </h2>

              <div className="mt-4 flex w-full flex-col">
                {riwayatList.length === 0 ? (
                  <p className="py-4 text-[14px] text-slate-500">
                    Belum ada catatan riwayat status.
                  </p>
                ) : (
                  riwayatList.map((item, index) => {
                    const isLast = index === riwayatList.length - 1;
                    return (
                      <div
                        key={`${item.status}-${index}`}
                        className="flex w-full items-start gap-[12px]"
                      >
                        <div className="flex shrink-0 flex-col items-center pt-[6px]">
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
                            <div className="my-[4px] min-h-[48px] w-[2px] flex-1 bg-[var(--garis-tegas)]" />
                          )}
                        </div>

                        <div
                          className={`flex flex-1 flex-col gap-[2px] ${
                            !isLast ? "pb-[20px]" : "pb-0"
                          }`}
                        >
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
                            <p className="mt-1 text-[16px] font-normal leading-[24px] text-[var(--teks-utama)]">
                              {item.catatan}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              {/* Banner Selesai (otomatis) + Buka Ulang Laporan (FR-017 / Figma 519:6400) */}
          {statusLaporan === "Selesai" && selesaiOtomatis && (
            <div className="mt-2 flex w-full flex-col items-start gap-3 rounded-[16px] border border-white/80 bg-white/95 p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
              <h2 className="text-[20px] font-bold leading-[28px] text-[var(--teks-utama)]">
                Selesai (otomatis)
              </h2>
              <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                Anda belum mengonfirmasi selama 7 hari (pengingat dikirim pada hari ke-3 dan ke-6), sehingga laporan diselesaikan otomatis. Jika hasil belum sesuai, Anda dapat membuka ulang dalam 3 hari.
              </p>
              <button
                type="button"
                disabled={loadingAksi}
                onClick={handleReopen}
                className="flex min-h-[48px] cursor-pointer items-center justify-center rounded-[10px] bg-[#0c4a6e] px-5 text-[15px] font-bold text-white transition-colors hover:bg-[#075985] disabled:opacity-50"
              >
                {loadingAksi ? "Memproses…" : "Buka ulang laporan"}
              </button>
            </div>
          )}
        </section>
          </div>

          {/* Kolom Kanan: Konfirmasi Hasil (Story 2.3) & Penilaian Layanan (Story 2.4) + Info Laporan */}
          <aside className="flex w-full shrink-0 flex-col gap-[16px] lg:w-[400px]">
            {statusLaporan === "Selesai" ? (
              <KartuPenilaian
                idLaporan={idLaporan}
                initialRating={initialRating}
                initialUlasan={initialUlasan}
              />
            ) : (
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
                    className="h-11 w-full justify-center text-[15px]"
                  >
                    {loadingAksi ? "Memproses..." : "Ya, hasil sesuai"}
                  </Tombol>

                  <div className="flex flex-col gap-2 border-t border-[var(--garis-default)] pt-4">
                    <label
                      htmlFor="alasan-tolak"
                      className="text-[14px] font-semibold text-[var(--teks-utama)]"
                    >
                      Jika tidak sesuai, jelaskan alasannya
                    </label>
                    <textarea
                      id="alasan-tolak"
                      rows={3}
                      value={alasanTidakSesuai}
                      onChange={(e) => setAlasanTidakSesuai(e.target.value)}
                      placeholder="Contoh: Lubang masih belum tertutup rata dan membahayakan pengendara..."
                      className="w-full rounded-[10px] border border-[var(--garis-tegas)] bg-white p-3 text-[14px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
                    />
                    <Tombol
                      onClick={() => handleAksiKonfirmasi("tolak")}
                      disabled={loadingAksi}
                      varian="sekunder"
                      className="h-11 w-full justify-center text-[15px]"
                    >
                      {loadingAksi
                        ? "Memproses..."
                        : "Tidak sesuai — kembalikan ke petugas"}
                    </Tombol>
                  </div>
                </div>
              </div>
            )}

            {/* Info Laporan */}
            <div className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Info laporan
              </h2>

              <div className="flex items-center justify-between border-b border-[var(--garis-default)] py-1 text-[14px] leading-[20px]">
                <span className="text-[var(--teks-sekunder)]">Tenggat</span>
                <span className="font-semibold text-[var(--teks-utama)]">
                  {tenggatTeks}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-[var(--garis-default)] py-1 text-[14px] leading-[20px]">
                <span className="text-[var(--teks-sekunder)]">Kategori</span>
                <span className="font-semibold text-[var(--teks-utama)]">
                  {kategori}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-[var(--garis-default)] py-1 text-[14px] leading-[20px]">
                <span className="text-[var(--teks-sekunder)]">Wilayah</span>
                <span className="font-semibold text-[var(--teks-utama)]">
                  {lokasi}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 text-[14px] leading-[20px]">
                <span className="text-[var(--teks-sekunder)]">
                  Identitas pelapor
                </span>
                <span className="font-semibold text-[var(--teks-utama)]">
                  {pelaporNama}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
