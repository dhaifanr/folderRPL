import { scryptSync, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== "string") return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;

  const [, salt, hashHex] = parts;
  const derived = scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(hashHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return timingSafeEqual(derived, storedBuf);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    // TC-007: Field kosong
    if (!email || !password) {
      return NextResponse.json(
        { message: "Harap isi surel dan kata sandi." },
        { status: 400 }
      );
    }

    // Cari pengguna berdasarkan surel di tabel pengguna Supabase
    const { data: pengguna, error } = await supabase
      .from("pengguna")
      .select(
        "id_pengguna, nama, surel, nomor_telepon, kata_sandi_tersandi, peran, status_akun, kategori_rentan, id_unit_layanan"
      )
      .eq("surel", email)
      .maybeSingle();

    if (error) {
      console.error("[Login] Database query error:", error.message);
      return NextResponse.json(
        { message: "Gagal memverifikasi akun di server." },
        { status: 500 }
      );
    }

    // TC-007: Pesan kegagalan harus sama baik surel tidak ditemukan maupun sandi salah
    if (!pengguna || !verifyPassword(password, pengguna.kata_sandi_tersandi)) {
      return NextResponse.json(
        { message: "Surel atau kata sandi salah. Coba lagi." },
        { status: 401 }
      );
    }

    // TC-007: Akun nonaktif ditolak walaupun kata sandi benar
    if (pengguna.status_akun !== "aktif") {
      return NextResponse.json(
        { message: "Akun Anda dinonaktifkan. Hubungi administrator." },
        { status: 403 }
      );
    }

    const userSession = {
      id_pengguna: pengguna.id_pengguna,
      nama: pengguna.nama,
      surel: pengguna.surel,
      peran: pengguna.peran,
      kategori_rentan: pengguna.kategori_rentan,
      id_unit_layanan: pengguna.id_unit_layanan,
    };

    const response = NextResponse.json(
      {
        message: "Berhasil masuk.",
        user: userSession,
      },
      { status: 200 }
    );

    // Simpan sesi pada cookie httpOnly (NFR-001 & NFR-002)
    response.cookies.set("tada_session", JSON.stringify(userSession), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24, // 24 jam
    });

    return response;
  } catch (err) {
    console.error("[Login] Unexpected error:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
