import { LABEL_STATUS, type StatusLaporan } from "@/lib/laporan";

const WARNA: Record<StatusLaporan, string> = {
  menunggu_verifikasi: "bg-status-menunggu-bg text-status-menunggu-teks",
  diproses: "bg-status-diproses-bg text-status-diproses-teks",
  ditangani: "bg-status-ditangani-bg text-status-ditangani-teks",
  tereskalasi: "bg-status-tereskalasi-bg text-status-tereskalasi-teks",
  ditolak: "bg-status-ditolak-bg text-status-ditolak-teks",
  selesai: "bg-status-selesai-bg text-status-selesai-teks",
};

/** Status laporan (komponen Figma "Badge Status", node 18:141). */
export default function BadgeStatus({ status }: { status: StatusLaporan }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-sm leading-5 font-semibold whitespace-nowrap ${
        WARNA[status] ?? WARNA.menunggu_verifikasi
      }`}
    >
      {LABEL_STATUS[status] ?? status}
    </span>
  );
}
