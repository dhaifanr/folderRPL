import { cookies } from "next/headers";
import { supabase } from "@/lib/supabase";

export type SesiPetugas = {
  id_pengguna: number;
  nama: string;
  peran: string;
  id_unit_layanan: number | null;
};

/** Baca sesi dari cookie `tada_session`. Mengembalikan null jika bukan petugas. */
export async function bacaSesiPetugas(): Promise<SesiPetugas | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("tada_session")?.value;
  if (!raw) return null;
  try {
    const sesi = JSON.parse(raw);
    if (sesi.peran !== "petugas" || !sesi.id_pengguna) return null;
    return {
      id_pengguna: Number(sesi.id_pengguna),
      nama: sesi.nama || "Petugas",
      peran: sesi.peran,
      id_unit_layanan: sesi.id_unit_layanan ?? null,
    };
  } catch {
    return null;
  }
}

/** Wilayah yang dikoordinasi petugas (lewat unit_layanan.id_koordinator). */
export async function ambilWilayahKoordinator(idPengguna: number) {
  const { data: unitList } = await supabase
    .from("unit_layanan")
    .select("id_wilayah")
    .eq("id_koordinator", idPengguna);

  const idWilayah = [
    ...new Set((unitList || []).map((u) => u.id_wilayah).filter((id) => id != null)),
  ] as number[];
  if (idWilayah.length === 0) return [];

  const { data: wilayahList } = await supabase
    .from("wilayah")
    .select("id_wilayah, nama_wilayah")
    .in("id_wilayah", idWilayah)
    .order("nama_wilayah");

  return (wilayahList || []) as { id_wilayah: number; nama_wilayah: string }[];
}
