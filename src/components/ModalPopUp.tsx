"use client";

import { useEffect } from "react";

export type TipePopUp =
  | "laporan_terkirim"
  | "hasil_sesuai"
  | "hasil_tidak_sesuai"
  | "penilaian_terkirim"
  | "profil_tersimpan"
  | "keluar_akun"
  | "bukti_terkirim";

type KonfigurasiPopUp = {
  ikon: "centang" | "keluar";
  judul: string;
  pesan?: string;
  teksTombolUtama: string;
  teksTombolSekunder?: string;
};

const KONFIGURASI_POPUP: Record<TipePopUp, KonfigurasiPopUp> = {
  // Node 126:6433 — Pop-up 2.2 · Laporan terkirim
  laporan_terkirim: {
    ikon: "centang",
    judul: "Laporan Anda Terkirim!",
    pesan:
      "Anda dapat memantau perkembangan statusnya secara langsung melalui halaman Laporan Saya.",
    teksTombolUtama: "OK",
  },
  // Node 129:6310 — Pop-up 2.3 · Hasil sesuai
  hasil_sesuai: {
    ikon: "centang",
    judul: "Laporan Anda Selesai!",
    pesan:
      "Terima kasih atas kepedulian Anda. Setiap laporan sangat berharga untuk mewujudkan lingkungan Kabupaten Sumedang yang lebih baik.",
    teksTombolUtama: "OK",
  },
  // Node 129:6329 — Pop-up 2.3 · Hasil tidak sesuai
  hasil_tidak_sesuai: {
    ikon: "centang",
    judul: "Laporan Ketidaksesuaian Diterima!",
    pesan:
      "Terima kasih atas konfirmasi Anda. Tim kami akan meninjau ulang hasil di lapangan.",
    teksTombolUtama: "OK",
  },
  // Node 133:6348 — Pop-up 2.4 · Penilaian terkirim
  penilaian_terkirim: {
    ikon: "centang",
    judul: "Penilaian Berhasil Terkirim",
    pesan:
      "Terima kasih! Masukan Anda membantu kami untuk terus membenahi dan memberikan pelayanan yang lebih baik.",
    teksTombolUtama: "OK",
  },
  // Node 151:7100 — Pop-up 2.6 · Profil tersimpan
  profil_tersimpan: {
    ikon: "centang",
    judul: "Perubahan Berhasil Tersimpan",
    teksTombolUtama: "OK",
  },
  // Node 135:6444 — Pop-up · Keluar akun
  keluar_akun: {
    ikon: "keluar",
    judul: "Keluar dari Akun Anda?",
    pesan:
      "Sesi Anda akan diakhiri. Anda dapat masuk kembali kapan saja untuk mengakses riwayat dan status laporan Anda.",
    teksTombolUtama: "Tetap Masuk",
    teksTombolSekunder: "Keluar",
  },
  // Node 170:5043 — Pop-up 4.2 · Bukti terkirim
  bukti_terkirim: {
    ikon: "centang",
    judul: "Berhasil Kirim Bukti Hasil!",
    teksTombolUtama: "OK",
  },
};

type Props = {
  terbuka: boolean;
  tipe: TipePopUp;
  onTutup: () => void;
  onKonfirmasiUtama?: () => void;
  onKonfirmasiSekunder?: () => void;
  memproses?: boolean;
};

export default function ModalPopUp({
  terbuka,
  tipe,
  onTutup,
  onKonfirmasiUtama,
  onKonfirmasiSekunder,
  memproses = false,
}: Props) {
  useEffect(() => {
    if (!terbuka) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !memproses) {
        onTutup();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [terbuka, memproses, onTutup]);

  if (!terbuka) return null;

  const config = KONFIGURASI_POPUP[tipe];
  const isDuaTombol = Boolean(config.teksTombolSekunder);

  function handleKlikUtama() {
    if (onKonfirmasiUtama) {
      onKonfirmasiUtama();
    } else {
      onTutup();
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-modal-popup"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget && !memproses) {
          onTutup();
        }
      }}
    >
      <div className="relative flex w-full max-w-[546px] flex-col items-center rounded-[24px] border border-white/80 bg-gradient-to-b from-blue-50/80 via-white to-white px-6 pb-[36px] pt-[40px] text-center shadow-[0_20px_50px_rgba(15,23,42,0.14)] sm:px-[36px]">
        {/* Tombol Tutup (✕) di Pojok Kanan Atas */}
        <button
          type="button"
          onClick={onTutup}
          disabled={memproses}
          aria-label="Tutup"
          className="absolute right-[12px] top-[12px] flex size-[28px] items-center justify-center rounded-md text-[#475569] transition-colors hover:bg-slate-100 hover:text-[#0f172a] disabled:opacity-50"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M15 5L5 15M5 5L15 15"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Lingkaran Ikon 64x64 */}
        <div className="mb-[16px] flex size-[64px] shrink-0 items-center justify-center rounded-full bg-[#f1f5f9] text-[#475569]">
          {config.ikon === "centang" ? (
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M22.1667 8.16669L11.0833 19.25L5.83334 14"
                stroke="#475569"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M10.5 23.3334H6.99999C6.38115 23.3334 5.78766 23.0875 5.35008 22.6499C4.91249 22.2124 4.66666 21.6189 4.66666 21V7.00002C4.66666 6.38118 4.91249 5.78769 5.35008 5.3501C5.78766 4.91252 6.38115 4.66669 6.99999 4.66669H10.5M18.6667 19.8334L23.3333 14M23.3333 14L18.6667 8.16669M23.3333 14H10.5"
                stroke="#475569"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        {/* Judul Pop-up */}
        <h2
          id="judul-modal-popup"
          className="text-[20px] font-bold leading-[28px] text-[#0f172a]"
        >
          {config.judul}
        </h2>

        {/* Pesan Deskripsi (Jika Ada) */}
        {config.pesan && (
          <p className="mt-[12px] max-w-[416px] text-[16px] font-normal leading-[24px] text-[#475569]">
            {config.pesan}
          </p>
        )}

        {/* Area Tombol Aksi */}
        {isDuaTombol ? (
          <div className="mt-[24px] flex w-full max-w-[222px] flex-col gap-[12px]">
            <button
              type="button"
              onClick={handleKlikUtama}
              disabled={memproses}
              className="inline-flex h-[40px] w-full cursor-pointer items-center justify-center rounded-[10px] bg-[#3b82f6] px-[20px] text-[16px] font-semibold leading-[24px] text-white transition-colors hover:bg-[#2563eb] disabled:opacity-60"
            >
              {config.teksTombolUtama}
            </button>
            <button
              type="button"
              onClick={onKonfirmasiSekunder}
              disabled={memproses}
              className="inline-flex h-[40px] w-full cursor-pointer items-center justify-center rounded-[10px] border border-[#64748b] bg-white px-[20px] text-[16px] font-semibold leading-[24px] text-[#0f172a] transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              {memproses ? "Memproses..." : config.teksTombolSekunder}
            </button>
          </div>
        ) : (
          <div className="mt-[24px]">
            <button
              type="button"
              onClick={handleKlikUtama}
              className="inline-flex h-[40px] min-w-[73px] cursor-pointer items-center justify-center rounded-[10px] bg-[#3b82f6] px-[24px] text-[16px] font-semibold leading-[24px] text-white transition-colors hover:bg-[#2563eb]"
            >
              {config.teksTombolUtama}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
