import type { Metadata } from "next";
import { redirect } from "next/navigation";
import HeaderPetugas from "@/components/petugas/HeaderPetugas";
import { hitungSla, kodeLaporan, type StatusLaporan } from "@/lib/laporan";
import { bacaSesiPetugas } from "@/lib/petugas";
import { getMasterData, supabase } from "@/lib/supabase";
import LaporanTugasClient, { type BarisTugas } from "./LaporanTugasClient";

export const metadata: Metadata = {
  title: "Laporan Tugas · Tada! Tanggap Sumedang",
  description: "Daftar laporan tugas yang ditangani oleh petugas.",
};

export const dynamic = "force-dynamic";

export default async function LaporanTugasPage() {
  const sesi = await bacaSesiPetugas();
  if (!sesi) redirect("/login");

  const [{ data: laporanList, error }, { katMap, wilMap }] = await Promise.all([
    supabase
      .from("laporan")
      .select("id_laporan, judul, status, tenggat_sla, id_kategori, id_wilayah")
      .eq("id_petugas", sesi.id_pengguna)
      .is("deleted_at", null)
      .order("tenggat_sla", { ascending: true }),
    getMasterData(),
  ]);

  if (error) {
    console.error("[LaporanTugasPage] Supabase error:", error.message);
  }

  const baris: BarisTugas[] = (laporanList || []).map((l) => ({
    id: l.id_laporan,
    kode: kodeLaporan(l.id_laporan),
    judul: l.judul,
    kategori: katMap[l.id_kategori] || "Lainnya",
    wilayah: wilMap[l.id_wilayah] || "Sumedang",
    status: l.status as StatusLaporan,
    sla: hitungSla(l.tenggat_sla, l.status),
  }));

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-brand-lembut)]">
      <HeaderPetugas menuAktif="tugas" nama={sesi.nama} />
      <LaporanTugasClient baris={baris} namaPetugas={sesi.nama} />
    </div>
  );
}
