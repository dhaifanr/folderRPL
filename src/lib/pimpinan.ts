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

/**
 * Eskalasi otomatis laporan aktif (`menunggu_verifikasi` / `diproses`) yang sudah
 * melewati `tenggat_sla` agar langsung berstatus `tereskalasi` dan tampil di halaman Pimpinan.
 */
let lastEscalationCheck = 0;

export async function eskalasiLaporanTerlambat(): Promise<void> {
  const now = Date.now();
  if (now - lastEscalationCheck < 30_000) return;
  lastEscalationCheck = now;

  const sekarangIso = new Date(now).toISOString();

  const { data: terlambatList } = await supabase
    .from("laporan")
    .select("id_laporan, status")
    .in("status", ["menunggu_verifikasi", "diproses"])
    .lt("tenggat_sla", sekarangIso)
    .is("deleted_at", null);

  if (!terlambatList || terlambatList.length === 0) return;

  const ids = terlambatList.map((l) => l.id_laporan);

  const { data: terupdate } = await supabase
    .from("laporan")
    .update({ status: "tereskalasi" })
    .in("id_laporan", ids)
    .in("status", ["menunggu_verifikasi", "diproses"])
    .select("id_laporan, status");

  if (!terupdate || terupdate.length === 0) return;

  const updatedIds = terupdate.map((u) => u.id_laporan);
  const statusLamaMap = new Map(
    terlambatList.map((l) => [l.id_laporan, l.status])
  );

  await Promise.all([
    supabase
      .from("periode_sla")
      .update({ waktu_eskalasi: sekarangIso })
      .in("id_laporan", updatedIds)
      .is("waktu_akhir", null)
      .is("waktu_eskalasi", null),
    supabase.from("riwayat_status").insert(
      updatedIds.map((id) => ({
        id_laporan: id,
        status_lama: statusLamaMap.get(id) || "diproses",
        status_baru: "tereskalasi",
        id_pelaku: null,
        catatan: "Lewat tenggat. Pimpinan dan petugas diberi tahu.",
        is_publik: true,
      }))
    ),
  ]);
}
