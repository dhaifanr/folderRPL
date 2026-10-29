import { cookies } from "next/headers";
import BuatLaporanClient from "./BuatLaporanClient";

export const metadata = {
  title: "Buat Laporan · Tada! Tanggap Sumedang",
  description:
    "Kirim laporan pengaduan masalah infrastruktur dan fasilitas publik di Kabupaten Sumedang.",
};

export default async function BuatLaporanPage() {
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
    <BuatLaporanClient
      namaPengguna={namaPengguna}
      peranPengguna={peranPengguna}
    />
  );
}

