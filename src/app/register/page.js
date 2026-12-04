import Header from "@/components/Header";
import FormDaftar from "@/components/FormDaftar";
import Tombol from "@/components/Tombol";
import AtmosphericGlow from "@/components/AtmosphericGlow";

export const metadata = {
  title: "Daftar · Tada!",
};

export default function HalamanDaftar() {
  return (
    <div className="relative flex min-h-screen flex-1 flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <Header />

      <main className="relative z-10 flex w-full flex-1 flex-col items-center px-4 py-10 sm:px-20">
        <div className="flex w-full max-w-[460px] flex-col gap-5 rounded-[20px] border border-white/80 bg-white/95 p-8 shadow-[0_12px_40px_rgba(15,23,42,0.08)] backdrop-blur-md sm:p-10">
          <h1 className="text-2xl leading-8 font-bold text-teks-utama">
            Buat akun pelapor
          </h1>
          <p className="text-base leading-6 text-teks-sekunder">
            Akun dipakai untuk mengirim laporan dan memantau tindak lanjutnya.
          </p>

          <FormDaftar />

          <div className="flex w-full items-center justify-center gap-1">
            <p className="text-base leading-6 whitespace-nowrap text-teks-sekunder">
              Sudah punya akun?
            </p>
            <Tombol href="/login" varian="teks">
              Masuk
            </Tombol>
          </div>
        </div>
      </main>
    </div>
  );
}
