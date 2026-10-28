import { cookies } from "next/headers";
import LaporanSayaClient from "./LaporanSayaClient";

export const metadata = {
  title: "Laporan Saya · Tada! Tanggap Sumedang",
  description: "Daftar laporan pengaduan masyarakat yang telah Anda kirimkan.",
};

export default async function LaporanSayaPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("tada_session");

  let namaPengguna = "Renadi Wilantara";
  let peranPengguna = "Warga";

  if (sessionCookie?.value) {
    try {
      const dataSesi = JSON.parse(sessionCookie.value);
      if (dataSesi.nama) namaPengguna = dataSesi.nama;
      if (dataSesi.peran) {
        peranPengguna =
          dataSesi.peran === "masyarakat" ? "Warga" : dataSesi.peran;
      }
    } catch {
      // Abaikan jika cookie tidak valid
    }
  }

  return (
    <LaporanSayaClient
      namaPengguna={namaPengguna}
      peranPengguna={peranPengguna}
    />
  );
}

