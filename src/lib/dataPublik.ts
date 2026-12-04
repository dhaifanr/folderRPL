import { unstable_cache, revalidateTag } from "next/cache";
import { supabase } from "@/lib/supabase";

// Data publik (Beranda & Peta) di-cache di server agar tidak menunggu
// round-trip ke Supabase (200–1000 ms) di setiap kunjungan.
// Cache dibatalkan seketika lewat invalidasiLaporan() setiap ada perubahan data.
export const TAG_LAPORAN = "laporan";

export type LaporanPublikRow = {
  id_laporan: number;
  id_pelapor: number | null;
  id_kategori: number;
  id_wilayah: number;
  judul: string;
  status: string;
  tenggat_sla: string | null;
  latitude: number | null;
  longitude: number | null;
  alamat_deskriptif: string | null;
};

type DataPublik = {
  laporans: LaporanPublikRow[];
  ratings: { rating: number | null }[];
  idPenggunaRentan: number[];
};

const ambilDataPublik = unstable_cache(
  async (): Promise<DataPublik> => {
    const [laporanRes, ratingRes, rentanRes] = await Promise.all([
      supabase
        .from("laporan")
        .select(
          "id_laporan, id_pelapor, id_kategori, id_wilayah, judul, status, tenggat_sla, latitude, longitude, alamat_deskriptif"
        )
        .is("deleted_at", null)
        .neq("status", "ditolak")
        .order("id_laporan", { ascending: false }),
      supabase.from("penilaian_kepuasan").select("rating"),
      supabase
        .from("pengguna")
        .select("id_pengguna")
        .not("kategori_rentan", "is", null),
    ]);

    // Lempar error agar hasil gagal tidak ikut tersimpan di cache
    const error = laporanRes.error || ratingRes.error || rentanRes.error;
    if (error) throw new Error(error.message);

    return {
      laporans: laporanRes.data || [],
      ratings: ratingRes.data || [],
      idPenggunaRentan: (rentanRes.data || []).map((p) => p.id_pengguna),
    };
  },
  ["data-publik-laporan"],
  { tags: [TAG_LAPORAN], revalidate: 60 }
);

export async function getDataPublik(): Promise<DataPublik> {
  try {
    return await ambilDataPublik();
  } catch (err) {
    console.error("[getDataPublik] Supabase error:", (err as Error).message);
    return { laporans: [], ratings: [], idPenggunaRentan: [] };
  }
}

/** Panggil di route handler setelah insert/update laporan, penilaian, atau pengguna. */
export function invalidasiLaporan() {
  revalidateTag(TAG_LAPORAN, { expire: 0 });
}
