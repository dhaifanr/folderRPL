import { NextResponse, type NextRequest } from "next/server";
import { supabase } from "@/lib/supabase";
import { verifikasiApiAdmin } from "@/lib/admin";
import { invalidasiLaporan } from "@/lib/dataPublik";

function gagal(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function PATCH(request: NextRequest) {
  const sesi = verifikasiApiAdmin(request);
  if (!sesi) return gagal("Akses ditolak.", 403);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return gagal("Format permintaan tidak valid.", 400);
  }

  const idLaporan = Number(body.id_laporan);
  const tindakan = body.tindakan;
  const alasan = typeof body.alasan === "string" ? body.alasan.trim() : "";

  if (!idLaporan || (tindakan !== "sembunyikan" && tindakan !== "tampilkan")) {
    return gagal("Permintaan moderasi tidak valid.", 400);
  }

  if (tindakan === "sembunyikan" && !alasan) {
    return gagal("Alasan wajib diisi sebelum menyembunyikan laporan.", 400);
  }

  const updateData =
    tindakan === "sembunyikan"
      ? { deleted_at: new Date().toISOString(), alasan_moderasi: alasan.slice(0, 255) }
      : { deleted_at: null, alasan_moderasi: null };

  const { data, error } = await supabase
    .from("laporan")
    .update(updateData)
    .eq("id_laporan", idLaporan)
    .select("id_laporan, deleted_at, alasan_moderasi")
    .single();

  if (error) return gagal(`Gagal memoderasi laporan: ${error.message}`, 500);

  invalidasiLaporan();
  return NextResponse.json({ success: true, data });
}
