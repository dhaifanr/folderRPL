import { NextResponse, type NextRequest } from "next/server";
import { supabase } from "@/lib/supabase";
import { invalidasiLaporan } from "@/lib/dataPublik";
import { ambilWilayahKoordinator } from "@/lib/petugas";

function gagal(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

/**
 * Verifikasi laporan oleh petugas koordinator (WF-04).
 * Body: { id_laporan, tindakan: "terima" | "tolak", id_unit_layanan?, id_petugas?, catatan?, alasan? }
 */
export async function POST(request: NextRequest) {
  let sesi: { id_pengguna?: number; peran?: string } = {};
  try {
    sesi = JSON.parse(request.cookies.get("tada_session")?.value || "{}");
  } catch {
    // Cookie rusak dianggap belum masuk
  }
  if (!sesi.id_pengguna) {
    return gagal("Sesi berakhir. Silakan masuk kembali.", 401);
  }
  if (sesi.peran !== "petugas") {
    return gagal("Akses ditolak. Hanya petugas yang dapat memverifikasi laporan.", 403);
  }
  const idVerifikator = Number(sesi.id_pengguna);

  const body = await request.json().catch(() => ({}));
  const idLaporan = Number(body.id_laporan);
  const tindakan = body.tindakan;
  if (!idLaporan || (tindakan !== "terima" && tindakan !== "tolak")) {
    return gagal("Data verifikasi tidak lengkap.", 400);
  }

  const { data: laporan } = await supabase
    .from("laporan")
    .select("id_laporan, id_pelapor, id_wilayah, status, judul")
    .eq("id_laporan", idLaporan)
    .is("deleted_at", null)
    .maybeSingle();
  if (!laporan) return gagal("Laporan tidak ditemukan.", 404);

  // Hanya petugas/koordinator unit di wilayah laporan (atau unit kabupaten) yang boleh memverifikasi
  const wilayahDiizinkan = await ambilWilayahKoordinator(idVerifikator);
  const punyaAkses = wilayahDiizinkan.some(
    (w) => w.id_wilayah === laporan.id_wilayah
  );
  if (!punyaAkses) {
    return gagal("Anda bukan koordinator untuk wilayah laporan ini.", 403);
  }

  if (laporan.status !== "menunggu_verifikasi") {
    return gagal("Laporan ini sudah diverifikasi sebelumnya. Muat ulang halaman.", 409);
  }

  const sekarang = new Date().toISOString();
  const kode = `#TDA-${String(idLaporan).padStart(4, "0")}`;

  if (tindakan === "tolak") {
    const alasan = typeof body.alasan === "string" ? body.alasan.trim() : "";
    if (!alasan) return gagal("Alasan penolakan wajib diisi.", 400);
    if (alasan.length > 255) return gagal("Alasan penolakan maksimal 255 karakter.", 400);

    // Filter status mencegah dua petugas memproses laporan yang sama bersamaan
    const { data: diubah, error } = await supabase
      .from("laporan")
      .update({
        status: "ditolak",
        alasan_moderasi: alasan,
        waktu_verifikasi: sekarang,
        id_verifikator: idVerifikator,
      })
      .eq("id_laporan", idLaporan)
      .eq("status", "menunggu_verifikasi")
      .select("id_laporan");
    if (error) return gagal("Gagal menyimpan penolakan. Coba lagi.", 500);
    if (!diubah?.length) return gagal("Laporan ini sudah diverifikasi sebelumnya.", 409);

    await Promise.all([
      supabase.from("riwayat_status").insert({
        id_laporan: idLaporan,
        status_lama: "menunggu_verifikasi",
        status_baru: "ditolak",
        id_pelaku: idVerifikator,
        catatan: `Laporan ditolak: ${alasan}`,
        is_publik: true,
      }),
      supabase
        .from("periode_sla")
        .update({ waktu_akhir: sekarang })
        .eq("id_laporan", idLaporan)
        .is("waktu_akhir", null),
      supabase.from("notifikasi").insert({
        id_penerima: laporan.id_pelapor,
        id_laporan: idLaporan,
        jenis: "penolakan",
        isi: `Laporan ${kode} ditolak. Alasan: ${alasan}`.slice(0, 255),
      }),
    ]);

    invalidasiLaporan();
    return NextResponse.json({ success: true, status: "ditolak" });
  }

  // tindakan === "terima"
  const idUnit = Number(body.id_unit_layanan);
  const idPetugas = Number(body.id_petugas);
  const catatan = typeof body.catatan === "string" ? body.catatan.trim() : "";
  if (!idUnit || !idPetugas) {
    return gagal("Pilih unit layanan dan petugas penanggung jawab.", 400);
  }

  const [{ data: unit }, { data: petugas }] = await Promise.all([
    supabase
      .from("unit_layanan")
      .select("id_unit_layanan, nama_unit, id_pimpinan, id_koordinator")
      .eq("id_unit_layanan", idUnit)
      .maybeSingle(),
    supabase
      .from("pengguna")
      .select("id_pengguna, nama, peran, status_akun, id_unit_layanan")
      .eq("id_pengguna", idPetugas)
      .maybeSingle(),
  ]);
  if (!unit) return gagal("Unit layanan tidak ditemukan.", 400);
  if (
    !petugas ||
    petugas.peran !== "petugas" ||
    petugas.status_akun !== "aktif" ||
    (petugas.id_unit_layanan !== idUnit && unit.id_koordinator !== idPetugas)
  ) {
    return gagal("Petugas yang dipilih tidak terdaftar aktif di unit tersebut.", 400);
  }

  const { data: diubah, error } = await supabase
    .from("laporan")
    .update({
      status: "diproses",
      id_petugas: idPetugas,
      id_pimpinan: unit.id_pimpinan,
      waktu_verifikasi: sekarang,
      id_verifikator: idVerifikator,
    })
    .eq("id_laporan", idLaporan)
    .eq("status", "menunggu_verifikasi")
    .select("id_laporan");
  if (error) return gagal("Gagal menyimpan disposisi. Coba lagi.", 500);
  if (!diubah?.length) return gagal("Laporan ini sudah diverifikasi sebelumnya.", 409);

  await Promise.all([
    supabase.from("riwayat_status").insert({
      id_laporan: idLaporan,
      status_lama: "menunggu_verifikasi",
      status_baru: "diproses",
      id_pelaku: idVerifikator,
      catatan: `Diteruskan ke ${unit.nama_unit}, ditangani ${petugas.nama}.`,
      is_publik: true,
    }),
    // Catatan koordinator hanya untuk petugas, tidak masuk riwayat publik
    supabase.from("notifikasi").insert({
      id_penerima: idPetugas,
      id_laporan: idLaporan,
      jenis: "penugasan",
      isi: `Anda ditugaskan menangani ${kode}: ${laporan.judul}.${
        catatan ? ` Catatan: ${catatan}` : ""
      }`.slice(0, 255),
    }),
  ]);

  invalidasiLaporan();
  return NextResponse.json({ success: true, status: "diproses" });
}
