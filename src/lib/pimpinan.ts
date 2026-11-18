import { cookies } from "next/headers";
import { supabase } from "@/lib/supabase";

export type SesiPimpinan = {
  id_pengguna: number;
  nama: string;
  peran: string;
  id_unit_layanan: number | null;
};

/** Baca sesi dari cookie `tada_session`. Mengembalikan null jika bukan pimpinan. */
export async function bacaSesiPimpinan(): Promise<SesiPimpinan | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("tada_session")?.value;
  if (!raw) return null;
  try {
    const sesi = JSON.parse(raw);
    if (sesi.peran !== "pimpinan" || !sesi.id_pengguna) return null;
    return {
      id_pengguna: Number(sesi.id_pengguna),
      nama: sesi.nama || "Pimpinan",
      peran: sesi.peran,
      id_unit_layanan: sesi.id_unit_layanan ?? null,
    };
  } catch {
    return null;
  }
}

export type InfoUnitPimpinan = {
  id_unit_layanan: number;
  nama_unit: string;
  id_wilayah: number | null;
};

/** Ambil unit layanan yang dipimpin oleh user pimpinan (cek `unit_layanan.id_pimpinan` maupun `pengguna.id_unit_layanan`). */
export async function ambilUnitPimpinan(
  idPengguna: number,
  idUnitSesi?: number | null
): Promise<InfoUnitPimpinan | null> {
  const [{ data: unitByPimpinan }, { data: userRow }] = await Promise.all([
    supabase
      .from("unit_layanan")
      .select("id_unit_layanan, nama_unit, id_wilayah")
      .eq("id_pimpinan", idPengguna)
      .limit(1)
      .maybeSingle(),
    supabase
      .from("pengguna")
      .select("id_unit_layanan")
      .eq("id_pengguna", idPengguna)
      .maybeSingle(),
  ]);

  if (unitByPimpinan) return unitByPimpinan;

  const targetUnitId = userRow?.id_unit_layanan ?? idUnitSesi;
  if (targetUnitId) {
    const { data: unitByUser } = await supabase
      .from("unit_layanan")
      .select("id_unit_layanan, nama_unit, id_wilayah")
      .eq("id_unit_layanan", targetUnitId)
      .limit(1)
      .maybeSingle();

    if (unitByUser) return unitByUser;
  }

  return null;
}
