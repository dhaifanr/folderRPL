import Image from "next/image";
import Link from "next/link";
import PetaLaporanPage from "./petaLaporan";
import DetailLaporanPage from "./detailLaporan";
import LaporanSayaPage from "./laporanSaya/page";

const METRICS = [
  { label: "Laporan masuk bulan ini", value: "134" },
  { label: "Selesai tepat waktu", value: "82%" },
  { label: "Rata-rata penanganan", value: "2,4 hari" },
  { label: "Kepuasan warga", value: "4,3 / 5" },
] as const;

const WORKFLOW_STEPS = [
  {
    title: "1. Kirim laporan",
    description: "Pilih kategori, tandai lokasi, unggah foto.",
  },
  {
    title: "2. Diverifikasi",
    description: "Petugas kecamatan memeriksa dan meneruskan ke unit terkait.",
  },
  {
    title: "3. Ditangani",
    description: "Petugas bekerja sesuai batas waktu kategori.",
  },
  {
    title: "4. Kamu konfirmasi",
    description: "Laporan selesai setelah kamu menyetujui hasilnya.",
  },
] as const;

function MapPreview() {
  return (
    <div
      className="relative h-[360px] w-full overflow-hidden rounded-[10px] border border-[var(--garis-default)] bg-[#ecefe7]"
      data-name="Peta"
    >
      {/* River (Sungai) */}
      <div className="absolute inset-[-1px_-1px_calc(86.11%+0.72px)_-1px]">
        <div className="absolute inset-[-14%_-0.55%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/sungai.svg"
          />
        </div>
      </div>

      {/* Roads (Jalan) */}
      <div className="absolute inset-[-1px_-1px_calc(88.89%+0.78px)_-1px]">
        <div className="absolute inset-[-12.5%_-0.39%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/jalan-0.svg"
          />
        </div>
      </div>
      <div className="absolute inset-[-1px_calc(92.19%+0.84px)_-1px_-1px]">
        <div className="absolute inset-[-1.11%_-4%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/jalan-1.svg"
          />
        </div>
      </div>
      <div className="absolute inset-[-1px_calc(87.5%+0.75px)_-1px_-1px]">
        <div className="absolute inset-[-1.11%_-2.5%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/jalan-2.svg"
          />
        </div>
      </div>
      <div className="absolute inset-[-1px_-1px_calc(94.44%+0.89px)_-1px]">
        <div className="absolute inset-[-10%_-0.16%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/jalan-3.svg"
          />
        </div>
      </div>
      <div className="absolute inset-[-1px_calc(93.75%+0.88px)_-1px_-1px]">
        <div className="absolute inset-[-0.56%_-2.5%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/jalan-4.svg"
          />
        </div>
      </div>
      <div className="absolute inset-[-1px_-1px_calc(97.22%+0.94px)_-1px]">
        <div className="absolute inset-[-20%_-0.16%]">
          <img
            alt=""
            className="block size-full max-w-none"
            src="/assets/jalan-5.svg"
          />
        </div>
      </div>

      {/* Report Markers (Titik laporan) */}
      <Link
        href="/?page=petaLaporan"
        aria-label="Lihat titik laporan 1"
        className="absolute left-[calc(50%-110px)] top-[calc(50%-75px)] size-[18px] -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src="/assets/titik-0.svg"
        />
      </Link>
      <Link
        href="/?page=petaLaporan"
        aria-label="Lihat titik laporan 2"
        className="absolute left-[calc(50%+65px)] top-[calc(50%-20px)] size-[18px] -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src="/assets/titik-1.svg"
        />
      </Link>
      <Link
        href="/?page=petaLaporan"
        aria-label="Lihat titik laporan 3"
        className="absolute left-[calc(50%-20px)] top-[calc(50%+20px)] size-[18px] -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src="/assets/titik-2.svg"
        />
      </Link>
      <Link
        href="/?page=petaLaporan"
        aria-label="Lihat titik laporan 4"
        className="absolute left-[calc(50%+200px)] top-[calc(50%-85px)] size-[18px] -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src="/assets/titik-3.svg"
        />
      </Link>
      <Link
        href="/?page=petaLaporan"
        aria-label="Lihat titik laporan 5"
        className="absolute left-[calc(50%-170px)] top-1/2 size-[18px] -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src="/assets/titik-4.svg"
        />
      </Link>
      <Link
        href="/?page=petaLaporan"
        aria-label="Lihat titik laporan 6"
        className="absolute left-[calc(50%+150px)] top-[calc(50%+50px)] size-[18px] -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125"
      >
        <img
          alt=""
          className="block size-full max-w-none"
          src="/assets/titik-3.svg"
        />
      </Link>

      {/* Zoom Controls */}
      <div className="absolute right-[9px] top-[11px] flex flex-col overflow-hidden rounded-[8px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)]">
        <button
          type="button"
          aria-label="Perbesar peta"
          className="flex size-[32px] items-center justify-center text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)] hover:bg-[var(--bg-lembut)]"
        >
          +
        </button>
        <button
          type="button"
          aria-label="Perkecil peta"
          className="flex size-[32px] items-center justify-center border-t border-[var(--garis-default)] text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)] hover:bg-[var(--bg-lembut)]"
        >
          −
        </button>
      </div>

      {/* Attribution */}
      <div className="absolute bottom-0 right-0 bg-[var(--bg-permukaan)] px-[6px] py-[2px]">
        <p className="text-[12px] font-medium leading-[16px] text-[var(--teks-sekunder)]">
          © OpenStreetMap
        </p>
      </div>
    </div>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  if (page === "petaLaporan") {
    return <PetaLaporanPage />;
  }
  if (page === "detailLaporan") {
    return <DetailLaporanPage />;
  }
  if (page === "laporanSaya") {
    return <LaporanSayaPage />;
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[var(--bg-halaman)]">
      {/* Background Art & Atmospheric Layers (Optimized with Next/Image & GPU-friendly gradients) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="relative mx-auto h-full max-w-[1440px]">
          {/* Masjid Agung Sumedang (Hero Right Background) */}
          <div className="absolute left-[434px] top-[7px] h-[804px] w-[1219px] opacity-95">
            <Image
              alt=""
              src="/assets/masjid-agung-sumedang.png"
              width={1219}
              height={804}
              priority
              quality={75}
              sizes="(max-width: 1024px) 100vw, 1219px"
              className="h-[101.12%] w-[100.08%] max-w-none object-cover"
            />
          </div>

          {/* Menara Kujang Jatigede Blurred Left Glow */}
          <div className="absolute left-[-3px] top-[156px] h-[655px] w-[800px] blur-[24px]">
            <Image
              alt=""
              src="/assets/menara-kujang-jatigede.png"
              width={400}
              height={328}
              quality={60}
              sizes="400px"
              className="size-full max-w-none object-cover"
            />
          </div>

          {/* Lower Section Background Image */}
          <div className="absolute left-[1px] top-[811px] h-[960px] w-[1438px] opacity-50">
            <Image
              alt=""
              src="/assets/bg-section-2.png"
              width={1438}
              height={960}
              loading="lazy"
              quality={70}
              sizes="100vw"
              className="size-full max-w-none object-cover"
            />
          </div>

          {/* Lightweight CSS Gradients replacing heavy GPU blur filters */}
          <div
            className="absolute left-[-347px] top-[-488px] h-[1048px] w-[1208px]"
            style={{
              background:
                "radial-gradient(closest-side, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.65) 55%, transparent 100%)",
            }}
          />

          <div
            className="absolute inset-x-[-200px] top-[760px] bottom-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(239,246,255,0.55) 0%, rgba(239,246,255,0.92) 35%, rgba(239,246,255,0.96) 100%)",
            }}
          />
        </div>
      </div>

      {/* Glassmorphic Header (node 135:6638) */}
      <header className="relative z-20 w-full border-b border-[var(--garis-default)]/40 bg-white/10 backdrop-blur-[4px]">
        <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between px-6 lg:px-[32px]">
          <div className="flex h-full items-center gap-[40px]">
            <Link
              href="/"
              className="flex items-baseline gap-[8px] whitespace-nowrap"
            >
              <span className="text-[20px] font-bold leading-[28px] text-[var(--brand-500)]">
                Tada!
              </span>
              <span className="text-[14px] font-normal leading-[20px] text-[var(--teks-di-brand)]">
                Tanggap Sumedang
              </span>
            </Link>

            <nav
              className="flex h-full items-center gap-[8px]"
              aria-label="Menu Utama"
            >
              <Link
                href="/"
                aria-current="page"
                className="flex h-full items-center border-b-[3px] border-[var(--brand-500)] px-[12px] text-[16px] font-semibold leading-[24px] text-[var(--brand-500)]"
              >
                Beranda
              </Link>
              <Link
                href="/?page=petaLaporan"
                className="flex h-full items-center px-[12px] text-[16px] font-medium leading-[24px] text-[var(--teks-di-brand)] transition-colors hover:text-[var(--brand-500)]"
              >
                Peta &amp; Statistik
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-[8px]">
            <Link
              href="/login"
              className="flex h-[40px] items-center justify-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-[16px] text-[16px] font-semibold leading-[24px] text-[var(--teks-utama)] transition-colors hover:bg-[var(--bg-lembut)]"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="flex h-[40px] items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-[16px] text-[16px] font-semibold leading-[24px] text-[var(--teks-di-brand)] transition-opacity hover:opacity-90"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content (Isi - node 71:4029) */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col px-6 lg:px-[80px]">
        {/* Hero Section (node 71:4030) */}
        <section className="flex min-h-[440px] w-full flex-col items-center gap-[48px] py-[24px] pt-[88px] lg:flex-row">
          <div className="flex flex-1 flex-col items-start gap-[20px]">
            <h1 className="text-[32px] font-extrabold leading-[40px] text-[var(--teks-di-brand)]">
              Laporkan masalah di sekitarmu, pantau sampai selesai
            </h1>

            <p className="text-[16px] font-normal leading-[24px] text-[var(--teks-di-brand)]">
              Tada! membantu warga Kabupaten Sumedang melaporkan jalan rusak,
              lampu jalan mati, sampah, dan drainase tersumbat. Setiap laporan
              punya batas waktu penanganan yang bisa kamu pantau.
            </p>

            <div className="flex flex-wrap items-start gap-[12px]">
              <Link
                href="/login"
                className="flex h-[48px] items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-[24px] text-[16px] font-semibold leading-[24px] text-[var(--teks-di-brand)] transition-opacity hover:opacity-90"
              >
                Buat laporan
              </Link>
              <Link
                href="/?page=petaLaporan"
                className="flex h-[48px] items-center justify-center rounded-[10px] border border-[var(--garis-default)] bg-white/15 px-[24px] text-[16px] font-semibold leading-[24px] text-[var(--teks-di-brand)] backdrop-blur-[4px] transition-colors hover:bg-white/25"
              >
                Lihat peta laporan
              </Link>
            </div>
          </div>

          {/* Right Spacer to expose Masjid Agung Sumedang background (node 205:2471) */}
          <div
            className="hidden h-[320px] w-[560px] shrink-0 lg:block"
            aria-hidden="true"
          />
        </section>

        {/* Metrics Summary (Ringkasan - node 71:4038) */}
        <section
          aria-label="Ringkasan layanan"
          className="mt-[24px] grid w-full grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-4"
        >
          {METRICS.map((metric) => (
            <div
              key={metric.label}
              className="flex flex-col items-start gap-[4px] rounded-[16px] border border-[var(--garis-default)] bg-white/85 p-[24px] shadow-[0px_1px_2px_rgba(15,23,41,0.04),0px_1px_3px_rgba(15,23,41,0.06)] backdrop-blur-sm"
            >
              <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                {metric.label}
              </p>
              <p className="text-[24px] font-bold leading-[32px] text-[var(--teks-utama)]">
                {metric.value}
              </p>
            </div>
          ))}
        </section>

        {/* How It Works (Cara kerja - node 71:4043 & 71:4044) */}
        <section className="mt-[207px] flex w-full flex-col items-center gap-[40px]">
          <h2 className="text-center text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
            Cara kerja
          </h2>

          <div className="grid w-full grid-cols-1 gap-[16px] drop-shadow-[0px_8px_12px_rgba(15,23,41,0.12)] sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.title}
                className="flex flex-col items-start gap-[8px] rounded-[12px] border border-[var(--garis-default)] bg-white/85 p-[20px] shadow-[0px_1px_2px_0px_rgba(15,23,41,0.04),0px_1px_3px_0px_rgba(15,23,41,0.06)] backdrop-blur-sm"
              >
                <h3 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                  {step.title}
                </h3>
                <p className="text-[16px] font-normal leading-[24px] text-[var(--teks-sekunder)]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Latest Reports Map Preview (Laporan terbaru di Sumedang - node 71:4058 & 71:4060) */}
        <section
          id="peta-laporan"
          className="mb-[68px] mt-[118px] flex w-full flex-col items-center gap-[40px]"
        >
          <h2 className="text-center text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
            Laporan terbaru di Sumedang
          </h2>

          <MapPreview />
        </section>
      </main>

      {/* Footer (node 71:4061) */}
      <footer className="relative z-10 w-full bg-[var(--bg-lembut)]">
        <div className="mx-auto flex min-h-[68px] max-w-[1440px] flex-col items-start justify-between gap-2 px-6 py-[24px] text-[14px] font-normal leading-[20px] text-[var(--teks-samar)] sm:flex-row sm:items-center lg:px-[80px]">
          <p>Tada! Tanggap Sumedang · Proyek RPL Tim 4 · Data simulasi</p>
          <p>Tentang · Bantuan · Kebijakan privasi</p>
        </div>
      </footer>
    </div>
  );
}
