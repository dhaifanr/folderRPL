import type { Metadata } from "next";
import { redirect } from "next/navigation";
import HeaderAdmin from "@/components/admin/HeaderAdmin";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import { bacaSesiAdmin } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import KategoriSlaClient, { type KategoriItem } from "./KategoriSlaClient";

export const metadata: Metadata = {
  title: "Kategori & SLA · Tada! Tanggap Sumedang",
  description: "Pengelolaan kategori laporan, subkategori, dan batas waktu SLA.",
};

export const dynamic = "force-dynamic";

export default async function KategoriSlaPage() {
  const sesi = await bacaSesiAdmin();
  if (!sesi) redirect("/login");

  const [{ data: katRows }, { data: laporanRows }] = await Promise.all([
    supabase
      .from("kategori_laporan")
      .select("id_kategori, id_kategori_induk, nama_kategori, batas_waktu_sla_jam")
      .order("id_kategori", { ascending: true }),
    supabase.from("laporan").select("id_kategori"),
  ]);

  const countMap = new Map<number, number>();
  (laporanRows || []).forEach((r) => {
    countMap.set(r.id_kategori, (countMap.get(r.id_kategori) || 0) + 1);
  });

  const kategoriList: KategoriItem[] = (katRows || []).map((k) => ({
    id: k.id_kategori,
    idInduk: k.id_kategori_induk,
    nama: k.nama_kategori,
    slaJam: k.batas_waktu_sla_jam,
    dipakaiCount: countMap.get(k.id_kategori) || 0,
  }));

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderAdmin menuAktif="kategori" nama={sesi.nama} />
      <div className="relative z-10 flex flex-1 flex-col">
        <KategoriSlaClient initialKategori={kategoriList} />
      </div>
    </div>
  );
}
