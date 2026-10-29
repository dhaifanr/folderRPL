import Image from "next/image";
import PetaSebaran, { TitikLaporan } from "@/components/PetaSebaran";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import PetaLaporanPage from "./petaLaporan/page";
import DetailLaporanPage from "./detailLaporan/page";
import LaporanSayaPage from "./laporanSaya/page";
import BuatLaporanPage from "./buatLaporan/page";

export const dynamic = "force-dynamic";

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

  // Tarik data murni dari database Supabase
  const [{ data: laporanList }, { data: ratingList }, { data: katList }, { data: wilList }] =
    await Promise.all([
      supabase
        .from("laporan")
        .select("*")
        .order("id_laporan", { ascending: false }),
      supabase.from("penilaian_kepuasan").select("rating"),
      supabase.from("kategori_laporan").select("id_kategori, nama_kategori"),
      supabase.from("wilayah").select("id_wilayah, nama_wilayah"),
    ]);

  const laporans = laporanList || [];
  const ratings = ratingList || [];
  const totalLaporan = laporans.length;
  const selesaiLaporan = laporans.filter((r) => r.status === "selesai").length;

  const persenSelesai =
    totalLaporan > 0 ? `${Math.round((selesaiLaporan / totalLaporan) * 100)}%` : "100%";

  let rataRating = "4,5 / 5";
  if (ratings.length > 0) {
    const sum = ratings.reduce((acc, curr) => acc + (curr.rating || 0), 0);
    rataRating = `${(sum / ratings.length).toFixed(1).replace(".", ",")} / 5`;
  }

  const metrics = [
    { label: "Laporan masuk", value: String(totalLaporan) },
    { label: "Selesai ditangani", value: String(selesaiLaporan) },
    { label: "Tingkat penyelesaian", value: persenSelesai },
    { label: "Kepuasan warga", value: rataRating },
  ];

  // Buat titik-titik peta dari laporan real
  const katMap: Record<number, string> = {};
  katList?.forEach((k) => {
    katMap[k.id_kategori] = k.nama_kategori;
  });
  const wilMap: Record<number, string> = {};
  wilList?.forEach((w) => {
    wilMap[w.id_wilayah] = w.nama_wilayah;
  });

  // Sistem Stack (LIFO): Hanya ambil 5 laporan paling baru untuk peta di Beranda
  const titikList: TitikLaporan[] = laporans.slice(0, 5).map((r) => {
    const kode = `#TDA-${String(r.id_laporan).padStart(4, "0")}`;
    let statusLabel = "Menunggu Verifikasi";
    if (r.status === "diproses") statusLabel = "Diproses";
    else if (r.status === "ditangani") statusLabel = "Menunggu Konfirmasi";
    else if (r.status === "tereskalasi") statusLabel = "Tereskalasi";
    else if (r.status === "selesai") statusLabel = "Selesai";

    return {
      id: String(r.id_laporan),
      kode,
      judul: r.judul,
      kategori: katMap[r.id_kategori] || "Laporan",
      kecamatan: wilMap[r.id_wilayah] || "Sumedang",
      status: statusLabel,
      lat: Number(r.latitude) || -6.9328,
      lng: Number(r.longitude) || 107.7745,
      alamat: r.alamat_deskriptif || undefined,
    };
  });

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[var(--bg-halaman)]">
      {/* Background Art & Atmospheric Layers */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="relative mx-auto h-full max-w-[1440px]">
          {/* Masjid Agung Sumedang */}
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
              quality={65}
              sizes="1438px"
              className="size-full max-w-none object-cover"
            />
          </div>

          {/* Lightweight CSS Gradients overlay behind hero & header */}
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

      {/* Glassmorphic Transparent Header (node 135:6638) */}
      <header className="relative z-20 w-full border-b border-white/15 bg-white/10 backdrop-blur-[4px]">
        <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between px-6 lg:px-[80px]">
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
              className="flex h-[40px] items-center justify-center rounded-[10px] border border-white/30 bg-white/15 px-[16px] text-[16px] font-semibold leading-[24px] text-white backdrop-blur-[4px] transition-colors hover:bg-white/25"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="flex h-[40px] items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-[16px] text-[16px] font-semibold leading-[24px] text-white transition-opacity hover:opacity-90 shadow-sm"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col px-6 lg:px-[80px]">
        {/* Hero Section */}
        <section className="flex min-h-[440px] w-full flex-col items-center gap-[48px] py-[24px] pt-[88px] lg:flex-row">
          <div className="flex flex-1 flex-col items-start gap-[20px]">
            <h1 className="text-[32px] font-extrabold leading-[40px] text-[var(--teks-di-brand)]">
              Laporkan masalah di sekitarmu, pantau sampai selesai
            </h1>

            <p className="text-[16px] font-normal leading-[24px] text-[var(--teks-di-brand)]">
              Tada! membantu warga Kabupaten Sumedang melaporkan jalan rusak,
              lampu jalan mati, sampah, dan drainase tersumbat. Setiap laporan
              punya batas waktu penanganan yang bisa kamu pantau langsung dari sistem.
            </p>

            <div className="flex flex-wrap items-start gap-[12px]">
              <Link
                href="/buatLaporan"
                className="flex h-[48px] items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-[24px] text-[16px] font-semibold leading-[24px] text-white transition-opacity hover:opacity-90"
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

          {/* Right Spacer to expose Masjid Agung Sumedang background */}
          <div
            className="hidden h-[320px] w-[560px] shrink-0 lg:block"
            aria-hidden="true"
          />
        </section>

        {/* Metrics Summary Dari Database */}
        <section
          aria-label="Ringkasan layanan dari database"
          className="mt-[24px] grid w-full grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-4"
        >
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="flex flex-col items-start gap-[4px] rounded-[16px] border border-[var(--garis-default)] bg-white/85 p-[24px] shadow-sm backdrop-blur-sm"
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

        {/* How It Works */}
        <section className="mt-[120px] flex w-full flex-col items-center gap-[40px]">
          <h2 className="text-center text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
            Cara kerja
          </h2>

          <div className="grid w-full grid-cols-1 gap-[16px] drop-shadow-sm sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.title}
                className="flex flex-col items-start gap-[8px] rounded-[12px] border border-[var(--garis-default)] bg-white/85 p-[20px] shadow-sm backdrop-blur-sm"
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

        {/* Latest Reports Map Preview Real Data */}
        <section
          id="peta-laporan"
          className="mb-[68px] mt-[100px] flex w-full flex-col items-center gap-[40px]"
        >
          <h2 className="text-center text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
            Laporan terbaru di Sumedang
          </h2>

          <div className="w-full">
            <PetaSebaran
              titikList={titikList}
              maxTitik={5}
              autoSync={true}
              className="h-[420px] w-full"
              zoom={13}
            />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full bg-[var(--bg-lembut)]">
        <div className="mx-auto flex min-h-[68px] max-w-[1440px] flex-col items-start justify-between gap-2 px-6 py-[24px] text-[14px] font-normal leading-[20px] text-[var(--teks-samar)] sm:flex-row sm:items-center lg:px-[80px]">
          <p>Tada! Tanggap Sumedang · Proyek RPL Tim 4</p>
          <p>Tentang · Bantuan · Kebijakan privasi</p>
        </div>
      </footer>
    </div>
  );
}
