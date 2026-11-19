import { cookies } from "next/headers";
import { supabase, getMasterData } from "@/lib/supabase";
import LaporanSayaClient, { LaporanItem } from "./LaporanSayaClient";

export const metadata = {
  title: "Laporan Saya · Tada! Tanggap Sumedang",
  description: "Daftar laporan pengaduan masyarakat yang telah Anda kirimkan.",
};

export const dynamic = "force-dynamic";

export default async function LaporanSayaPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("tada_session");

  let namaPengguna = "Warga";
  let peranPengguna = "Warga";
  let idPelapor: number | null = null;

  if (sessionCookie?.value) {
    try {
      const dataSesi = JSON.parse(sessionCookie.value);
      if (dataSesi.nama) namaPengguna = dataSesi.nama;
      if (dataSesi.id_pengguna) idPelapor = Number(dataSesi.id_pengguna);
      if (dataSesi.peran) {
        peranPengguna =
          dataSesi.peran === "masyarakat" ? "Warga" : dataSesi.peran;
      }
    } catch {
      // Abaikan jika cookie tidak valid
    }
  }

  // Tarik data laporan murni dari database Supabase
  let dbLaporan: LaporanItem[] = [];

  try {
    let query = supabase
      .from("laporan")
      .select(
        "id_laporan, id_kategori, id_wilayah, id_pelapor, id_petugas, judul, status, tenggat_sla"
      )
      .order("id_laporan", { ascending: false });

    // Filter sesuai pengguna yang sedang login
    if (idPelapor) {
      query = query.eq("id_pelapor", idPelapor);
    }

    const [{ data: laporanList, error }, { katMap, wilMap }] = await Promise.all([
      query,
      getMasterData(),
    ]);

    if (error) {
      console.error("[LaporanSayaPage] Supabase error:", error.message);
    }

    if (laporanList && laporanList.length > 0) {
      dbLaporan = laporanList.map((row) => {
        const kode = `#TDA-${String(row.id_laporan).padStart(4, "0")}`;
        const katNama = katMap[row.id_kategori] || "Lainnya";
        const wilNama = wilMap[row.id_wilayah] || "Sumedang";

        let statusLabel: LaporanItem["status"] = "Menunggu Verifikasi";
        if (row.status === "diproses") statusLabel = "Diproses";
        else if (row.status === "ditangani") statusLabel = "Menunggu Konfirmasi";
        else if (row.status === "tereskalasi") statusLabel = "Tereskalasi";
        else if (row.status === "ditolak") statusLabel = "Ditolak";
        else if (row.status === "selesai") statusLabel = "Selesai";
        else if (row.status === "menunggu_verifikasi") statusLabel = "Menunggu Verifikasi";

        let slaTipe: LaporanItem["slaTipe"] = "aman";
        let slaTeks = "Sisa 2 hari";

        if (row.status === "selesai" || row.status === "ditolak") {
          slaTipe = "selesai";
          slaTeks = row.status === "ditolak" ? "Ditolak" : "Selesai";
        } else if (row.tenggat_sla) {
          const sisaMs = new Date(row.tenggat_sla).getTime() - Date.now();
          const sisaJam = Math.round(sisaMs / (1000 * 60 * 60));
          if (sisaJam < 0) {
            slaTipe = "terlambat";
            slaTeks = `Terlambat ${Math.abs(sisaJam)} jam`;
          } else if (sisaJam <= 24) {
            slaTipe = "mendekati";
            slaTeks = `Sisa ${Math.max(1, sisaJam)} jam`;
          } else {
            const sisaHari = Math.max(1, Math.round(sisaJam / 24));
            slaTipe = "aman";
            slaTeks = `Sisa ${sisaHari} hari`;
          }
        }

        return {
          id: String(row.id_laporan),
          kode,
          judul: row.judul,
          kategori: katNama,
          kecamatan: wilNama,
          status: statusLabel,
          slaTeks,
          slaTipe,
          penanggungJawab: row.id_petugas ? "Petugas Dinas" : "Belum ditugaskan",
          linkDetail: `/detailLaporan?id=${row.id_laporan}`,
        };
      });
    }
  } catch (err) {
    console.error("[LaporanSayaPage] Gagal memuat data dari Supabase:", err);
  }

  return (
    <LaporanSayaClient
      namaPengguna={namaPengguna}
      peranPengguna={peranPengguna}
      initialLaporan={dbLaporan}
    />
  );
}
