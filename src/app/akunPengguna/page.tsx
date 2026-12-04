import type { Metadata } from "next";
import { redirect } from "next/navigation";
import HeaderAdmin from "@/components/admin/HeaderAdmin";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import { bacaSesiAdmin } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import AkunPenggunaClient, {
  type AkunItem,
  type OpsiUnit,
} from "./AkunPenggunaClient";

export const metadata: Metadata = {
  title: "Akun Pengguna · Tada! Tanggap Sumedang",
  description: "Kelola akun pengguna, petugas, pimpinan, dan administrator.",
};

export const dynamic = "force-dynamic";

export default async function AkunPenggunaPage() {
  const sesi = await bacaSesiAdmin();
  if (!sesi) redirect("/login");

  const [{ data: penggunaRows }, { data: unitRows }] = await Promise.all([
    supabase
      .from("pengguna")
      .select("id_pengguna, nama, surel, peran, status_akun, id_unit_layanan")
      .order("id_pengguna", { ascending: true }),
    supabase
      .from("unit_layanan")
      .select("id_unit_layanan, nama_unit")
      .order("nama_unit", { ascending: true }),
  ]);

  const unitMap = new Map(
    (unitRows || []).map((u) => [u.id_unit_layanan, u.nama_unit])
  );

  const akunList: AkunItem[] = (penggunaRows || []).map((p) => ({
    id: p.id_pengguna,
    nama: p.nama,
    surel: p.surel,
    peran: p.peran,
    status: p.status_akun,
    idUnit: p.id_unit_layanan,
    namaUnit: p.id_unit_layanan ? unitMap.get(p.id_unit_layanan) || "—" : "—",
  }));

  const unitList: OpsiUnit[] = (unitRows || []).map((u) => ({
    id: u.id_unit_layanan,
    nama: u.nama_unit,
  }));

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderAdmin menuAktif="akunUnit" nama={sesi.nama} />
      <div className="relative z-10 flex flex-1 flex-col">
        <AkunPenggunaClient initialAkun={akunList} unitList={unitList} />
      </div>
    </div>
  );
}
