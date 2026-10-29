import Image from "next/image";
import PetaSebaran from "@/components/PetaSebaran";
import Link from "next/link";
import PetaLaporanPage from "./petaLaporan/page";
import DetailLaporanPage from "./detailLaporan/page";
import LaporanSayaPage from "./laporanSaya/page";
import BuatLaporanPage from "./buatLaporan/page";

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
    <div className="w-full">
      <PetaSebaran className="h-[380px] w-full" zoom={14} />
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
  if (page === "buatLaporan") {
    return <BuatLaporanPage />;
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
                href="/petaLaporan"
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
                href="/petaLaporan"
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
