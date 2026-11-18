import { NextResponse, type NextRequest } from "next/server";
import { invalidasiMasterData, supabase } from "@/lib/supabase";
import { verifikasiApiAdmin } from "@/lib/admin";
import { invalidasiLaporan } from "@/lib/dataPublik";

function gagal(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function POST(request: NextRequest) {
  if (!verifikasiApiAdmin(request)) return gagal("Akses ditolak.", 403);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return gagal("Format permintaan tidak valid.", 400);
  }

  const namaWilayah =
    typeof body.nama_wilayah === "string" ? body.nama_wilayah.trim() : "";
  if (!namaWilayah) return gagal("Nama kecamatan wajib diisi.", 400);

  const { data, error } = await supabase
    .from("wilayah")
    .insert({ nama_wilayah: namaWilayah.slice(0, 100) })
    .select("id_wilayah, nama_wilayah")
    .single();

  if (error) return gagal(`Gagal menambahkan wilayah: ${error.message}`, 500);

  invalidasiMasterData();
  return NextResponse.json({ success: true, data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!verifikasiApiAdmin(request)) return gagal("Akses ditolak.", 403);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return gagal("Format permintaan tidak valid.", 400);
  }

  const idWilayah = Number(body.id_wilayah);
  const namaWilayah =
    typeof body.nama_wilayah === "string" ? body.nama_wilayah.trim() : "";
  if (!idWilayah || !namaWilayah) {
    return gagal("ID dan nama kecamatan wajib diisi.", 400);
  }

  const { data, error } = await supabase
    .from("wilayah")
    .update({ nama_wilayah: namaWilayah.slice(0, 100) })
    .eq("id_wilayah", idWilayah)
    .select("id_wilayah, nama_wilayah")
    .single();

  if (error) return gagal(`Gagal memperbarui wilayah: ${error.message}`, 500);

  invalidasiMasterData();
  invalidasiLaporan();
  return NextResponse.json({ success: true, data });
}

export async function DELETE(request: NextRequest) {
  if (!verifikasiApiAdmin(request)) return gagal("Akses ditolak.", 403);

  const { searchParams } = new URL(request.url);
  const idWilayah = Number(searchParams.get("id"));
  if (!idWilayah) return gagal("ID wilayah tidak valid.", 400);

  const [{ count: countLaporan }, { count: countUnit }] = await Promise.all([
    supabase
      .from("laporan")
      .select("id_laporan", { count: "exact", head: true })
      .eq("id_wilayah", idWilayah),
    supabase
      .from("unit_layanan")
      .select("id_unit_layanan", { count: "exact", head: true })
      .eq("id_wilayah", idWilayah),
  ]);

  if ((countLaporan || 0) > 0 || (countUnit || 0) > 0) {
    return gagal(
      "Wilayah yang sudah dipakai laporan atau unit tidak bisa dihapus.",
      409
    );
  }

  const { error } = await supabase
    .from("wilayah")
    .delete()
    .eq("id_wilayah", idWilayah);

  if (error) return gagal(`Gagal menghapus wilayah: ${error.message}`, 500);

  invalidasiMasterData();
  return NextResponse.json({ success: true });
}
