import { cookies } from "next/headers";
import { supabase } from "@/lib/supabase";
import BuatLaporanClient, { KategoriTree } from "./BuatLaporanClient";

export const metadata = {
  title: "Buat Laporan · Tada! Tanggap Sumedang",
  description:
    "Kirim laporan pengaduan masalah infrastruktur dan fasilitas publik di Kabupaten Sumedang.",
};

export const dynamic = "force-dynamic";

export default async function BuatLaporanPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("tada_session");

  let namaPengguna = "Warga";
  let peranPengguna = "Warga";

  if (sessionCookie?.value) {
    try {
      const dataSesi = JSON.parse(sessionCookie.value);
      if (dataSesi.nama) namaPengguna = dataSesi.nama;
      if (dataSesi.peran) {
        peranPengguna =
          dataSesi.peran === "masyarakat" ? "Warga" : dataSesi.peran;
      }
    } catch {
      // Abaikan jika cookie tidak valid
    }
  }

  // Tarik data Kategori dan Wilayah dari Supabase
  const [{ data: katList }, { data: wilList }] = await Promise.all([
    supabase.from("kategori_laporan").select("*").order("id_kategori", { ascending: true }),
    supabase.from("wilayah").select("nama_wilayah").order("id_wilayah", { ascending: true }),
  ]);

  const rawKategoris = katList || [];
  const rawWilayahs = wilList || [];

  // Bangun struktur pohon kategori dari tabel kategori_laporan
  const indukMap: Record<number, string> = {};
  const kategoriTree: KategoriTree = {};

  rawKategoris.forEach((k) => {
    if (!k.id_kategori_induk) {
      indukMap[k.id_kategori] = k.nama_kategori;
      kategoriTree[k.nama_kategori] = {
        labelSingkat: k.nama_kategori.replace(/&.*/, "").trim(),
        subkategori: [],
      };
    }
  });

  rawKategoris.forEach((k) => {
    if (k.id_kategori_induk && indukMap[k.id_kategori_induk]) {
      const parentName = indukMap[k.id_kategori_induk];
      kategoriTree[parentName]?.subkategori.push({
        nama: k.nama_kategori,
        slaJam: k.batas_waktu_sla_jam || 24,
      });
    }
  });

  const wilayahList = rawWilayahs.map((w) => w.nama_wilayah);

  return (
    <BuatLaporanClient
      namaPengguna={namaPengguna}
      peranPengguna={peranPengguna}
      kategoriData={kategoriTree}
      wilayahList={wilayahList}
    />
  );
}
