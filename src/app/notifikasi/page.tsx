import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import HeaderWarga from "@/components/HeaderWarga";
import { formatTanggal } from "@/lib/laporan";
import { supabase } from "@/lib/supabase";
import NotifikasiClient, { type NotifikasiItem } from "./NotifikasiClient";
import AtmosphericGlow from "@/components/AtmosphericGlow";

export const metadata: Metadata = {
  title: "Notifikasi · Tada! Tanggap Sumedang",
  description: "Pemberitahuan status laporan dan konfirmasi hasil penanganan.",
};

export const dynamic = "force-dynamic";

const JUDUL_JENIS: Record<string, string> = {
  konfirmasi_diminta: "Konfirmasi diperlukan",
  penolakan: "Laporan ditolak",
  peringatan_sla: "Peringatan SLA",
  eskalasi: "Laporan tereskalasi",
  konfirmasi_ditolak: "Konfirmasi ditolak",
  penugasan: "Laporan ditugaskan",
};

export default async function NotifikasiPage() {
  const cookieStore = await cookies();
  const rawSesi = cookieStore.get("tada_session")?.value;

  let idPengguna = 0;
  let namaPengguna = "Warga";
  let peranPengguna = "Warga";

  if (rawSesi) {
    try {
      const sesi = JSON.parse(rawSesi);
      if (sesi.id_pengguna) idPengguna = Number(sesi.id_pengguna);
      if (sesi.nama) namaPengguna = sesi.nama;
      if (sesi.peran) {
        peranPengguna =
          sesi.peran === "masyarakat" || sesi.peran === "warga"
            ? "Warga"
            : sesi.peran;
      }
    } catch {
      // Abaikan
    }
  }

  if (!idPengguna) redirect("/login");

  const { data: notifRows, error } = await supabase
    .from("notifikasi")
    .select("id_notifikasi, id_laporan, jenis, isi, waktu_kirim, sudah_dibaca")
    .eq("id_penerima", idPengguna)
    .order("waktu_kirim", { ascending: false });

  if (error) {
    console.error("[NotifikasiPage] Supabase error:", error.message);
  }

  const items: NotifikasiItem[] = (notifRows || []).map((n) => ({
    id: n.id_notifikasi,
    idLaporan: n.id_laporan,
    judul: JUDUL_JENIS[n.jenis] || "Pemberitahuan laporan",
    isi: n.isi,
    waktu: formatTanggal(n.waktu_kirim),
    sudahDibaca: Boolean(n.sudah_dibaca),
  }));

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderWarga
        menuAktif="notifikasi"
        nama={namaPengguna}
        peran={peranPengguna}
      />
      <div className="relative z-10 flex flex-1 flex-col">
        <NotifikasiClient initialItems={items} />
      </div>
    </div>
  );
}
