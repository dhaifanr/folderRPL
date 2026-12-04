import type { Metadata } from "next";
import { redirect } from "next/navigation";
import HeaderAdmin from "@/components/admin/HeaderAdmin";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import { bacaSesiAdmin } from "@/lib/admin";
import { kodeLaporan, type StatusLaporan } from "@/lib/laporan";
import { supabase } from "@/lib/supabase";
import ModerasiClient, { type ModerasiItem } from "./ModerasiClient";

export const metadata: Metadata = {
  title: "Moderasi Laporan · Tada! Tanggap Sumedang",
  description: "Moderasi konten laporan yang ditampilkan ke publik oleh administrator.",
};

export const dynamic = "force-dynamic";

export default async function ModerasiPage() {
  const sesi = await bacaSesiAdmin();
  if (!sesi) redirect("/login");

  const { data: laporanRows } = await supabase
    .from("laporan")
    .select("id_laporan, judul, id_pelapor, status, deleted_at, alasan_moderasi")
    .order("id_laporan", { ascending: false });

  const laporans = laporanRows || [];
  const idPelaporUnik = [
    ...new Set(laporans.map((l) => l.id_pelapor).filter(Boolean)),
  ] as number[];

  const { data: pelaporRows } = idPelaporUnik.length
    ? await supabase
        .from("pengguna")
        .select("id_pengguna, nama")
        .in("id_pengguna", idPelaporUnik)
    : { data: [] as { id_pengguna: number; nama: string }[] };

  const pelaporMap = new Map(
    (pelaporRows || []).map((p) => [p.id_pengguna, p.nama])
  );

  const items: ModerasiItem[] = laporans.map((l) => ({
    id: l.id_laporan,
    kode: kodeLaporan(l.id_laporan),
    judul: l.judul,
    pelapor: l.id_pelapor ? pelaporMap.get(l.id_pelapor) || "Warga" : "Warga",
    status: l.status as StatusLaporan,
    disembunyikan: Boolean(l.deleted_at),
    alasanModerasi: l.alasan_moderasi || null,
  }));

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderAdmin menuAktif="moderasi" nama={sesi.nama} />
      <div className="relative z-10 flex flex-1 flex-col">
        <ModerasiClient initialItems={items} />
      </div>
    </div>
  );
}
