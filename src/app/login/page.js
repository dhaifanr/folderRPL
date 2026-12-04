import Header from "@/components/Header";
import FormMasuk from "@/components/FormMasuk";
import Tombol from "@/components/Tombol";
import AtmosphericGlow from "@/components/AtmosphericGlow";

export const metadata = {
  title: "Masuk · Tada!",
};

export default async function HalamanMasuk({ searchParams }) {
  // Diisi oleh halaman daftar setelah akun berhasil dibuat (/login?daftar=sukses)
  const baruDaftar = (await searchParams).daftar === "sukses";

  return (
    <div className="relative flex min-h-screen flex-1 flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <Header />

      <main className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-4 py-12 sm:px-20">
        <div className="flex w-full max-w-[440px] flex-col gap-5 rounded-[20px] border border-white/80 bg-white/95 p-8 shadow-[0_12px_40px_rgba(15,23,42,0.08)] backdrop-blur-md sm:p-10">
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
