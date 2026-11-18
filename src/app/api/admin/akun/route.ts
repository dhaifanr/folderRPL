import { randomBytes, scryptSync } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { supabase } from "@/lib/supabase";
import { verifikasiApiAdmin } from "@/lib/admin";

function gagal(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

const PERAN_VALID = new Set(["warga", "petugas", "pimpinan", "administrator"]);

export async function POST(request: NextRequest) {
  if (!verifikasiApiAdmin(request)) return gagal("Akses ditolak.", 403);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return gagal("Format permintaan tidak valid.", 400);
  }

  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  const surel = typeof body.surel === "string" ? body.surel.trim().toLowerCase() : "";
  const telepon =
    typeof body.nomor_telepon === "string" ? body.nomor_telepon.trim() : null;
  const password = typeof body.password === "string" ? body.password : "";
  const peran = typeof body.peran === "string" ? body.peran : "petugas";
  const idUnit = body.id_unit_layanan ? Number(body.id_unit_layanan) : null;

  if (!nama || !surel) return gagal("Nama dan surel wajib diisi.", 400);
  if (!password || password.length < 8) {
    return gagal("Kata sandi minimal 8 karakter.", 400);
  }
  if (!PERAN_VALID.has(peran)) return gagal("Peran pengguna tidak valid.", 400);

  const { data: existing } = await supabase
    .from("pengguna")
    .select("id_pengguna")
    .eq("surel", surel)
    .maybeSingle();

  if (existing) {
    return gagal("Surel sudah terdaftar.", 409);
  }

  const { data, error } = await supabase
    .from("pengguna")
    .insert({
      nama: nama.slice(0, 100),
      surel: surel.slice(0, 100),
      nomor_telepon: telepon || null,
      kata_sandi_tersandi: hashPassword(password),
      peran,
      status_akun: "aktif",
      id_unit_layanan: idUnit,
    })
    .select("id_pengguna, nama, surel, peran, status_akun, id_unit_layanan")
    .single();

  if (error) return gagal(`Gagal menambahkan akun: ${error.message}`, 500);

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

  const idPengguna = Number(body.id_pengguna);
  if (!idPengguna) return gagal("ID pengguna tidak valid.", 400);

  const updateFields: Record<string, unknown> = {};
  if (typeof body.nama === "string" && body.nama.trim()) {
    updateFields.nama = body.nama.trim().slice(0, 100);
  }
  if (typeof body.peran === "string" && PERAN_VALID.has(body.peran)) {
    updateFields.peran = body.peran;
  }
  if (body.id_unit_layanan !== undefined) {
    updateFields.id_unit_layanan = body.id_unit_layanan
      ? Number(body.id_unit_layanan)
      : null;
  }
  if (body.status_akun === "aktif" || body.status_akun === "nonaktif") {
    updateFields.status_akun = body.status_akun;
  }

  if (Object.keys(updateFields).length === 0) {
    return gagal("Tidak ada perubahan yang dikirim.", 400);
  }

  const { data, error } = await supabase
    .from("pengguna")
    .update(updateFields)
    .eq("id_pengguna", idPengguna)
    .select("id_pengguna, nama, surel, peran, status_akun, id_unit_layanan")
    .single();

  if (error) return gagal(`Gagal memperbarui akun: ${error.message}`, 500);

  return NextResponse.json({ success: true, data });
}
