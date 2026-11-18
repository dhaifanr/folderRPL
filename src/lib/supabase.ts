import { createClient } from "@supabase/supabase-js";
import { unstable_cache, revalidateTag } from "next/cache";

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
// Bersihkan jika tidak sengaja tertulis /rest/v1/ di akhir URL
const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "");
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

if (!supabaseUrl || !supabaseAnonKey) {
  if (process.env.NODE_ENV === "development") {
    console.warn(
      "[Supabase] NEXT_PUBLIC_SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi di .env.local"
    );
  }
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
  },
});

export type KategoriMasterRow = {
  id_kategori: number;
  nama_kategori: string;
  id_kategori_induk: number | null;
  batas_waktu_sla_jam: number | null;
};

export type WilayahMasterRow = {
  id_wilayah: number;
  nama_wilayah: string;
};

type MasterData = {
  katList: KategoriMasterRow[];
  wilList: WilayahMasterRow[];
  katMap: Record<number, string>;
  wilMap: Record<number, string>;
};

// Data master jarang berubah: cache 1 jam di Data Cache Next.js (bertahan
// lintas instance serverless di Vercel, tidak hilang saat cold start).
const ambilMasterData = unstable_cache(
  async (): Promise<MasterData> => {
    const [katRes, wilRes] = await Promise.all([
      supabase
        .from("kategori_laporan")
        .select("id_kategori, nama_kategori, id_kategori_induk, batas_waktu_sla_jam")
        .order("id_kategori", { ascending: true }),
      supabase
        .from("wilayah")
        .select("id_wilayah, nama_wilayah")
        .order("id_wilayah", { ascending: true }),
    ]);

    const error = katRes.error || wilRes.error;
    if (error) throw new Error(error.message); // jangan cache hasil gagal

    const katList: KategoriMasterRow[] = katRes.data || [];
    const wilList: WilayahMasterRow[] = wilRes.data || [];

    const katMap: Record<number, string> = {};
    katList.forEach((k) => {
      katMap[k.id_kategori] = k.nama_kategori;
    });

    const wilMap: Record<number, string> = {};
    wilList.forEach((w) => {
      wilMap[w.id_wilayah] = w.nama_wilayah;
    });

    return { katList, wilList, katMap, wilMap };
  },
  ["master-kategori-wilayah"],
  { tags: ["master"], revalidate: 3600 }
);

/** Batalkan cache master kategori & wilayah setelah diubah administrator. */
export function invalidasiMasterData() {
  revalidateTag("master", { expire: 0 });
}

/** Data master kategori_laporan & wilayah (cache 1 jam). */
export async function getMasterData(): Promise<MasterData> {
  try {
    return await ambilMasterData();
  } catch (err) {
    console.error("[getMasterData] Supabase error:", (err as Error).message);
    return { katList: [], wilList: [], katMap: {}, wilMap: {} };
  }
}
