import { createClient } from "@supabase/supabase-js";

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

let masterCache: {
  katList: KategoriMasterRow[];
  wilList: WilayahMasterRow[];
  katMap: Record<number, string>;
  wilMap: Record<number, string>;
  expiresAt: number;
} | null = null;

const MASTER_CACHE_TTL_MS = 5 * 60 * 1000; // 5 menit

/**
 * Mengambil data master kategori_laporan & wilayah dengan in-memory cache (TTL 5 menit)
 * agar setiap perpindahan halaman tidak perlu menembak ulang 2 tabel statis ke Supabase.
 */
export async function getMasterData() {
  const now = Date.now();
  if (masterCache && masterCache.expiresAt > now && masterCache.katList.length > 0) {
    return masterCache;
  }

  const [{ data: katData }, { data: wilData }] = await Promise.all([
    supabase
      .from("kategori_laporan")
      .select("id_kategori, nama_kategori, id_kategori_induk, batas_waktu_sla_jam")
      .order("id_kategori", { ascending: true }),
    supabase
      .from("wilayah")
      .select("id_wilayah, nama_wilayah")
      .order("id_wilayah", { ascending: true }),
  ]);

  const katList: KategoriMasterRow[] = katData || [];
  const wilList: WilayahMasterRow[] = wilData || [];

  const katMap: Record<number, string> = {};
  katList.forEach((k) => {
    katMap[k.id_kategori] = k.nama_kategori;
  });

  const wilMap: Record<number, string> = {};
  wilList.forEach((w) => {
    wilMap[w.id_wilayah] = w.nama_wilayah;
  });

  masterCache = {
    katList,
    wilList,
    katMap,
    wilMap,
    expiresAt: now + MASTER_CACHE_TTL_MS,
  };

  return masterCache;
}
