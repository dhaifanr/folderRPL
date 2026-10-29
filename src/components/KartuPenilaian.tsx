"use client";

import { useState } from "react";
import ModalPopUp from "./ModalPopUp";

type Props = {
  idLaporan: string;
  initialRating?: number | null;
  initialUlasan?: string | null;
};

export default function KartuPenilaian({
  idLaporan,
  initialRating = null,
  initialUlasan = null,
}: Props) {
  const [rating, setRating] = useState<number>(initialRating || 0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [ulasan, setUlasan] = useState<string>(initialUlasan || "");
  const [sudahDinilai, setSudahDinilai] = useState<boolean>(
    Boolean(initialRating && initialRating > 0)
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [popUpTerbuka, setPopUpTerbuka] = useState(false);

  async function handleSubmitPenilaian(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (rating < 1 || rating > 5) {
      setErrorMsg("Silakan pilih bintang penilaian (1 sampai 5).");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/laporan/penilaian", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idLaporan,
          rating,
          ulasan,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Gagal mengirim penilaian.");
      }

      setSudahDinilai(true);
      setPopUpTerbuka(true);
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat mengirim penilaian.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Pop-up 2.4 · Penilaian terkirim (Figma node 133:6348) */}
      <ModalPopUp
        terbuka={popUpTerbuka}
        tipe="penilaian_terkirim"
        onTutup={() => setPopUpTerbuka(false)}
        onKonfirmasiUtama={() => setPopUpTerbuka(false)}
      />

      <div className="flex w-full flex-col gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
        <div className="flex flex-col gap-[4px]">
          <h2 className="text-[18px] font-bold leading-[26px] text-[var(--teks-utama)]">
            Penilaian layanan
          </h2>
          <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
            {sudahDinilai
              ? "Penilaian Anda telah tersimpan untuk laporan ini."
              : "Seberapa puas Anda dengan hasil penanganan petugas di lapangan?"}
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] font-medium text-red-800">
            {errorMsg}
          </div>
        )}

        {sudahDinilai ? (
          <div className="flex flex-col gap-[12px] rounded-[10px] bg-[var(--bg-lembut)] p-[16px]">
            <div className="flex items-center gap-[6px]">
              {[1, 2, 3, 4, 5].map((bintang) => (
                <svg
                  key={bintang}
                  className={`size-[24px] ${
                    bintang <= rating ? "text-amber-400" : "text-slate-300"
                  }`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
              <span className="ml-1 text-[14px] font-bold text-[var(--teks-utama)]">
                {rating} / 5
              </span>
            </div>
            {ulasan && (
              <p className="text-[14px] italic text-[var(--teks-sekunder)]">
                &ldquo;{ulasan}&rdquo;
              </p>
            )}
            <button
              type="button"
              onClick={() => setSudahDinilai(false)}
              className="self-start text-[13px] font-semibold text-[var(--brand-500)] hover:underline"
            >
              Ubah penilaian
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitPenilaian} className="flex flex-col gap-[16px]">
            {/* Pilihan Bintang 1-5 */}
            <div className="flex items-center justify-center gap-[8px] py-1">
              {[1, 2, 3, 4, 5].map((bintang) => {
                const aktif = bintang <= (hoverRating || rating);
                return (
                  <button
                    key={bintang}
                    type="button"
                    onClick={() => setRating(bintang)}
                    onMouseEnter={() => setHoverRating(bintang)}
                    onMouseLeave={() => setHoverRating(0)}
                    aria-label={`Beri ${bintang} bintang`}
                    className="cursor-pointer rounded-md p-1 transition-transform hover:scale-110 focus:outline-none"
                  >
                    <svg
                      className={`size-[32px] transition-colors ${
                        aktif ? "text-amber-400" : "text-slate-300"
                      }`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </button>
                );
              })}
            </div>

            {/* Masukan / Ulasan */}
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="ulasan-penilaian"
                className="text-[14px] font-semibold text-[var(--teks-utama)]"
              >
                Masukan atau komentar (opsional)
              </label>
              <textarea
                id="ulasan-penilaian"
                rows={3}
                value={ulasan}
                onChange={(e) => setUlasan(e.target.value)}
                placeholder="Tulis kesan atau masukan Anda terhadap penanganan petugas..."
                className="w-full rounded-[10px] border border-[var(--garis-tegas)] bg-white p-3 text-[14px] text-[var(--teks-utama)] placeholder:text-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-[40px] w-full cursor-pointer items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-4 text-[15px] font-semibold text-white transition-colors hover:bg-[var(--brand-600)] disabled:opacity-60"
            >
              {loading ? "Mengirim..." : "Kirim penilaian"}
            </button>
          </form>
        )}
      </div>
    </>
  );
}
