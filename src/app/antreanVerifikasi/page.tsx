import type { Metadata } from "next";
import { redirect } from "next/navigation";
import HeaderPetugas from "@/components/petugas/HeaderPetugas";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import { getMasterData, supabase } from "@/lib/supabase";
import { hitungSla, kodeLaporan, type StatusLaporan } from "@/lib/laporan";
import { ambilWilayahKoordinator, bacaSesiPetugas } from "@/lib/petugas";
import AntreanVerifikasiClient, { type BarisAntrean } from "./AntreanVerifikasiClient";

export const metadata: Metadata = {
  title: "Antrean Verifikasi · Tada! Tanggap Sumedang",
};

export const dynamic = "force-dynamic";

export default async function AntreanVerifikasiPage() {
  const sesi = await bacaSesiPetugas();
  if (!sesi) redirect("/login");

  const [wilayahList, { katMap }] = await Promise.all([
    ambilWilayahKoordinator(sesi.id_pengguna),
    getMasterData(),
  ]);
  let baris: BarisAntrean[] = [];

  if (wilayahList.length > 0) {
    const { data: laporanList, error } = await supabase
      .from("laporan")
      .select("id_laporan, judul, status, tenggat_sla, id_kategori, id_wilayah, id_petugas")
      .in(
        "id_wilayah",
        wilayahList.map((w) => w.id_wilayah)
      )
      .is("deleted_at", null)
      .order("tenggat_sla", { ascending: true });

    if (error) console.error("[AntreanVerifikasi] Supabase error:", error.message);

    const laporan = laporanList || [];
    const idPetugas = [...new Set(laporan.map((l) => l.id_petugas).filter(Boolean))];

    const { data: petugasList } = idPetugas.length
      ? await supabase.from("pengguna").select("id_pengguna, nama").in("id_pengguna", idPetugas)
      : { data: [] as { id_pengguna: number; nama: string }[] };

    const namaPetugas = new Map((petugasList || []).map((p) => [p.id_pengguna, p.nama]));
    const namaWilayah = new Map(wilayahList.map((w) => [w.id_wilayah, w.nama_wilayah]));

    baris = laporan.map((l) => ({
      id: l.id_laporan,
      kode: kodeLaporan(l.id_laporan),
      judul: l.judul,
      petugas: l.id_petugas ? namaPetugas.get(l.id_petugas) || "Petugas" : null,
      kategori: katMap[l.id_kategori] || "Lainnya",
      wilayah: namaWilayah.get(l.id_wilayah) || "",
      status: l.status as StatusLaporan,
      sla: hitungSla(l.tenggat_sla, l.status),
    }));
  }

  return (
    <div className="relative flex min-h-screen flex-1 flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderPetugas menuAktif="antrean" nama={sesi.nama} />
      <div className="relative z-10 flex flex-1 flex-col">
        <AntreanVerifikasiClient
          baris={baris}
          wilayah={wilayahList.map((w) => w.nama_wilayah)}
          bukanKoordinator={wilayahList.length === 0}
        />
      </div>
    </div>
  );
}
