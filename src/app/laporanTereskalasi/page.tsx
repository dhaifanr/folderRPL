import type { Metadata } from "next";
import { redirect } from "next/navigation";
import HeaderPimpinan from "@/components/pimpinan/HeaderPimpinan";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import { getMasterData, supabase } from "@/lib/supabase";
import { hitungSla, kodeLaporan, type StatusLaporan } from "@/lib/laporan";
import {
  ambilUnitPimpinan,
  bacaSesiPimpinan,
  eskalasiLaporanTerlambat,
} from "@/lib/pimpinan";
import LaporanTereskalasiClient, {
  type BarisTereskalasi,
} from "./LaporanTereskalasiClient";

export const metadata: Metadata = {
  title: "Laporan Tereskalasi · Tada! Tanggap Sumedang",
  description: "Daftar laporan lewat tenggat (tereskalasi) untuk ditugaskan ulang oleh pimpinan.",
};

export const dynamic = "force-dynamic";

export default async function LaporanTereskalasiPage() {
  const sesi = await bacaSesiPimpinan();
  if (!sesi) redirect("/login");

  // Eskalasi otomatis laporan aktif yang sudah melewati tenggat_sla
  await eskalasiLaporanTerlambat();

  const [unit, { katMap, wilMap }, { data: laporanList, error }] = await Promise.all([
    ambilUnitPimpinan(sesi.id_pengguna, sesi.id_unit_layanan),
    getMasterData(),
    supabase
      .from("laporan")
      .select(
        "id_laporan, judul, status, tenggat_sla, tanggal_lapor, id_kategori, id_wilayah, id_petugas, id_pimpinan"
      )
      .eq("status", "tereskalasi")
      .is("deleted_at", null)
      .order("tenggat_sla", { ascending: true }),
  ]);

  if (error) {
    console.error("[LaporanTereskalasi] Supabase error:", error.message);
  }

  const semuaLaporan = laporanList || [];
  // Filter laporan sesuai pimpinan/unit bila tersedia, tetap sertakan yang belum bertuan
  const relevan = unit
    ? semuaLaporan.filter(
        (l) =>
          l.id_pimpinan === sesi.id_pengguna ||
          l.id_pimpinan === null ||
          (unit.id_wilayah != null && l.id_wilayah === unit.id_wilayah)
      )
    : semuaLaporan;

  const idPetugasSet = [...new Set(relevan.map((l) => l.id_petugas).filter(Boolean))];
  const { data: petugasList } = idPetugasSet.length
    ? await supabase
        .from("pengguna")
        .select("id_pengguna, nama")
        .in("id_pengguna", idPetugasSet)
    : { data: [] as { id_pengguna: number; nama: string }[] };

  const namaPetugasMap = new Map(
    (petugasList || []).map((p) => [p.id_pengguna, p.nama])
  );

  const baris: BarisTereskalasi[] = relevan.map((l) => ({
    id: l.id_laporan,
    kode: kodeLaporan(l.id_laporan),
    judul: l.judul,
    petugas: l.id_petugas ? namaPetugasMap.get(l.id_petugas) || "Petugas" : null,
    kategori: katMap[l.id_kategori] || "Lainnya",
    wilayah: wilMap[l.id_wilayah] || "Sumedang",
    status: l.status as StatusLaporan,
    sla: hitungSla(l.tenggat_sla, l.status),
    tanggalLapor: l.tanggal_lapor,
  }));

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderPimpinan menuAktif="tereskalasi" nama={sesi.nama} />
      <div className="relative z-10 flex flex-1 flex-col">
        <LaporanTereskalasiClient
          baris={baris}
          namaUnit={unit?.nama_unit || "Kabupaten Sumedang"}
        />
      </div>
    </div>
  );
}
