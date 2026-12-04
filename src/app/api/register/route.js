import { randomBytes, scryptSync } from "node:crypto";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { invalidasiLaporan } from "@/lib/dataPublik";

const KATEGORI_RENTAN_VALID = new Set(["lansia", "anak", "ibu_hamil", "disabilitas"]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEPON_REGEX = /^[0-9]{10,20}$/;

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const nama = typeof body.nama === "string" ? body.nama.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const telepon =
      typeof body.telepon === "string" ? body.telepon.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const rawRentan =
      typeof body.kategoriRentan === "string" && body.kategoriRentan.trim() !== ""
        ? body.kategoriRentan.trim()
        : null;

    // Validasi batas panjang & field wajib (TC-002, TC-003, TC-004)
    if (!nama || nama.length > 100) {
      return NextResponse.json(
        { message: "Nama lengkap wajib diisi (1–100 karakter)." },
        { status: 400 }
      );
    }

    if (!email || email.length > 100 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { message: "Format surel tidak valid (maksimal 100 karakter)." },
        { status: 400 }
      );
    }

    if (!telepon || !TELEPON_REGEX.test(telepon)) {
      return NextResponse.json(
        { message: "Nomor telepon wajib berupa 10–20 digit angka." },
        { status: 400 }
      );
    }

    if (!password || password.length < 8) {
      return NextResponse.json(
        { message: "Kata sandi minimal 8 karakter." },
        { status: 400 }
      );
    }

    if (rawRentan !== null && !KATEGORI_RENTAN_VALID.has(rawRentan)) {
      return NextResponse.json(
        { message: "Pilihan kategori rentan tidak valid." },
        { status: 400 }
      );
    }

    // Cek apakah surel sudah terdaftar di tabel pengguna (TC-002)
    const { data: existingUser, error: checkError } = await supabase
      .from("pengguna")
      .select("id_pengguna")
      .eq("surel", email)
      .maybeSingle();

    if (checkError) {
      console.error("[Register] Database check error:", checkError.message);
      return NextResponse.json(
        { message: "Gagal memeriksa data pengguna di server." },
        { status: 500 }
      );
    }

    if (existingUser) {
      return NextResponse.json(
        { message: "Surel sudah terdaftar. Gunakan surel lain atau masuk." },
        { status: 409 }
      );
    }

    // Hash kata sandi dengan salt (NFR-001) & paksa peran = 'warga' (TC-005)
    const kata_sandi_tersandi = hashPassword(password);

    const { data: newUser, error: insertError } = await supabase
      .from("pengguna")
      .insert([
        {
          nama,
          surel: email,
          nomor_telepon: telepon,
          kata_sandi_tersandi,
          peran: "warga",
          status_akun: "aktif",
          kategori_rentan: rawRentan,
        },
      ])
      .select("id_pengguna, nama, surel, peran, kategori_rentan, tanggal_daftar")
      .single();

    if (insertError) {
      console.error("[Register] Insert error:", insertError.message);
      return NextResponse.json(
        { message: "Gagal menyimpan akun baru. Silakan coba lagi." },
        { status: 500 }
      );
    }

    if (rawRentan) invalidasiLaporan(); // statistik kelompok rentan di Peta

    return NextResponse.json(
      {
        message: "Akun berhasil dibuat. Silakan masuk.",
        user: newUser,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Register] Unexpected error:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
