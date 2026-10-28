import Header from "@/components/Header";
import FormMasuk from "@/components/FormMasuk";
import Tombol from "@/components/Tombol";

export const metadata = {
  title: "Masuk · Tada!",
};

export default function HalamanMasuk() {
  return (
    <div className="flex flex-1 flex-col bg-bg-halaman">
      <Header />

      <main className="flex w-full flex-col items-center px-4 pt-12 pb-12 sm:px-20 sm:pt-24">
        <div className="flex w-full max-w-[480px] flex-col gap-5 rounded-sudut-lg border border-garis-default bg-bg-permukaan p-6 shadow-kartu sm:p-10">
          <h1 className="text-2xl leading-8 font-bold text-teks-utama">
            Masuk ke Tada!
          </h1>
          <p className="text-base leading-6 text-teks-sekunder">
            Masuk untuk membuat dan memantau laporan.
          </p>

          <FormMasuk />

          <div className="flex w-full items-start justify-center gap-1">
            <p className="text-base leading-6 whitespace-nowrap text-teks-sekunder">
              Belum punya akun?
            </p>
            <Tombol href="/register" varian="teks">
              Daftar
            </Tombol>
          </div>
        </div>
      </main>
    </div>
  );
}
