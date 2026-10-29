import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Tombol from "@/components/Tombol";

export const metadata: Metadata = {
  title: "Detail Laporan Publik · Tada! Tanggap Sumedang",
  description:
    "Detail penanganan dan status tindak lanjut laporan pengaduan publik.",
};

type RiwayatItem = {
  status: string;
  waktu: string;
  catatan?: string;
  aktif?: boolean;
};

export type DetailLaporanProps = {
  kodeLaporan?: string;
  judul?: string;
  kategori?: string;
  subkategori?: string;
  desa?: string;
  kecamatan?: string;
  tanggalLapor?: string;
  status?: "Diproses" | "Menunggu Verifikasi" | "Selesai";
  slaKondisi?: "Aman" | "Mendekati" | "Terlambat";
  slaTeks?: string;
  tenggat?: string;
  pelapor?: string;
  deskripsi?: string;
  fotoUrl?: string;
  riwayat?: RiwayatItem[];
};

export default function DetailLaporanPage({
  kodeLaporan = "#TDA-0018",
  judul = "Lampu jalan mati di Jl. Raya Jatinangor",
  kategori = "Penerangan jalan",
  subkategori = "Lampu jalan mati",
  desa = "Desa Cikeruh",
  kecamatan = "Jatinangor",
  tanggalLapor = "13 Okt 2026, 07.30",
  status = "Diproses",
  slaKondisi = "Mendekati",
  slaTeks = "Sisa 5 jam",
  tenggat = "14 Okt 2026, 07.30",
  pelapor = "Disembunyikan",
  deskripsi = "Tiga lampu jalan mati sejak minggu lalu di depan minimarket. Jalan gelap saat malam.",
  fotoUrl,
  riwayat = [
    {
      status: "Diproses",
      waktu: "13 Okt 2026, 10.05",
      catatan: "Laporan diverifikasi.",
      aktif: true,
    },
    {
      status: "Menunggu Verifikasi",
      waktu: "13 Okt 2026, 07.30",
      catatan: "Laporan dibuat.",
      aktif: false,
    },
  ],
}: DetailLaporanProps) {
  const isDiproses = status === "Diproses";
  const isSlaMendekati = slaKondisi === "Mendekati";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-brand-lembut)]">
      {/* Header Utama Tada! */}
      <Header menuAktif="peta" />

      {/* Konten Detail Laporan (Figma node 71:4120) */}
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-[24px] px-6 pb-[48px] pt-[32px] lg:px-[80px]">
        {/* Breadcrumb navigasi */}
        <nav
          aria-label="Navigasi rekam jejak"
          className="flex items-center gap-[8px] text-[14px] leading-[20px]"
        >
          <Link
            href="/petaLaporan"
            className="font-medium text-[var(--brand-500)] transition-colors hover:underline"
          >
            Peta &amp; Statistik
          </Link>
          <span className="text-[var(--teks-sekunder)]">/</span>
          <span className="font-semibold text-[var(--brand-500)]">
            {kodeLaporan}
          </span>
        </nav>

        {/* Judul Laporan & Status Badges (node 71:4124) */}
        <section className="flex w-full flex-col items-start gap-[12px]">
          <h1 className="text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
            {judul}
          </h1>

          {/* Badges Status & SLA (node 71:4126) */}
          <div className="flex flex-wrap items-center gap-[8px]">
            <span
              className={`inline-flex items-center rounded-full px-[12px] py-[4px] text-[14px] font-semibold leading-[20px] ${
                isDiproses
                  ? "bg-[var(--status-diproses-bg)] text-[var(--status-diproses-teks)]"
                  : "bg-[var(--status-menunggu-bg)] text-[var(--status-menunggu-teks)]"
              }`}
            >
              {status}
            </span>

            <span
              className={`inline-flex items-center gap-[4px] rounded-[6px] px-[8px] py-[4px] text-[14px] font-semibold leading-[20px] ${
                isSlaMendekati
                  ? "bg-[var(--sla-mendekati-bg)] text-[var(--sla-mendekati-teks)]"
                  : "bg-[var(--sla-aman-bg)] text-[var(--sla-aman-teks)]"
              }`}
            >
              <img
                alt=""
                aria-hidden="true"
                src={
                  isSlaMendekati
                    ? "/assets/icon-clock-yellow.svg"
                    : "/assets/icon-clock-green.svg"
                }
                className="size-[16px] shrink-0"
              />
              {slaTeks}
            </span>
          </div>

          {/* Metadata baris kecil (node 71:4129) */}
          <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
            {kodeLaporan} · {kategori} › {subkategori} · {desa}, {kecamatan} · Dilaporkan{" "}
            {tanggalLapor} · Pelapor: {pelapor.toLowerCase()}
          </p>
        </section>

        {/* Layout 2 Kolom (node 71:4130) */}
        <div className="flex w-full flex-col items-start gap-[24px] lg:flex-row">
          {/* Kolom Kiri: Foto, Deskripsi, Riwayat Penanganan (node 71:4131) */}
          <div className="flex flex-1 flex-col gap-[24px] w-full">
            {/* Kartu Foto (node 71:4132) */}
            <section className="flex w-full flex-col gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-[0px_1px_2px_0px_rgba(15,23,41,0.04),0px_1px_3px_0px_rgba(15,23,41,0.06)]">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Foto
              </h2>
              <div className="flex h-[160px] w-full flex-col items-center justify-center gap-[6px] rounded-[10px] bg-[var(--bg-lembut)] overflow-hidden">
                {fotoUrl ? (
                  <img
                    src={fotoUrl}
                    alt={judul}
                    className="h-full w-full object-cover rounded-[10px]"
                  />
                ) : (
                  <>
                    <img
                      alt=""
                      aria-hidden="true"
                      src="/assets/icon-image.svg"
                      className="size-[32px] shrink-0"
                    />
                    <span className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                      Foto laporan
                    </span>
                  </>
                )}
              </div>
            </section>

            {/* Kartu Deskripsi (node 71:4136) */}
            <section className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-[0px_1px_2px_0px_rgba(15,23,41,0.04),0px_1px_3px_0px_rgba(15,23,41,0.06)]">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Deskripsi
              </h2>
              <p className="text-[16px] font-normal leading-[24px] text-[var(--teks-sekunder)]">
                {deskripsi}
              </p>
            </section>

            {/* Kartu Riwayat Penanganan (node 71:4139) */}
            <section className="flex w-full flex-col gap-[8px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-[0px_1px_2px_0px_rgba(15,23,41,0.04),0px_1px_3px_0px_rgba(15,23,41,0.06)]">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Riwayat penanganan (tersaring)
              </h2>

              <div className="mt-2 flex flex-col w-full">
                {riwayat.map((item, index) => {
                  const isLast = index === riwayat.length - 1;
                  return (
                    <div
                      key={`${item.status}-${index}`}
                      className="flex gap-[12px] items-start w-full"
                    >
                      {/* Rel & Titik Timeline (node 18:286) */}
                      <div className="flex flex-col items-center pt-[6px] shrink-0">
                        <img
                          alt=""
                          src={
                            item.aktif
                              ? "/assets/timeline-dot-blue.svg"
                              : "/assets/timeline-dot-gray.svg"
                          }
                          className="size-[14px] shrink-0"
                        />
                        {!isLast && (
                          <div className="w-[2px] min-h-[48px] flex-1 bg-[var(--garis-tegas)] my-[4px]" />
                        )}
                      </div>

                      {/* Detail Riwayat (node 18:289) */}
                      <div className={`flex flex-1 flex-col gap-[2px] ${!isLast ? "pb-[20px]" : "pb-0"}`}>
                        <p
                          className={`text-[16px] font-semibold leading-[24px] ${
                            item.aktif
                              ? "text-[var(--brand-500)]"
                              : "text-[var(--teks-utama)]"
                          }`}
                        >
                          {item.status}
                        </p>
                        <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                          {item.waktu}
                        </p>
                        {item.catatan && (
                          <p className="text-[16px] font-normal leading-[24px] text-[var(--teks-utama)] mt-1">
                            {item.catatan}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Kolom Kanan: Panel Publik & Info Laporan (node 71:4143) */}
          <aside className="flex w-full flex-col gap-[16px] lg:w-[400px] shrink-0">
            {/* Panel Publik (node 71:4144) */}
            <div className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-[0px_1px_2px_0px_rgba(15,23,41,0.04),0px_1px_3px_0px_rgba(15,23,41,0.06)]">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Tampilan publik
              </h2>
              <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                Identitas pelapor anonim, kategori rentan individu, dan catatan internal petugas tidak ditampilkan.
              </p>

              <div className="mt-2 flex flex-col gap-[12px] w-full">
                <Tombol
                  href="/petaLaporan"
                  varian="sekunder"
                  className="w-full justify-center"
                >
                  Kembali ke peta
                </Tombol>
                <Tombol
                  href="/login"
                  varian="utama"
                  className="w-full justify-center"
                >
                  Masuk untuk membuat laporan
                </Tombol>
              </div>
            </div>

            {/* Info Laporan (node 71:4149) */}
            <div className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-[0px_1px_2px_0px_rgba(15,23,41,0.04),0px_1px_3px_0px_rgba(15,23,41,0.06)]">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Info laporan
              </h2>

              <div className="flex items-center justify-between text-[14px] leading-[20px] py-1 border-b border-[var(--garis-default)]">
                <span className="text-[var(--teks-sekunder)]">Kategori</span>
                <span className="font-semibold text-[var(--teks-utama)]">
                  {kategori}
                </span>
              </div>

              <div className="flex items-center justify-between text-[14px] leading-[20px] py-1 border-b border-[var(--garis-default)]">
                <span className="text-[var(--teks-sekunder)]">Kecamatan</span>
                <span className="font-semibold text-[var(--teks-utama)]">
                  {kecamatan}
                </span>
              </div>

              <div className="flex items-center justify-between text-[14px] leading-[20px] py-1 border-b border-[var(--garis-default)]">
                <span className="text-[var(--teks-sekunder)]">Tenggat</span>
                <span className="font-semibold text-[var(--teks-utama)]">
                  {tenggat}
                </span>
              </div>

              <div className="flex items-center justify-between text-[14px] leading-[20px] py-1">
                <span className="text-[var(--teks-sekunder)]">Pelapor</span>
                <span className="font-semibold text-[var(--teks-utama)]">
                  {pelapor}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

