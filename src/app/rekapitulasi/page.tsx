import type { Metadata } from "next";
import { redirect } from "next/navigation";
import HeaderPimpinan from "@/components/pimpinan/HeaderPimpinan";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import { getMasterData, supabase } from "@/lib/supabase";
import {
  ambilUnitPimpinan,
  bacaSesiPimpinan,
  eskalasiLaporanTerlambat,
} from "@/lib/pimpinan";
import RekapitulasiClient, { type RekapLaporanItem } from "./RekapitulasiClient";

export const metadata: Metadata = {
  title: "Rekapitulasi Laporan · Tada! Tanggap Sumedang",
  description: "Rekapitulasi kinerja penanganan laporan, keterlambatan SLA, dan kepuasan warga.",
};

export const dynamic = "force-dynamic";

function tentukanGrupKategori(namaKategori: string): {
  singkat: "Jalan" | "Penerangan" | "Sampah" | "Drainase";
  panjang: string;
} {
  const lower = namaKategori.toLowerCase();
  if (lower.includes("terang") || lower.includes("lampu")) {
    return { singkat: "Penerangan", panjang: "Penerangan jalan" };
  }
  if (lower.includes("sampah") || lower.includes("bersih")) {
    return { singkat: "Sampah", panjang: "Kebersihan dan sampah" };
  }
  if (lower.includes("air") || lower.includes("drainase") || lower.includes("banjir")) {
    return { singkat: "Drainase", panjang: "Drainase" };
  }
  return { singkat: "Jalan", panjang: "Infrastruktur" };
}

export default async function RekapitulasiPage() {
  const sesi = await bacaSesiPimpinan();
  if (!sesi) redirect("/login");

  await eskalasiLaporanTerlambat();

  const [
    unit,
    { katMap, wilList, wilMap },
    { data: laporanList },
    { data: penilaianList },
    { data: periodeList },
  ] = await Promise.all([
    ambilUnitPimpinan(sesi.id_pengguna, sesi.id_unit_layanan),
    getMasterData(),
    supabase
      .from("laporan")
      .select(
        "id_laporan, judul, status, tanggal_lapor, tenggat_sla, id_kategori, id_wilayah, id_pimpinan"
      )
      .is("deleted_at", null)
      .order("id_laporan", { ascending: false }),
    supabase.from("penilaian_kepuasan").select("id_laporan, rating"),
    supabase
      .from("periode_sla")
      .select("id_laporan, waktu_akhir, waktu_eskalasi")
      .order("urutan_periode", { ascending: false }),
  ]);

  const ratingMap = new Map<number, number>();
  (penilaianList || []).forEach((p) => {
    if (p.rating != null) ratingMap.set(p.id_laporan, Number(p.rating));
  });

  const pernahTerlambatSet = new Set<number>();
  const waktuAkhirMap = new Map<number, string>();
  (periodeList || []).forEach((p) => {
    if (p.waktu_eskalasi) pernahTerlambatSet.add(p.id_laporan);
    if (p.waktu_akhir && !waktuAkhirMap.has(p.id_laporan)) {
      waktuAkhirMap.set(p.id_laporan, p.waktu_akhir);
    }
  });

  const sekarang = Date.now();
  const semuaLaporan = laporanList || [];
  const items: RekapLaporanItem[] = semuaLaporan.map((l) => {
    const namaKategori = katMap[l.id_kategori] || "Infrastruktur";
    const grup = tentukanGrupKategori(namaKategori);
    const kecamatan = wilMap[l.id_wilayah] || "Sumedang";
    const waktuAkhir = l.status === "selesai" ? waktuAkhirMap.get(l.id_laporan) : undefined;
    const terlambat =
      pernahTerlambatSet.has(l.id_laporan) ||
      l.status === "tereskalasi" ||
      (l.tenggat_sla != null &&
        new Date(l.tenggat_sla).getTime() <
          (waktuAkhir ? new Date(waktuAkhir).getTime() : sekarang));

    let durasiHari: number | null = null;
    if (l.status === "selesai" && l.tanggal_lapor) {
      const selesaiMs = waktuAkhir
        ? new Date(waktuAkhir).getTime()
        : l.tenggat_sla
        ? new Date(l.tenggat_sla).getTime()
        : sekarang;
      const diffMs = selesaiMs - new Date(l.tanggal_lapor).getTime();
      if (diffMs >= 0) {
        durasiHari = diffMs / (1000 * 60 * 60 * 24);
      }
    }

    return {
      id: l.id_laporan,
      judul: l.judul,
      status: l.status,
      kategoriGrup: grup.singkat,
      kategoriPanjang: grup.panjang,
      kategoriAsli: namaKategori,
      kecamatan,
      tanggalLapor: l.tanggal_lapor,
      pernahTerlambat: terlambat,
      durasiHari,
      rating: ratingMap.get(l.id_laporan) ?? null,
    };
  });

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderPimpinan menuAktif="rekapitulasi" nama={sesi.nama} />
      <div className="relative z-10 flex flex-1 flex-col">
        <RekapitulasiClient
          items={items}
          namaUnit={unit?.nama_unit || "Kabupaten Sumedang"}
          kecamatanList={wilList.map((w) => w.nama_wilayah)}
        />
      </div>
    </div>
  );
}
