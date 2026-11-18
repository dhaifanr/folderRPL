import { NextResponse, type NextRequest } from "next/server";
import { supabase } from "@/lib/supabase";

function gagal(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function PATCH(request: NextRequest) {
  const rawSesi = request.cookies.get("tada_session")?.value;
  if (!rawSesi) return gagal("Sesi berakhir. Silakan masuk kembali.", 401);

  let idPengguna = 0;
  try {
    const sesi = JSON.parse(rawSesi);
    if (!sesi.id_pengguna) return gagal("Sesi tidak valid.", 401);
    idPengguna = Number(sesi.id_pengguna);
  } catch {
    return gagal("Sesi tidak valid.", 401);
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return gagal("Format permintaan tidak valid.", 400);
  }

  if (body.tandai_semua === true) {
    const { error } = await supabase
      .from("notifikasi")
      .update({ sudah_dibaca: true })
      .eq("id_penerima", idPengguna)
      .eq("sudah_dibaca", false);

    if (error) return gagal("Gagal menandai notifikasi.", 500);
    return NextResponse.json({ success: true });
  }

  const idNotifikasi = Number(body.id_notifikasi);
  if (!idNotifikasi) return gagal("ID notifikasi tidak valid.", 400);

  const { error } = await supabase
    .from("notifikasi")
    .update({ sudah_dibaca: true })
    .eq("id_notifikasi", idNotifikasi)
    .eq("id_penerima", idPengguna);

  if (error) return gagal("Gagal memperbarui notifikasi.", 500);
  return NextResponse.json({ success: true });
}
