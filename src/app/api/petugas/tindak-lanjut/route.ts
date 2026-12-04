import { NextResponse, type NextRequest } from "next/server";
import { supabase } from "@/lib/supabase";
import { invalidasiLaporan } from "@/lib/dataPublik";
import { kodeLaporan } from "@/lib/laporan";

function gagal(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function POST(request: NextRequest) {
  const rawSesi = request.cookies.get("tada_session")?.value;
  if (!rawSesi) return gagal("Sesi berakhir. Silakan masuk kembali.", 401);

  let idPetugas = 0;
  try {
    const sesi = JSON.parse(rawSesi);
    if (sesi.peran !== "petugas" || !sesi.id_pengguna) {
      return gagal("Akses ditolak. Hanya petugas yang dapat melakukan tindak lanjut.", 403);
    }
    idPetugas = Number(sesi.id_pengguna);
  } catch {
    return gagal("Sesi tidak valid.", 401);
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return gagal("Format permintaan tidak valid.", 400);
  }

  const idLaporan = Number(body.id_laporan);
  const aksi = body.aksi;
  if (!idLaporan || (aksi !== "progres" && aksi !== "selesai")) {
    return gagal("Permintaan tindak lanjut tidak valid.", 400);
  }

  const { data: laporan } = await supabase
    .from("laporan")
    .select("id_laporan, judul, status, id_pelapor, id_petugas, id_kategori")
    .eq("id_laporan", idLaporan)
    .is("deleted_at", null)
    .maybeSingle();

  if (!laporan) return gagal("Laporan tidak ditemukan.", 404);
  if (laporan.id_petugas && laporan.id_petugas !== idPetugas) {
    return gagal("Anda tidak ditugaskan pada laporan ini.", 403);
  }
  if (laporan.status !== "diproses") {
    return gagal(
      "Tindak lanjut hanya dapat dilakukan pada laporan berstatus Diproses.",
      409
    );
  }

  if (aksi === "progres") {
    const catatanProgres =
      typeof body.catatan_progres === "string" ? body.catatan_progres.trim() : "";
    if (!catatanProgres) {
      return gagal("Isi catatan progres terlebih dahulu.", 400);
    }
    const isPublik = body.is_publik !== false;

    const { error } = await supabase.from("riwayat_status").insert({
      id_laporan: idLaporan,
      status_lama: laporan.status,
      status_baru: laporan.status,
      id_pelaku: idPetugas,
      catatan: `Progres: ${catatanProgres}`,
      is_publik: isPublik,
    });

    if (error) return gagal("Gagal menyimpan progres.", 500);
    return NextResponse.json({ success: true });
  }

  // aksi === "selesai" -> Kirim bukti hasil
  const fotoUrl = typeof body.foto_url === "string" ? body.foto_url : "";
  const catatanHasil =
    typeof body.catatan_hasil === "string" ? body.catatan_hasil.trim() : "";

  if (!fotoUrl) {
    return gagal("Unggah minimal 1 foto bukti penanganan.", 400);
  }
  if (!catatanHasil) {
    return gagal("Isi catatan hasil penanganan sebelum mengirim bukti.", 400);
  }

  const sekarangIso = new Date().toISOString();
  const kode = kodeLaporan(idLaporan);

  // Hitung tenggat_konfirmasi (FR-017): default 7 hari atau sesuai kategori_laporan.batas_konfirmasi_hari
  let batasHari = 7;
  if (laporan.id_kategori) {
    const { data: katRow } = await supabase
      .from("kategori_laporan")
      .select("batas_konfirmasi_hari")
      .eq("id_kategori", laporan.id_kategori)
      .maybeSingle();
    if (katRow && Number(katRow.batas_konfirmasi_hari) >= 1) {
      batasHari = Number(katRow.batas_konfirmasi_hari);
    }
  }
  const tenggatKonfirmasiIso = new Date(
    Date.now() + batasHari * 24 * 60 * 60 * 1000
  ).toISOString();

  let { error: errUpdate } = await supabase
    .from("laporan")
    .update({ status: "ditangani", tenggat_konfirmasi: tenggatKonfirmasiIso, selesai_otomatis: false })
    .eq("id_laporan", idLaporan);

  // Fallback jika kolom FR-017 belum dimigrasi di Supabase
  if (
    errUpdate &&
    (errUpdate.message?.includes("tenggat_konfirmasi") ||
      errUpdate.message?.includes("selesai_otomatis") ||
      errUpdate.message?.includes("schema cache"))
  ) {
    const fallback = await supabase
      .from("laporan")
      .update({ status: "ditangani" })
      .eq("id_laporan", idLaporan);
    errUpdate = fallback.error;
  }

  if (errUpdate) {
    return gagal("Gagal memperbarui status laporan.", 500);
  }

  await Promise.all([
    supabase.from("lampiran_laporan").insert({
      id_laporan: idLaporan,
      jenis_lampiran: "bukti_tindak_lanjut",
      nama_berkas: "bukti_penanganan.jpg",
      path_berkas: fotoUrl,
      ukuran: 1024 * 80,
    }),
    supabase.from("riwayat_status").insert({
      id_laporan: idLaporan,
      status_lama: laporan.status,
      status_baru: "ditangani",
      id_pelaku: idPetugas,
      catatan: catatanHasil,
      is_publik: true,
    }),
    supabase
      .from("periode_sla")
      .update({ waktu_akhir: sekarangIso })
      .eq("id_laporan", idLaporan)
      .is("waktu_akhir", null),
    supabase.from("notifikasi").insert({
      id_penerima: laporan.id_pelapor,
      id_laporan: idLaporan,
      jenis: "konfirmasi_diminta",
      isi: `Penanganan ${kode} (${laporan.judul}) selesai dikerjakan. Mohon konfirmasi hasilnya.`.slice(
        0,
        255
      ),
    }),
  ]);

  invalidasiLaporan();
  return NextResponse.json({ success: true, status: "ditangani" });
}
