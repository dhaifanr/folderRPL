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

  let idPimpinan = 0;
  try {
    const sesi = JSON.parse(rawSesi);
    if (sesi.peran !== "pimpinan" || !sesi.id_pengguna) {
      return gagal("Akses ditolak. Hanya pimpinan yang dapat menugaskan ulang.", 403);
    }
    idPimpinan = Number(sesi.id_pengguna);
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
  const idPetugas = Number(body.id_petugas);
  const tenggatRaw = typeof body.tenggat_baru === "string" ? body.tenggat_baru.trim() : "";
  const alasan = typeof body.alasan === "string" ? body.alasan.trim() : "";

  if (!idLaporan || !idPetugas) {
    return gagal("Pilih petugas penanggung jawab terlebih dahulu.", 400);
  }
  if (!tenggatRaw) {
    return gagal("Tentukan tenggat baru penanganan.", 400);
  }
  const tenggatBaruDate = new Date(tenggatRaw);
  if (isNaN(tenggatBaruDate.getTime()) || tenggatBaruDate.getTime() <= Date.now()) {
    return gagal("Tenggat baru harus lebih lambat dari waktu saat ini.", 400);
  }
  if (!alasan) {
    return gagal("Isi alasan penugasan ulang sebelum menyimpan.", 400);
  }

  const [{ data: laporan }, { data: petugas }, { data: periodeList }] = await Promise.all([
    supabase
      .from("laporan")
      .select("id_laporan, judul, status, id_petugas, id_verifikator")
      .eq("id_laporan", idLaporan)
      .is("deleted_at", null)
      .maybeSingle(),
    supabase
      .from("pengguna")
      .select("id_pengguna, nama, peran, status_akun")
      .eq("id_pengguna", idPetugas)
      .maybeSingle(),
    supabase
      .from("periode_sla")
      .select("id_periode_sla, urutan_periode, waktu_akhir")
      .eq("id_laporan", idLaporan)
      .order("urutan_periode", { ascending: false }),
  ]);

  if (!laporan) return gagal("Laporan tidak ditemukan.", 404);
  if (!petugas || petugas.peran !== "petugas" || petugas.status_akun !== "aktif") {
    return gagal("Petugas yang dipilih tidak aktif atau tidak valid.", 400);
  }

  const sekarangIso = new Date().toISOString();
  const tenggatBaruIso = tenggatBaruDate.toISOString();
  const durasiJam = Math.max(
    1,
    Math.round(((tenggatBaruDate.getTime() - Date.now()) / 3_600_000) * 100) / 100
  );
  const urutanBaru = (periodeList?.[0]?.urutan_periode || 1) + 1;
  const kode = kodeLaporan(idLaporan);

  // TC-028: Jika laporan terlambat sebelum diverifikasi, kembalikan ke menunggu_verifikasi
  const statusTujuan =
    laporan.id_verifikator === null ? "menunggu_verifikasi" : "diproses";

  const { error: errUpdate } = await supabase
    .from("laporan")
    .update({
      status: statusTujuan,
      id_petugas: idPetugas,
      id_pimpinan: idPimpinan,
      tenggat_sla: tenggatBaruIso,
    })
    .eq("id_laporan", idLaporan);

  if (errUpdate) {
    return gagal("Gagal menyimpan penugasan ulang ke database.", 500);
  }

  await Promise.all([
    // Tutup periode SLA lama yang masih terbuka
    supabase
      .from("periode_sla")
      .update({ waktu_akhir: sekarangIso })
      .eq("id_laporan", idLaporan)
      .is("waktu_akhir", null),
    // Buka periode SLA baru
    supabase.from("periode_sla").insert({
      id_laporan: idLaporan,
      urutan_periode: urutanBaru,
      jenis_periode: "tindak_lanjut",
      waktu_mulai: sekarangIso,
      durasi_sla_jam: durasiJam,
      tenggat: tenggatBaruIso,
      id_penetap: idPimpinan,
      alasan: alasan.slice(0, 255),
    }),
    // Catat riwayat status
    supabase.from("riwayat_status").insert({
      id_laporan: idLaporan,
      status_lama: laporan.status,
      status_baru: "diproses",
      id_pelaku: idPimpinan,
      catatan: `Ditugaskan ulang ke ${petugas.nama}. Alasan: ${alasan}`,
      is_publik: true,
    }),
    // Notifikasi ke petugas baru
    supabase.from("notifikasi").insert({
      id_penerima: idPetugas,
      id_laporan: idLaporan,
      jenis: "penugasan",
      isi: `Anda ditugaskan ulang menangani ${kode}: ${laporan.judul}.`.slice(0, 255),
    }),
  ]);

  invalidasiLaporan();
  return NextResponse.json({ success: true, status: "diproses" });
}
