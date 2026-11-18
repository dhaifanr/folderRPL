import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { invalidasiLaporan } from "@/lib/dataPublik";

export async function GET(request) {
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

    let query = supabase
      .from("pengguna")
      .select("id_pengguna, nama, surel, nomor_telepon, peran, kategori_rentan");

    if (idPengguna) {
      query = query.eq("id_pengguna", idPengguna);
    } else {
      query = query.order("id_pengguna", { ascending: false }).limit(1);
    }

    const { data: userRow, error } = await query.maybeSingle();

    if (error || !userRow) {
      return NextResponse.json(
        { success: false, message: "Data profil tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: userRow,
    });
  } catch (err) {
    console.error("[GET /api/profil] Error:", err);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan saat memuat profil." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { nama, nomor_telepon, kategori_rentan } = body;

    if (!nama || !nama.trim()) {
      return NextResponse.json(
        { message: "Nama lengkap wajib diisi." },
        { status: 400 }
      );
    }

    const sessionCookie = request.cookies.get("tada_session");
    let sessionObj = {};
    let idPengguna = body.id_pengguna ? Number(body.id_pengguna) : null;

    if (sessionCookie?.value) {
      try {
        sessionObj = JSON.parse(sessionCookie.value);
        if (sessionObj.id_pengguna) {
          idPengguna = Number(sessionObj.id_pengguna);
        }
      } catch {
        // Abaikan
      }
    }

    if (!idPengguna) {
      const { data: fallbackUser } = await supabase
        .from("pengguna")
        .select("id_pengguna, surel, peran")
        .order("id_pengguna", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (fallbackUser) {
        idPengguna = fallbackUser.id_pengguna;
        sessionObj = fallbackUser;
      }
    }

    if (!idPengguna) {
      return NextResponse.json(
        { message: "Sesi pengguna tidak ditemukan." },
        { status: 401 }
      );
    }

    const validRentan = ["lansia", "anak", "ibu_hamil"].includes(kategori_rentan)
      ? kategori_rentan
      : null;

    const { data: updatedUser, error } = await supabase
      .from("pengguna")
      .update({
        nama: nama.trim(),
        nomor_telepon: nomor_telepon?.trim() || null,
        kategori_rentan: validRentan,
      })
      .eq("id_pengguna", idPengguna)
      .select("id_pengguna, nama, surel, nomor_telepon, peran, kategori_rentan")
      .single();

    if (error) {
      console.error("[PUT /api/profil] Error:", error.message);
      return NextResponse.json(
        { message: "Gagal menyimpan perubahan profil." },
        { status: 500 }
      );
    }

    invalidasiLaporan(); // kategori_rentan memengaruhi statistik Peta

    const response = NextResponse.json({
      success: true,
      message: "Perubahan Berhasil Tersimpan",
      data: updatedUser,
    });

    // Perbarui cookie sesi agar nama pengguna langsung terupdate di seluruh halaman
    const updatedSession = {
      ...sessionObj,
      id_pengguna: updatedUser.id_pengguna,
      nama: updatedUser.nama,
      surel: updatedUser.surel,
      peran: updatedUser.peran,
    };

    response.cookies.set("tada_session", JSON.stringify(updatedSession), {
      httpOnly: false,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error("[PUT /api/profil] Unexpected error:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server saat menyimpan profil." },
      { status: 500 }
    );
  }
}
