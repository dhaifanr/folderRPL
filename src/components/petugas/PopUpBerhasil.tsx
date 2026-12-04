"use client";

import { useEffect } from "react";
import Tombol from "@/components/Tombol";

type PopUpBerhasilProps = {
  judul: string;
  pesan?: React.ReactNode;
  onTutup: () => void;
};

/** Pop-up sukses (Figma "Pop-up 3.2" & "Pop-up 3.4", isi komponen "Empty State"). */
export default function PopUpBerhasil({ judul, pesan, onTutup }: PopUpBerhasilProps) {
  useEffect(() => {
    const tekan = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [onTutup]);

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-teks-utama/40 p-4"
      onClick={onTutup}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="popup-judul"
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-[546px] flex-col items-end gap-2 rounded-[24px] border border-white/80 bg-gradient-to-b from-blue-50/80 via-white to-white px-4 pt-4 pb-10 shadow-[0_20px_50px_rgba(15,23,42,0.14)]"
      >
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup"
          className="flex size-5 items-center justify-center"
        >
          <img alt="" src="/assets/petugas/ikon-tutup.svg" width={20} height={20} />
        </button>

        <div className="flex w-full flex-col items-center gap-3 p-8">
          <div className="flex size-16 items-center justify-center rounded-full bg-bg-lembut">
            <img alt="" src="/assets/petugas/ikon-centang.svg" width={28} height={28} />
          </div>
          <p id="popup-judul" className="text-center text-xl leading-7 font-bold text-teks-utama">
            {judul}
          </p>
          <p className="min-h-6 text-center text-base leading-6 text-teks-sekunder">{pesan}</p>
          <Tombol onClick={onTutup} autoFocus>
            OK
          </Tombol>
        </div>
      </div>
    </div>
  );
}
