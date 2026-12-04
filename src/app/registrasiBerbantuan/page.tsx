import type { Metadata } from "next";
import { redirect } from "next/navigation";
import HeaderPetugas from "@/components/petugas/HeaderPetugas";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import { bacaSesiPetugas } from "@/lib/petugas";
import FormRegistrasiBerbantuan from "./FormRegistrasiBerbantuan";

export const metadata: Metadata = {
  title: "Registrasi Berbantuan · Tada! Tanggap Sumedang",
};

export default async function RegistrasiBerbantuanPage() {
  const sesi = await bacaSesiPetugas();
  if (!sesi) redirect("/login");

  return (
    <div className="relative flex min-h-screen flex-1 flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderPetugas menuAktif="registrasi" nama={sesi.nama} />
      <main className="relative z-10 flex w-full flex-col items-center px-4 pt-8 pb-12 sm:px-20">
        <div className="flex w-full max-w-[540px] flex-col gap-5 rounded-[20px] border border-white/80 bg-white/95 p-8 shadow-[0_12px_40px_rgba(15,23,42,0.08)] backdrop-blur-md sm:p-10">
          <h1 className="text-2xl leading-8 font-bold text-teks-utama">Registrasi berbantuan</h1>
          <p className="text-base leading-6 text-teks-sekunder">
            Buat akun warga atas persetujuan warga yang bersangkutan. Akun tetap berperan Warga dan
            kredensial diberikan langsung ke warga.
          </p>
          <FormRegistrasiBerbantuan />
          <p className="text-sm leading-5 text-teks-sekunder">
            Setelah akun dibuat, serahkan surel dan kata sandi sementara ke warga. Petugas tidak
            mendapat akses ke akun warga.
          </p>
        </div>
      </main>
    </div>
  );
}
