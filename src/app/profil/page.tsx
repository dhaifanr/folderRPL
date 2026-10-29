import type { Metadata } from "next";
import { cookies } from "next/headers";
import { supabase } from "@/lib/supabase";
import ProfilClient from "./ProfilClient";

export const metadata: Metadata = {
  title: "Profil Saya · Tada! Tanggap Sumedang",
  description: "Pengaturan akun dan profil warga Tada! Tanggap Sumedang.",
};

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("tada_session");

  let idPengguna: number | undefined;
  let nama = "Warga";
  let surel = "warga@sumedang.go.id";
  let nomorTelepon = "";
  let peran = "Warga";
  let kategoriRentan = "";

  if (sessionCookie?.value) {
    try {
      const sesi = JSON.parse(sessionCookie.value);
      if (sesi.id_pengguna) idPengguna = Number(sesi.id_pengguna);
      if (sesi.nama) nama = sesi.nama;
      if (sesi.surel) surel = sesi.surel;
      if (sesi.peran) {
        peran = sesi.peran === "masyarakat" || sesi.peran === "warga" ? "Warga" : sesi.peran;
      }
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

  const { data: userRow } = await query.maybeSingle();

  if (userRow) {
    idPengguna = userRow.id_pengguna;
    nama = userRow.nama || nama;
    surel = userRow.surel || surel;
    nomorTelepon = userRow.nomor_telepon || "";
    kategoriRentan = userRow.kategori_rentan || "";
    peran =
      userRow.peran === "masyarakat" || userRow.peran === "warga"
        ? "Warga"
        : userRow.peran || "Warga";
  }

  return (
    <ProfilClient
      idPengguna={idPengguna}
      initialNama={nama}
      initialSurel={surel}
      initialTelepon={nomorTelepon}
      initialPeran={peran}
      initialKategoriRentan={kategoriRentan}
    />
  );
}
