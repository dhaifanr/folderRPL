import Image from "next/image";

const JENIS = {
  error: {
    ikon: "/icons/peringatan-error.svg",
    kotak: "border-sla-terlambat-teks bg-sla-terlambat-bg",
    judul: "text-sla-terlambat-teks",
    role: "alert",
  },
  sukses: {
    ikon: "/icons/peringatan-sukses.svg",
    kotak: "border-sla-aman-teks bg-sla-aman-bg",
    judul: "text-sla-aman-teks",
    role: "status",
  },
};

/** Pesan status (komponen Figma "Peringatan"). jenis: "error" | "sukses". */
export default function Peringatan({ jenis = "error", judul, pesan }) {
  const gaya = JENIS[jenis];

  return (
    <div
      role={gaya.role}
      className={`flex w-full items-start gap-3 rounded-sudut-sm border-l-4 p-4 ${gaya.kotak}`}
    >
      <Image src={gaya.ikon} alt="" width={20} height={20} className="shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className={`text-base leading-6 font-semibold ${gaya.judul}`}>
          {judul}
        </p>
        <p className="text-sm leading-5 text-teks-utama">{pesan}</p>
      </div>
    </div>
  );
}
