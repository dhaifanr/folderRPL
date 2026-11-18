import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export type SesiAdmin = {
  id_pengguna: number;
  nama: string;
  peran: string;
};

/** Baca sesi dari cookie `tada_session`. Mengembalikan null jika bukan administrator. */
export async function bacaSesiAdmin(): Promise<SesiAdmin | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("tada_session")?.value;
  if (!raw) return null;
  try {
    const sesi = JSON.parse(raw);
    if (sesi.peran !== "administrator" || !sesi.id_pengguna) return null;
    return {
      id_pengguna: Number(sesi.id_pengguna),
      nama: sesi.nama || "Admin Tada",
      peran: sesi.peran,
    };
  } catch {
    return null;
  }
}

/** Verifikasi sesi administrator pada API route handler. */
export function verifikasiApiAdmin(request: NextRequest): SesiAdmin | null {
  const raw = request.cookies.get("tada_session")?.value;
  if (!raw) return null;
  try {
    const sesi = JSON.parse(raw);
    if (sesi.peran !== "administrator" || !sesi.id_pengguna) return null;
    return {
      id_pengguna: Number(sesi.id_pengguna),
      nama: sesi.nama || "Admin Tada",
      peran: sesi.peran,
    };
  } catch {
    return null;
  }
}
