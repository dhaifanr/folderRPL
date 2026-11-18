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

/**
 * Wilayah yang dapat diakses petugas pada Antrean Verifikasi:
 * 1. Unit layanan di mana pengguna menjadi koordinator (`unit_layanan.id_koordinator`), ATAU
 * 2. Unit layanan yang terpasang pada profil pengguna (`pengguna.id_unit_layanan`).
 * Jika unit merupakan unit kabupaten (`id_wilayah` null), kembalikan semua wilayah.
 */
export async function ambilWilayahKoordinator(idPengguna: number) {
  const [{ data: unitKoordinator }, { data: userRow }] = await Promise.all([
    supabase
      .from("unit_layanan")
      .select("id_unit_layanan, id_wilayah")
      .eq("id_koordinator", idPengguna),
    supabase
      .from("pengguna")
      .select("id_unit_layanan")
      .eq("id_pengguna", idPengguna)
      .maybeSingle(),
  ]);

  let unitList = unitKoordinator || [];

  if (userRow?.id_unit_layanan) {
    const sudahAda = unitList.some(
      (u) => u.id_unit_layanan === userRow.id_unit_layanan
    );
    if (!sudahAda) {
      const { data: unitUser } = await supabase
        .from("unit_layanan")
        .select("id_unit_layanan, id_wilayah")
        .eq("id_unit_layanan", userRow.id_unit_layanan)
        .maybeSingle();
      if (unitUser) {
        unitList = [...unitList, unitUser];
      }
    }
  }

  if (unitList.length === 0) return [];

  const adaUnitKabupaten = unitList.some((u) => u.id_wilayah == null);
  if (adaUnitKabupaten) {
    const { data: semuaWilayah } = await supabase
      .from("wilayah")
      .select("id_wilayah, nama_wilayah")
      .order("nama_wilayah");
    return (semuaWilayah || []) as { id_wilayah: number; nama_wilayah: string }[];
  }

  const idWilayah = [
    ...new Set(unitList.map((u) => u.id_wilayah).filter((id) => id != null)),
  ] as number[];
  if (idWilayah.length === 0) return [];

  const { data: wilayahList } = await supabase
    .from("wilayah")
    .select("id_wilayah, nama_wilayah")
    .in("id_wilayah", idWilayah)
    .order("nama_wilayah");

  return (wilayahList || []) as { id_wilayah: number; nama_wilayah: string }[];
}
