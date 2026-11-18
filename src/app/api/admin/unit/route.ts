import { NextResponse, type NextRequest } from "next/server";
import { supabase } from "@/lib/supabase";
import { verifikasiApiAdmin } from "@/lib/admin";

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

  const namaUnit = typeof body.nama_unit === "string" ? body.nama_unit.trim() : "";
  const idWilayah = body.id_wilayah ? Number(body.id_wilayah) : null;
  const idPimpinan = body.id_pimpinan ? Number(body.id_pimpinan) : null;
  const idKoordinator = body.id_koordinator ? Number(body.id_koordinator) : null;

  if (!namaUnit) return gagal("Nama unit wajib diisi.", 400);

  const { data, error } = await supabase
    .from("unit_layanan")
    .insert({
      nama_unit: namaUnit.slice(0, 100),
      id_wilayah: idWilayah,
      id_pimpinan: idPimpinan,
      id_koordinator: idKoordinator,
    })
    .select("id_unit_layanan, nama_unit, id_wilayah, id_pimpinan, id_koordinator")
    .single();

  if (error) return gagal(`Gagal menambahkan unit: ${error.message}`, 500);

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

  const idUnit = Number(body.id_unit_layanan);
  const namaUnit = typeof body.nama_unit === "string" ? body.nama_unit.trim() : "";
  if (!idUnit || !namaUnit) return gagal("ID dan nama unit wajib diisi.", 400);

  const { data, error } = await supabase
    .from("unit_layanan")
    .update({
      nama_unit: namaUnit.slice(0, 100),
      id_wilayah: body.id_wilayah ? Number(body.id_wilayah) : null,
      id_pimpinan: body.id_pimpinan ? Number(body.id_pimpinan) : null,
      id_koordinator: body.id_koordinator ? Number(body.id_koordinator) : null,
    })
    .eq("id_unit_layanan", idUnit)
    .select("id_unit_layanan, nama_unit, id_wilayah, id_pimpinan, id_koordinator")
    .single();

  if (error) return gagal(`Gagal memperbarui unit: ${error.message}`, 500);

  return NextResponse.json({ success: true, data });
}
