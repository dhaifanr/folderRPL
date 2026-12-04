import type { Metadata } from "next";
import { redirect } from "next/navigation";
import HeaderAdmin from "@/components/admin/HeaderAdmin";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import { bacaSesiAdmin } from "@/lib/admin";
import { getMasterData, supabase } from "@/lib/supabase";
import UnitLayananClient, {
  type OpsiPengguna,
  type UnitItem,
} from "./UnitLayananClient";

export const metadata: Metadata = {
  title: "Unit Layanan · Tada! Tanggap Sumedang",
  description: "Pengelolaan unit layanan kecamatan dan kabupaten beserta pimpinan dan koordinator.",
};

export const dynamic = "force-dynamic";

export default async function UnitLayananPage() {
  const sesi = await bacaSesiAdmin();
  if (!sesi) redirect("/login");

  const [{ wilList, wilMap }, { data: unitRows }, { data: penggunaRows }] =
    await Promise.all([
      getMasterData(),
      supabase
        .from("unit_layanan")
        .select("id_unit_layanan, nama_unit, id_wilayah, id_pimpinan, id_koordinator")
        .order("id_unit_layanan", { ascending: true }),
      supabase
        .from("pengguna")
        .select("id_pengguna, nama, peran, status_akun, id_unit_layanan")
        .order("nama", { ascending: true }),
    ]);

  const penggunaAll = penggunaRows || [];
  const penggunaMap = new Map(penggunaAll.map((p) => [p.id_pengguna, p.nama]));

  const petugasCountMap = new Map<number, number>();
  penggunaAll.forEach((p) => {
    if (p.peran === "petugas" && p.id_unit_layanan) {
      petugasCountMap.set(
        p.id_unit_layanan,
        (petugasCountMap.get(p.id_unit_layanan) || 0) + 1
      );
    }
  });

  const unitList: UnitItem[] = (unitRows || []).map((u) => ({
    id: u.id_unit_layanan,
    nama: u.nama_unit,
    idWilayah: u.id_wilayah,
    kecamatan: u.id_wilayah ? wilMap[u.id_wilayah] || "—" : "— (kabupaten)",
    idPimpinan: u.id_pimpinan,
    namaPimpinan: u.id_pimpinan ? penggunaMap.get(u.id_pimpinan) || "—" : "—",
    idKoordinator: u.id_koordinator,
    namaKoordinator: u.id_koordinator
      ? penggunaMap.get(u.id_koordinator) || "—"
      : "—",
    jumlahPetugas: petugasCountMap.get(u.id_unit_layanan) || 0,
  }));

  const opsiPimpinan: OpsiPengguna[] = penggunaAll
    .filter((p) => p.peran === "pimpinan" && p.status_akun === "aktif")
    .map((p) => ({ id: p.id_pengguna, nama: p.nama }));

  const opsiKoordinator: OpsiPengguna[] = penggunaAll
    .filter((p) => p.peran === "petugas" && p.status_akun === "aktif")
    .map((p) => ({ id: p.id_pengguna, nama: p.nama }));

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderAdmin menuAktif="akunUnit" nama={sesi.nama} />
      <div className="relative z-10 flex flex-1 flex-col">
        <UnitLayananClient
        initialUnits={unitList}
        wilayahList={wilList.map((w) => ({ id: w.id_wilayah, nama: w.nama_wilayah }))}
        opsiPimpinan={opsiPimpinan}
        opsiKoordinator={opsiKoordinator}
        />
      </div>
    </div>
  );
}
