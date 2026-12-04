import Image from "next/image";
import PetaSebaran, { TitikLaporan } from "@/components/PetaSebaran";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getMasterData } from "@/lib/supabase";
import { getDataPublik } from "@/lib/dataPublik";
import HeaderWarga from "@/components/HeaderWarga";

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
  const [{ page }, cookieStore, { laporans, ratings }, { katMap, wilMap }] = await Promise.all([
    searchParams,
    cookies(),
    getDataPublik(),
    getMasterData(),
  ]);
  if (page === "petaLaporan") {
    redirect("/petaLaporan");
  }
  if (page === "detailLaporan") {
    redirect("/detailLaporan");
  }
  if (page === "laporanSaya") {
    redirect("/laporanSaya");
  }
  if (page === "buatLaporan") {
    redirect("/buatLaporan");
  }

  // Ambil sesi pengguna yang sedang login dari cookie tada_session
  const sessionCookie = cookieStore.get("tada_session");
  let isLoggedIn = false;
  let namaPengguna = "Warga";
  let peranPengguna = "Warga";
  if (sessionCookie?.value) {
    try {
      const sesi = JSON.parse(sessionCookie.value);
      if (sesi.id_pengguna || sesi.nama) {
        isLoggedIn = true;
        namaPengguna = sesi.nama || "Warga";
        peranPengguna =
          sesi.peran === "masyarakat" || sesi.peran === "warga"
            ? "Warga"
            : sesi.peran || "Warga";
      }
    } catch {
      // Abaikan jika gagal parse
    }
  }

  const totalLaporan = laporans.length;
  const selesaiLaporan = laporans.filter((r) => r.status === "selesai").length;

  const persenSelesai =
    totalLaporan > 0 ? `${Math.round((selesaiLaporan / totalLaporan) * 100)}%` : "100%";

  let rataRating = "0 / 5";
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

  // Sistem Stack (LIFO): Hanya ambil 5 laporan paling baru untuk peta di Beranda
  const titikList: TitikLaporan[] = laporans.slice(0, 5).map((r) => {
    const kode = `#TDA-${String(r.id_laporan).padStart(4, "0")}`;
    let statusLabel = "Menunggu Verifikasi";
    if (r.status === "diproses") statusLabel = "Diproses";
    else if (r.status === "ditangani") statusLabel = "Menunggu Konfirmasi";
    else if (r.status === "tereskalasi") statusLabel = "Tereskalasi";
    else if (r.status === "ditolak") statusLabel = "Ditolak";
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
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#f8fafc]">
      {/* BAGIAN ATAS: Hero Atmospheric Glow + 3D Megaphone + Pill Metric Cards */}
      <div className="relative w-full overflow-hidden">
        {/* Latar Belakang Glow Biru Figma (1.1 Beranda WF-10) */}
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse 75% 95% at 18% 22%, #0c4aff 0%, #1d4ed8 32%, rgba(59,130,246,0.45) 62%, rgba(239,246,255,0.92) 88%, #f8fafc 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute -right-[60px] -top-[60px] h-[560px] w-[680px]"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(239,246,255,0.6) 45%, transparent 72%)",
          }}
        />

        {/* Ilustrasi 3D Megaphone TADA! — Posisi & arah tepat sesuai Figma 519:6318 (corong ke kiri, tangan dari kanan, di belakang kartu metrik) */}
        <div
          className="pointer-events-none absolute -right-[110px] -top-[40px] z-[5] hidden w-[740px] lg:block xl:-right-[60px] xl:-top-[60px] xl:w-[820px]"
          aria-hidden="true"
        >
          <Image
            src="/images/megaphone-tada.png"
            alt=""
            width={820}
            height={680}
            priority
            className="h-auto w-full -scale-x-100 rotate-[14deg] object-contain drop-shadow-[0_28px_48px_rgba(12,74,255,0.22)]"
          />
        </div>

        {/* Glassmorphic Header */}
        <HeaderWarga
          menuAktif="beranda"
          transparan={true}
          isLoggedIn={isLoggedIn}
          nama={namaPengguna}
          peran={peranPengguna}
        />

        {/* Konten Hero & 4 Kartu Metrik */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col px-6 pb-[56px] pt-[72px] lg:px-[80px]">
          <section className="relative flex w-full flex-col items-start justify-between gap-[32px] lg:flex-row">
            <div className="flex max-w-[600px] flex-1 flex-col items-start gap-[20px]">
              <h1 className="text-[32px] font-extrabold leading-[40px] text-white sm:text-[38px] sm:leading-[46px]">
                Laporkan masalah di sekitarmu, pantau sampai selesai
              </h1>

              <p className="text-[16px] font-medium leading-[24px] text-white/95">
                Tada! membantu warga Kabupaten Sumedang melaporkan jalan rusak,
                lampu jalan mati, sampah, dan drainase tersumbat. Setiap laporan
                punya batas waktu penanganan yang bisa kamu pantau.
              </p>

              <div className="mt-1 flex flex-wrap items-center gap-[12px]">
                <Link
                  href="/buatLaporan"
                  className="flex h-[48px] items-center justify-center rounded-[10px] bg-white px-[24px] text-[16px] font-semibold leading-[24px] text-[#1d4ed8] shadow-sm transition-colors hover:bg-blue-50"
                >
                  Buat laporan
                </Link>
                <Link
                  href="/petaLaporan"
                  className="flex h-[48px] items-center justify-center rounded-[10px] border border-white/75 bg-white/10 px-[24px] text-[16px] font-semibold leading-[24px] text-white backdrop-blur-[4px] transition-colors hover:bg-white/20"
                >
                  Lihat peta laporan
                </Link>
              </div>
            </div>

            {/* Spacer kanan di desktop agar teks tidak menabrak megafon */}
            <div className="hidden h-[250px] w-[480px] shrink-0 lg:block" aria-hidden="true" />

            {/* Megafon versi mobile */}
            <div className="relative flex w-full max-w-[380px] self-center lg:hidden">
              <Image
                src="/images/megaphone-tada.png"
                alt="Ilustrasi Megafon Tada!"
                width={380}
                height={320}
                className="h-auto w-full object-contain drop-shadow-[0_20px_32px_rgba(12,74,255,0.2)]"
              />
            </div>
          </section>

          {/* Ringkasan Metrik Layanan (4 Pill Cards) */}
          <section
            aria-label="Ringkasan layanan dari database"
            className="relative z-10 mt-[48px] grid w-full grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4"
          >
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="flex flex-col items-start gap-[4px] rounded-[48px] border border-white/80 bg-white/90 px-[32px] py-[22px] shadow-[0_10px_32px_rgba(12,74,255,0.08)]"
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
        </div>
      </div>

      {/* BAGIAN BAWAH: Cara Kerja & Peta Laporan Terbaru */}
      <main className="relative flex-1 overflow-hidden">
        {/* Glow Lembut Seksi Bawah */}
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse 90% 55% at 50% 95%, rgba(37,99,235,0.55) 0%, rgba(147,197,253,0.25) 45%, #f8fafc 85%)",
          }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col px-6 pb-[72px] pt-[56px] lg:px-[80px]">
          {/* Cara Kerja (4 Pill Cards) */}
          <section className="flex w-full flex-col items-center gap-[32px]">
            <h2 className="text-center text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
              Cara kerja
            </h2>

            <div className="grid w-full grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((step) => (
                <div
                  key={step.title}
                  className="flex flex-col items-start gap-[8px] rounded-[40px] border border-white/85 bg-white/92 px-[28px] py-[24px] shadow-[0_8px_28px_rgba(15,23,42,0.06)]"
                >
                  <h3 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                    {step.title}
                  </h3>
                  <p className="text-[15px] font-normal leading-[22px] text-[var(--teks-sekunder)]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Peta 5 Laporan Terbaru di Sumedang */}
          <section
            id="peta-laporan"
            className="mt-[72px] flex w-full flex-col items-center gap-[32px]"
          >
            <h2 className="text-center text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
              Laporan terbaru di Sumedang
            </h2>

            <div className="w-full overflow-hidden rounded-[20px] border border-white/80 bg-white/90 shadow-[0_12px_36px_rgba(15,23,42,0.08)]">
              <PetaSebaran
                titikList={titikList}
                maxTitik={5}
                className="h-[400px] w-full"
                zoom={13}
              />
            </div>
          </section>
        </div>
      </main>

      {/* Footer — Transparan lembut di atas glow bawah Figma */}
      <footer className="relative z-10 w-full border-t border-white/30 bg-white/40 backdrop-blur-sm">
        <div className="mx-auto flex min-h-[68px] w-full max-w-[1440px] flex-col items-start justify-between gap-2 px-6 py-[24px] text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)] sm:flex-row sm:items-center lg:px-[80px]">
          <p>Tada! Tanggap Sumedang · Proyek RPL Tim 4</p>
          <p>Tentang · Bantuan · Kebijakan privasi</p>
        </div>
      </footer>
    </div>
  );
}
