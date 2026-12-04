import type { Metadata } from "next";
import { redirect } from "next/navigation";
import HeaderAdmin from "@/components/admin/HeaderAdmin";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import { bacaSesiAdmin } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import WilayahClient, { type WilayahItem } from "./WilayahClient";

export const metadata: Metadata = {
  title: "Wilayah · Tada! Tanggap Sumedang",
  description: "Pengelolaan data wilayah kecamatan dan unit koordinator.",
};

export const dynamic = "force-dynamic";

export default async function WilayahPage() {
  const sesi = await bacaSesiAdmin();
  if (!sesi) redirect("/login");

  const [{ data: wilRows }, { data: unitRows }, { data: laporanRows }] =
    await Promise.all([
      supabase
        .from("wilayah")
        .select("id_wilayah, nama_wilayah")
        .order("id_wilayah", { ascending: true }),
      supabase.from("unit_layanan").select("id_wilayah, nama_unit"),
      supabase.from("laporan").select("id_wilayah"),
    ]);

  const unitMap = new Map<number, string>();
  (unitRows || []).forEach((u) => {
    if (u.id_wilayah && !unitMap.has(u.id_wilayah)) {
      unitMap.set(u.id_wilayah, u.nama_unit);
    }
  });

  const laporanCountMap = new Map<number, number>();
  (laporanRows || []).forEach((r) => {
    laporanCountMap.set(r.id_wilayah, (laporanCountMap.get(r.id_wilayah) || 0) + 1);
  });

  const wilayahList: WilayahItem[] = (wilRows || []).map((w) => ({
    id: w.id_wilayah,
    nama: w.nama_wilayah,
    unitKoordinator: unitMap.get(w.id_wilayah) || null,
    jumlahLaporan: laporanCountMap.get(w.id_wilayah) || 0,
  }));

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderAdmin menuAktif="akunUnit" nama={sesi.nama} />
      <div className="relative z-10 flex flex-1 flex-col">
        <WilayahClient initialWilayah={wilayahList} />
      </div>
    </div>
  );
}
