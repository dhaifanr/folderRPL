import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { invalidasiLaporan } from "@/lib/dataPublik";

export async function POST(request) {
  try {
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

    if (!numRating || numRating < 1 || numRating > 5) {
      return NextResponse.json(
        { message: "Silakan pilih bintang penilaian antara 1 sampai 5." },
        { status: 400 }
      );
    }

    // Ambil laporan dari database untuk mendapatkan id_pelapor
    const { data: laporanRow, error: errLap } = await supabase
      .from("laporan")
      .select("id_laporan, id_pelapor, status")
      .eq("id_laporan", numericId)
      .maybeSingle();

    if (errLap || !laporanRow) {
      return NextResponse.json(
        { message: "Laporan tidak ditemukan di basis data." },
        { status: 404 }
      );
    }

    // Cek sesi pengguna
    let idPelapor = laporanRow.id_pelapor;
    const sessionCookie = request.cookies.get("tada_session");
    if (sessionCookie?.value) {
      try {
        const session = JSON.parse(sessionCookie.value);
        if (session.id_pengguna) {
          idPelapor = Number(session.id_pengguna);
        }
      } catch {
        // Gunakan id_pelapor dari laporan
      }
    }

    // Simpan penilaian kepuasan (upsert berdasarkan id_laporan karena UNIQUE)
    const { data: penilaianBaru, error: errInsert } = await supabase
      .from("penilaian_kepuasan")
      .upsert(
        {
          id_laporan: numericId,
          id_pelapor: idPelapor,
          rating: numRating,
          ulasan: ulasan?.trim() || null,
          waktu_penilaian: new Date().toISOString(),
        },
        { onConflict: "id_laporan" }
      )
      .select()
      .single();

    if (errInsert) {
      console.error("[POST /api/laporan/penilaian] Error:", errInsert.message);
      return NextResponse.json(
        { message: "Gagal menyimpan penilaian kepuasan." },
        { status: 500 }
      );
    }

    invalidasiLaporan(); // rata-rata kepuasan di Beranda & Peta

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
