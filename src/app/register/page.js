import Header from "@/components/Header";
import FormDaftar from "@/components/FormDaftar";
import Tombol from "@/components/Tombol";

export const metadata = {
  title: "Daftar · Tada!",
};

export default function HalamanDaftar() {
  return (
    <div className="flex flex-1 flex-col bg-bg-brand-lembut">
      <Header />

      <main className="flex w-full flex-col items-center px-4 pt-8 pb-12 sm:px-20">
        <div className="flex w-full max-w-[560px] flex-col gap-5 rounded-sudut-lg border border-garis-default bg-bg-permukaan p-6 shadow-kartu sm:p-10">
          <h1 className="text-2xl leading-8 font-bold text-teks-utama">
            Buat akun warga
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
