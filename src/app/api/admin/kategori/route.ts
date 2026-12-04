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

  const nama = typeof body.nama_kategori === "string" ? body.nama_kategori.trim() : "";
  const idInduk = body.id_kategori_induk ? Number(body.id_kategori_induk) : null;
  const slaJam =
    body.batas_waktu_sla_jam != null ? Number(body.batas_waktu_sla_jam) : null;

  if (!nama) return gagal("Nama kategori wajib diisi.", 400);
  if (idInduk !== null && (!slaJam || slaJam < 1)) {
    return gagal("Subkategori wajib memiliki batas waktu SLA minimal 1 jam.", 400);
  }

  const { data, error } = await supabase
    .from("kategori_laporan")
    .insert({
      nama_kategori: nama.slice(0, 100),
      id_kategori_induk: idInduk,
      batas_waktu_sla_jam: idInduk !== null ? Math.round(slaJam!) : null,
    })
    .select("id_kategori, id_kategori_induk, nama_kategori, batas_waktu_sla_jam")
    .single();

  if (error) return gagal(`Gagal menambahkan kategori: ${error.message}`, 500);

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

  const idKategori = Number(body.id_kategori);
  const nama = typeof body.nama_kategori === "string" ? body.nama_kategori.trim() : "";
  const slaJam =
    body.batas_waktu_sla_jam != null ? Number(body.batas_waktu_sla_jam) : null;
  const batasKonfirmasi =
    body.batas_konfirmasi_hari != null ? Number(body.batas_konfirmasi_hari) : null;

  if (!idKategori || !nama) {
    return gagal("ID dan nama subkategori wajib diisi.", 400);
  }
  if (slaJam !== null && slaJam < 1) {
    return gagal("SLA minimal 1 jam.", 400);
  }
  if (batasKonfirmasi !== null && batasKonfirmasi < 1) {
    return gagal("Batas konfirmasi minimal 1 hari.", 400);
  }

  const updateData: {
    nama_kategori: string;
    batas_waktu_sla_jam?: number;
    batas_konfirmasi_hari?: number;
  } = {
    nama_kategori: nama.slice(0, 100),
  };
  if (slaJam !== null) updateData.batas_waktu_sla_jam = Math.round(slaJam);
  if (batasKonfirmasi !== null) updateData.batas_konfirmasi_hari = Math.round(batasKonfirmasi);

  const { data, error } = await supabase
    .from("kategori_laporan")
    .update(updateData)
    .eq("id_kategori", idKategori)
    .select("id_kategori, id_kategori_induk, nama_kategori, batas_waktu_sla_jam")
    .single();

  if (error) return gagal(`Gagal memperbarui kategori: ${error.message}`, 500);

  invalidasiMasterData();
  invalidasiLaporan();
  return NextResponse.json({ success: true, data });
}

export async function DELETE(request: NextRequest) {
  if (!verifikasiApiAdmin(request)) return gagal("Akses ditolak.", 403);

  const { searchParams } = new URL(request.url);
  const idKategori = Number(searchParams.get("id"));
  if (!idKategori) return gagal("ID kategori tidak valid.", 400);

  const { count } = await supabase
    .from("laporan")
    .select("id_laporan", { count: "exact", head: true })
    .eq("id_kategori", idKategori);

  if ((count || 0) > 0) {
    return gagal(
      "Kategori yang sudah dipakai laporan tidak dapat dihapus.",
      409
    );
  }

  const { error } = await supabase
    .from("kategori_laporan")
    .delete()
    .eq("id_kategori", idKategori);

  if (error) return gagal(`Gagal menghapus kategori: ${error.message}`, 500);

  invalidasiMasterData();
  return NextResponse.json({ success: true });
}
