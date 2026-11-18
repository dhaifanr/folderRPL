import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { invalidasiLaporan } from "@/lib/dataPublik";

export async function POST(request) {
  try {
    const body = await request.json();
    const id_laporan = body.id_laporan || body.idLaporan;
    const tindakan = body.tindakan;
    const alasan_penolakan = body.alasan_penolakan || body.alasan;

    if (!id_laporan || !tindakan) {
      return NextResponse.json(
        { message: "ID laporan dan tindakan wajib disertakan." },
        { status: 400 }
      );
    }

    if (tindakan === "tolak" && (!alasan_penolakan || !alasan_penolakan.trim())) {
      return NextResponse.json(
        { message: "Alasan penolakan wajib diisi jika hasil tidak sesuai." },
        { status: 400 }
      );
    }

    const sessionCookie = request.cookies.get("tada_session");
    let idPengguna = null;
    let namaPengguna = "Warga Pelapor";

    if (sessionCookie?.value) {
      try {
        const session = JSON.parse(sessionCookie.value);
        if (session.id_pengguna) idPengguna = session.id_pengguna;
        if (session.nama) namaPengguna = session.nama;
      } catch {
        // Abaikan
      }
    }

    const statusBaru = tindakan === "setuju" ? "selesai" : "diproses";
    const catatanRiwayat =
      tindakan === "setuju"
        ? "Pelapor menyetujui hasil penanganan. Laporan dinyatakan selesai."
        : `Pelapor menolak hasil penanganan: "${alasan_penolakan}". Petugas ditugaskan kembali.`;

    // Cek apakah id_laporan berupa angka (database) atau string kode
    const numericId = parseInt(id_laporan, 10);

    if (!isNaN(numericId)) {
      const dbTasks = [
        supabase
          .from("laporan")
          .update({ status: statusBaru })
          .eq("id_laporan", numericId),
        supabase.from("riwayat_status").insert({
          id_laporan: numericId,
          status_lama: "ditangani",
          status_baru: statusBaru,
          catatan: catatanRiwayat,
        }),
      ];

      // Jika ditolak, buat periode SLA baru secara paralel
      if (tindakan === "tolak") {
        dbTasks.push(
          supabase.from("periode_sla").insert({
            id_laporan: numericId,
            urutan_periode: 2,
            jenis_periode: "penolakan_warga",
            alasan_reset: alasan_penolakan,
            waktu_mulai: new Date().toISOString(),
            waktu_tenggat: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          })
        );
      }

      await Promise.all(dbTasks);
      invalidasiLaporan();
    }

    return NextResponse.json({
      success: true,
      status: statusBaru,
      message:
        tindakan === "setuju"
          ? "Terima kasih! Konfirmasi hasil berhasil disimpan. Laporan kini Selesai."
          : "Penolakan hasil berhasil dikirim. Laporan akan ditindaklanjuti kembali oleh petugas.",
    });
  } catch (err) {
    console.error("[Konfirmasi Hasil] Error:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server saat memproses konfirmasi." },
      { status: 500 }
    );
  }
}

