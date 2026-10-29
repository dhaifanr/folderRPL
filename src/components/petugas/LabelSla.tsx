import type { KondisiSla } from "@/lib/laporan";

const GAYA = {
  aman: { kotak: "bg-sla-aman-bg text-sla-aman-teks", ikon: "/assets/petugas/ikon-sla-aman.svg" },
  mendekati: {
    kotak: "bg-sla-mendekati-bg text-sla-mendekati-teks",
    ikon: "/assets/petugas/ikon-sla-mendekati.svg",
  },
  terlambat: {
    kotak: "bg-sla-terlambat-bg text-sla-terlambat-teks",
    ikon: "/assets/petugas/ikon-sla-terlambat.svg",
  },
};

/** Sisa waktu SLA (komponen Figma "Label SLA", node 18:162). */
export default function LabelSla({ kondisi, teks }: { kondisi: KondisiSla; teks: string }) {
  if (kondisi === "selesai") {
    return <span className="text-sm leading-5 text-teks-samar">{teks}</span>;
  }
  const gaya = GAYA[kondisi];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-sudut-sm px-2 py-1 text-sm leading-5 font-semibold whitespace-nowrap ${gaya.kotak}`}
    >
      <img alt="" src={gaya.ikon} width={16} height={16} />
      {teks}
    </span>
  );
}
