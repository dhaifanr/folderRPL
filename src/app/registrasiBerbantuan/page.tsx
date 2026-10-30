import type { Metadata } from "next";
import { redirect } from "next/navigation";
import HeaderPetugas from "@/components/petugas/HeaderPetugas";
import { bacaSesiPetugas } from "@/lib/petugas";
import FormRegistrasiBerbantuan from "./FormRegistrasiBerbantuan";

export const metadata: Metadata = {
  title: "Registrasi Berbantuan · Tada! Tanggap Sumedang",
};

export default async function RegistrasiBerbantuanPage() {
  const sesi = await bacaSesiPetugas();
  if (!sesi) redirect("/login");

  return (
    <div className="flex flex-1 flex-col bg-bg-brand-lembut">
      <HeaderPetugas menuAktif="registrasi" nama={sesi.nama} />
      <main className="flex w-full flex-col items-center px-4 pt-8 pb-12 sm:px-20">
        <div className="flex w-full max-w-[640px] flex-col gap-5 rounded-sudut-lg border border-garis-default bg-bg-permukaan p-6 shadow-kartu sm:p-10">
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
