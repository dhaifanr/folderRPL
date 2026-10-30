// Helper tampilan laporan yang aman dipakai di server maupun client.

export function kodeLaporan(id: number | string) {
  return `#TDA-${String(id).padStart(4, "0")}`;
}

export type StatusLaporan =
  | "menunggu_verifikasi"
  | "diproses"
  | "ditangani"
  | "tereskalasi"
  | "ditolak"
  | "selesai";

export const LABEL_STATUS: Record<StatusLaporan, string> = {
  menunggu_verifikasi: "Menunggu Verifikasi",
  diproses: "Diproses",
  ditangani: "Menunggu Konfirmasi",
  tereskalasi: "Tereskalasi",
  ditolak: "Ditolak",
  selesai: "Selesai",
};

export type KondisiSla = "aman" | "mendekati" | "terlambat" | "selesai";

/** Hitung label SLA dari tenggat. Laporan selesai/ditolak tidak punya hitung mundur. */
export function hitungSla(
  tenggat: string | null,
  status: string
): { kondisi: KondisiSla; teks: string } {
  if (status === "selesai" || status === "ditolak" || !tenggat) {
    return { kondisi: "selesai", teks: "—" };
  }
  const sisaJam = Math.round((new Date(tenggat).getTime() - Date.now()) / 3_600_000);
  if (sisaJam < 0) {
    return { kondisi: "terlambat", teks: `Terlambat ${Math.abs(sisaJam)} jam` };
  }
  if (sisaJam <= 24) {
    return { kondisi: "mendekati", teks: `Sisa ${Math.max(1, sisaJam)} jam` };
  }
  return { kondisi: "aman", teks: `Sisa ${Math.round(sisaJam / 24)} hari` };
}

/** Format tanggal "15 Okt 2026, 06.40" (zona waktu WIB). */
export function formatTanggal(iso: string | null, denganTahun = true) {
  if (!iso) return "—";
  return new Date(iso)
    .toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: denganTahun ? "numeric" : undefined,
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    })
    .replace(" pukul ", ", ");
}
