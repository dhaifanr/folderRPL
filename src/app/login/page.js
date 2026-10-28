import Header from "@/components/Header";
import FormMasuk from "@/components/FormMasuk";
import Tombol from "@/components/Tombol";

export const metadata = {
  title: "Masuk · Tada!",
};

export default async function HalamanMasuk({ searchParams }) {
  // Diisi oleh halaman daftar setelah akun berhasil dibuat (/login?daftar=sukses)
  const baruDaftar = (await searchParams).daftar === "sukses";

  return (
    <div className="flex flex-1 flex-col bg-bg-brand-lembut">
      <Header />

      <main className="flex w-full flex-col items-center px-4 pt-12 pb-12 sm:px-20 sm:pt-24">
        <div className="flex w-full max-w-[480px] flex-col gap-5 rounded-sudut-lg border border-garis-default bg-bg-permukaan p-6 shadow-kartu sm:p-10">
          <h1 className="text-2xl leading-8 font-bold text-teks-utama">
            Masuk ke Tada!
          </h1>
          <p className="text-base leading-6 text-teks-sekunder">
            Masuk untuk membuat dan memantau laporan.
          </p>

          <FormMasuk baruDaftar={baruDaftar} />

          {!baruDaftar && (
            <div className="flex w-full items-center justify-center gap-1">
              <p className="text-base leading-6 whitespace-nowrap text-teks-sekunder">
                Belum punya akun?
              </p>
              <Tombol href="/register" varian="teks">
                Daftar
              </Tombol>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
