import type { Metadata } from "next";
import PetaLaporanClient from "./PetaLaporanClient";

export const metadata: Metadata = {
  title: "Peta & Statistik Laporan · Tada! Tanggap Sumedang",
  description:
    "Sebaran laporan dan kinerja penanganan di Kabupaten Sumedang. Data pribadi pelapor tidak ditampilkan.",
};

export default function PetaLaporanPage() {
  return <PetaLaporanClient />;
}
