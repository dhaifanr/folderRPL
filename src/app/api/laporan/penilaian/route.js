import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { invalidasiLaporan } from "@/lib/dataPublik";

export async function POST(request) {
  try {
    const sessionCookie = request.cookies.get("tada_session");
    let idPengguna = null;
    if (sessionCookie?.value) {
      try {
        const session = JSON.parse(sessionCookie.value);
        if (session.id_pengguna) idPengguna = Number(session.id_pengguna);
      } catch {
        // Abaikan
      }
    }

    if (!idPengguna) {
      return NextResponse.json(
        { message: "Sesi berakhir. Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { idLaporan, rating, ulasan } = body;

    const numericId = parseInt(String(idLaporan).replace(/\D/g, ""), 10);
    const numRating = Number(rating);

    if (!numericId || isNaN(numericId)) {
      return NextResponse.json(
        { message: "ID laporan tidak valid." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return NextResponse.json(
        { message: "Silakan pilih bintang penilaian antara 1 sampai 5." },
        { status: 400 }
      );
    }

    const { data: laporanRow, error: errLap } = await supabase
      .from("laporan")
      .select("id_laporan, id_pelapor, status")
      .eq("id_laporan", numericId)
      .is("deleted_at", null)
      .maybeSingle();

    if (errLap || !laporanRow) {
      return NextResponse.json(
        { message: "Laporan tidak ditemukan di basis data." },
        { status: 404 }
      );
    }

    if (laporanRow.id_pelapor !== idPengguna) {
      return NextResponse.json(
        { message: "Anda tidak berhak memberi penilaian pada laporan milik pelapor lain." },
        { status: 403 }
      );
    }

    if (laporanRow.status !== "selesai") {
      return NextResponse.json(
        { message: "Penilaian hanya dapat diberikan setelah laporan berstatus Selesai." },
        { status: 409 }
      );
    }

    // TC-036: Penilaian ganda ditolak dengan 409
    const { data: existingRating } = await supabase
      .from("penilaian_kepuasan")
      .select("id_penilaian")
      .eq("id_laporan", numericId)
      .maybeSingle();

    if (existingRating) {
      return NextResponse.json(
        { message: "Laporan ini sudah pernah diberi penilaian sebelumnya." },
        { status: 409 }
      );
    }

    const { data: penilaianBaru, error: errInsert } = await supabase
      .from("penilaian_kepuasan")
      .insert({
        id_laporan: numericId,
        id_pelapor: idPengguna,
        rating: numRating,
        ulasan: typeof ulasan === "string" && ulasan.trim() ? ulasan.trim() : null,
        waktu_penilaian: new Date().toISOString(),
      })
      .select()
      .single();

    if (errInsert) {
      console.error("[POST /api/laporan/penilaian] Error:", errInsert.message);
      return NextResponse.json(
        { message: "Gagal menyimpan penilaian kepuasan." },
        { status: 500 }
      );
    }

    invalidasiLaporan();

    return NextResponse.json({
      success: true,
      message: "Penilaian Berhasil Terkirim",
      data: penilaianBaru,
    });
  } catch (err) {
    console.error("[POST /api/laporan/penilaian] Unexpected error:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server saat mengirim penilaian." },
      { status: 500 }
    );
  }
}
