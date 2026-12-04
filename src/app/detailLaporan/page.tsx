import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import Header from "@/components/Header";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import Tombol from "@/components/Tombol";
import PetaSebaran, { TitikLaporan } from "@/components/PetaSebaran";
import { supabase, getMasterData } from "@/lib/supabase";
import KonfirmasiLaporanClient, { RiwayatItem } from "./KonfirmasiLaporanClient";

export const metadata: Metadata = {
  title: "Detail Laporan · Tada! Tanggap Sumedang",
  description:
    "Detail penanganan dan konfirmasi hasil laporan pengaduan masyarakat dari database publik.",
};

export const dynamic = "force-dynamic";

export type DetailLaporanProps = {
  searchParams?: Promise<{ id?: string; page?: string }>;
};

export default async function DetailLaporanPage({ searchParams }: DetailLaporanProps) {
  const params = searchParams ? await searchParams : {};
  const rawId = params.id || "";
  const numericId = parseInt(rawId.replace(/\D/g, ""), 10);

  // Baca sesi pengguna dari cookie
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("tada_session");
  let namaPengguna = "Warga";
  let peranPengguna = "Warga";
  let idSesiPengguna: number | null = null;

  if (sessionCookie?.value) {
    try {
      const dataSesi = JSON.parse(sessionCookie.value);
      if (dataSesi.nama) namaPengguna = dataSesi.nama;
      if (dataSesi.id_pengguna) idSesiPengguna = Number(dataSesi.id_pengguna);
      if (dataSesi.peran) {
        peranPengguna =
          dataSesi.peran === "masyarakat" ? "Warga" : dataSesi.peran;
      }
    } catch {
      // Abaikan jika tidak valid
    }
  }

  // Cari laporan dari database Supabase (hanya kolom yang diperlukan)
  let query = supabase
    .from("laporan")
    .select(
      "id_laporan, id_pelapor, id_kategori, id_wilayah, judul, deskripsi, alamat_deskriptif, latitude, longitude, status, tanggal_lapor, tenggat_sla, is_anonim, selesai_otomatis"
    );
  if (!isNaN(numericId) && numericId > 0) {
    query = query.eq("id_laporan", numericId);
  } else {
    query = query.order("id_laporan", { ascending: false }).limit(1);
  }

  const { data: laporanData, error: errLaporan } = await query.maybeSingle();

  if (errLaporan || !laporanData) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-brand-lembut)]">
        <Header menuAktif="peta" />
        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
          <h1 className="text-2xl font-bold text-[var(--teks-utama)]">
            Laporan Tidak Ditemukan
          </h1>
          <p className="text-[var(--teks-sekunder)]">
            Laporan dengan ID tersebut tidak ada dalam basis data sistem.
          </p>
          <Link
            href="/petaLaporan"
            className="mt-4 rounded-lg bg-[var(--brand-500)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-600"
          >
            Kembali ke Peta Laporan
          </Link>
        </main>
      </div>
    );
  }

  // Tarik data relasi secara paralel (Kategori & Wilayah dari cache master)
  const [
    { katMap, wilMap },
    { data: pelaporData },
    { data: riwayatData },
    { data: lampiranData },
    { data: penilaianData },
  ] = await Promise.all([
    getMasterData(),
    laporanData.is_anonim
      ? Promise.resolve({ data: null })
      : laporanData.id_pelapor === idSesiPengguna
      ? Promise.resolve({ data: { id_pengguna: idSesiPengguna, nama: namaPengguna } })
      : supabase
          .from("pengguna")
          .select("id_pengguna, nama")
          .eq("id_pengguna", laporanData.id_pelapor)
          .maybeSingle(),
    (() => {
      let q = supabase
        .from("riwayat_status")
        .select("status_baru, waktu_perubahan, catatan, is_publik")
        .eq("id_laporan", laporanData.id_laporan)
        .order("waktu_perubahan", { ascending: false });
      if (!["petugas", "pimpinan", "administrator"].includes(peranPengguna.toLowerCase())) {
        q = q.eq("is_publik", true);
      }
      return q;
    })(),
    supabase
      .from("lampiran_laporan")
      .select("jenis_lampiran, path_berkas")
      .eq("id_laporan", laporanData.id_laporan),
    supabase
      .from("penilaian_kepuasan")
      .select("rating, ulasan")
      .eq("id_laporan", laporanData.id_laporan)
      .maybeSingle(),
  ]);

  const kodeLaporan = `#TDA-${String(laporanData.id_laporan).padStart(4, "0")}`;
  const kategoriNama = katMap[laporanData.id_kategori] || "Infrastruktur";
  const wilayahNama = wilMap[laporanData.id_wilayah] || "Sumedang";
  const pelaporNama = laporanData.is_anonim
    ? "Disembunyikan"
    : pelaporData?.nama || "Warga Sumedang";

  const tanggalLapor = new Date(laporanData.tanggal_lapor).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const tenggatTeks = laporanData.tenggat_sla
    ? new Date(laporanData.tenggat_sla).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";

  // Label Status
  let statusLabel = "Menunggu Verifikasi";
  if (laporanData.status === "diproses") statusLabel = "Diproses";
  else if (laporanData.status === "ditangani") statusLabel = "Menunggu Konfirmasi";
  else if (laporanData.status === "tereskalasi") statusLabel = "Tereskalasi";
  else if (laporanData.status === "ditolak") statusLabel = "Ditolak";
  else if (laporanData.status === "selesai") statusLabel = "Selesai";

  // Hitung SLA
  let slaKondisi = "Aman";
  let slaTeks = "Sisa 2 hari";

  if (laporanData.status === "selesai" || laporanData.status === "ditolak") {
    slaKondisi = "Selesai";
    slaTeks = laporanData.status === "ditolak" ? "Ditolak" : "Selesai";
  } else if (laporanData.tenggat_sla) {
    const sisaMs = new Date(laporanData.tenggat_sla).getTime() - Date.now();
    const sisaJam = Math.round(sisaMs / (1000 * 60 * 60));
    if (sisaJam < 0) {
      slaKondisi = "Terlambat";
      slaTeks = `Terlambat ${Math.abs(sisaJam)} jam`;
    } else if (sisaJam <= 24) {
      slaKondisi = "Mendekati";
      slaTeks = `Sisa ${Math.max(1, sisaJam)} jam`;
    } else {
      const sisaHari = Math.max(1, Math.round(sisaJam / 24));
      slaKondisi = "Aman";
      slaTeks = `Sisa ${sisaHari} hari`;
    }
  }

  // Riwayat Penanganan dari Database
  const riwayat: RiwayatItem[] = (riwayatData || []).map((rw, idx) => {
    let rwStatus = "Menunggu Verifikasi";
    if (rw.status_baru === "diproses") rwStatus = "Diproses";
    else if (rw.status_baru === "ditangani") rwStatus = "Menunggu Konfirmasi";
    else if (rw.status_baru === "tereskalasi") rwStatus = "Tereskalasi";
    else if (rw.status_baru === "ditolak") rwStatus = "Ditolak";
    else if (rw.status_baru === "selesai") rwStatus = "Selesai";

    const waktuStr = new Date(rw.waktu_perubahan).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    return {
      status: rwStatus,
      waktu: waktuStr,
      catatan: rw.catatan || undefined,
      aktif: idx === 0,
    };
  });

  // Jika riwayat kosong, tampilkan riwayat saat laporan dibuat
  if (riwayat.length === 0) {
    riwayat.push({
      status: "Menunggu Verifikasi",
      waktu: tanggalLapor,
      catatan: "Laporan dibuat oleh pelapor.",
      aktif: true,
    });
  }

  // Foto Lampiran
  const fotoBukti = lampiranData?.[0]?.path_berkas || null;

  // Jika pengguna login sebagai warga atau laporan berstatus "ditangani" / "selesai", tampilkan antarmuka interaktif konfirmasi & penilaian
  if (
    idSesiPengguna !== null ||
    laporanData.status === "ditangani" ||
    laporanData.status === "selesai"
  ) {
    return (
      <KonfirmasiLaporanClient
        namaPengguna={namaPengguna}
        peranPengguna={peranPengguna}
        idLaporan={String(laporanData.id_laporan)}
        kodeLaporan={kodeLaporan}
        judulLaporan={laporanData.judul}
        deskripsiLaporan={laporanData.deskripsi}
        kategori={kategoriNama}
        lokasi={`${laporanData.alamat_deskriptif || wilayahNama}`}
        tanggalLapor={tanggalLapor}
        tenggatTeks={tenggatTeks}
        pelaporNama={pelaporNama}
        slaTeks={slaTeks}
        lat={Number(laporanData.latitude) || -6.9328}
        lng={Number(laporanData.longitude) || 107.7745}
        fotoBukti={fotoBukti}
        initialStatus={statusLabel}
        initialRating={penilaianData?.rating || null}
        initialUlasan={penilaianData?.ulasan || null}
        selesaiOtomatis={Boolean(laporanData.selesai_otomatis)}
        initialRiwayatList={riwayat}
      />
    );
  }

  // Halaman Detail Laporan Standar
  const isDiproses = statusLabel === "Diproses";
  const isSlaMendekati = slaKondisi === "Mendekati";

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      {/* Header Utama Tada! */}
      <Header menuAktif="peta" />

      {/* Konten Detail Laporan Publik */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-[24px] px-6 pb-[48px] pt-[32px] lg:px-[80px]">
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

        {/* Judul Laporan & Status Badges */}
        <section className="flex w-full flex-col items-start gap-[12px]">
          <h1 className="text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
            {laporanData.judul}
          </h1>

          <div className="flex flex-wrap items-center gap-[8px]">
            <span
              className={`inline-flex items-center rounded-full px-[12px] py-[4px] text-[14px] font-semibold leading-[20px] ${
                isDiproses
                  ? "bg-blue-100 text-blue-800"
                  : statusLabel === "Selesai"
                  ? "bg-emerald-100 text-emerald-800"
                  : statusLabel === "Tereskalasi"
                  ? "bg-orange-100 text-orange-900"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {statusLabel}
            </span>

            <span
              className={`inline-flex items-center gap-[4px] rounded-[6px] px-[8px] py-[4px] text-[14px] font-semibold leading-[20px] ${
                slaKondisi === "Terlambat"
                  ? "bg-red-50 text-red-800 border border-red-200"
                  : isSlaMendekati
                  ? "bg-amber-50 text-amber-900 border border-amber-200"
                  : "bg-emerald-50 text-emerald-900 border border-emerald-200"
              }`}
            >
              {slaTeks}
            </span>
          </div>

          <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
            {kodeLaporan} · {kategoriNama} · {wilayahNama} · Dilaporkan{" "}
            {tanggalLapor} · Pelapor: {pelaporNama}
          </p>
        </section>

        {/* Layout 2 Kolom */}
        <div className="flex w-full flex-col items-start gap-[24px] lg:flex-row">
          {/* Kolom Kiri */}
          <div className="flex flex-1 flex-col gap-[24px] w-full">
            {/* Foto */}
            <section className="flex w-full flex-col gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Foto lampiran
              </h2>
              {fotoBukti ? (
                <div className="relative h-[280px] w-full overflow-hidden rounded-[10px] border border-slate-200 bg-slate-100">
                  <img
                    alt="Lampiran laporan"
                    src={fotoBukti}
                    className="size-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-[160px] w-full flex-col items-center justify-center gap-[6px] rounded-[10px] bg-[var(--bg-lembut)] overflow-hidden">
                  <img
                    alt=""
                    aria-hidden="true"
                    src="/assets/ikon-gambar.svg"
                    className="size-[32px] shrink-0 opacity-60"
                  />
                  <span className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                    Tidak ada lampiran foto untuk laporan ini
                  </span>
                </div>
              )}
            </section>

            {/* Deskripsi */}
            <section className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Deskripsi
              </h2>
              <p className="text-[16px] font-normal leading-[24px] text-[var(--teks-sekunder)] whitespace-pre-line">
                {laporanData.deskripsi}
              </p>
            </section>

            {/* Lokasi Kejadian (Peta Interaktif Real OpenStreetMap) */}
            <section className="flex w-full flex-col gap-[16px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                  Lokasi kejadian
                </h2>
                <span className="text-xs text-[var(--teks-sekunder)]">
                  Koordinat: {Number(laporanData.latitude).toFixed(5)}, {Number(laporanData.longitude).toFixed(5)}
                </span>
              </div>
              <PetaSebaran
                titikList={[
                  {
                    id: String(laporanData.id_laporan),
                    kode: kodeLaporan,
                    judul: laporanData.judul,
                    kategori: kategoriNama,
                    status: statusLabel,
                    lat: Number(laporanData.latitude) || -6.9328,
                    lng: Number(laporanData.longitude) || 107.7745,
                    desa: wilayahNama,
                    alamat: laporanData.alamat_deskriptif || undefined,
                  },
                ]}
                selectedId={String(laporanData.id_laporan)}
                center={[Number(laporanData.latitude) || -6.9328, Number(laporanData.longitude) || 107.7745]}
                zoom={16}
                className="h-[280px] w-full"
              />
            </section>

            {/* Riwayat Penanganan */}
            <section className="flex w-full flex-col gap-[8px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Riwayat penanganan
              </h2>

              <div className="mt-2 flex flex-col w-full">
                {riwayat.map((item, index) => {
                  const isLast = index === riwayat.length - 1;
                  return (
                    <div
                      key={`${item.status}-${index}`}
                      className="flex gap-[12px] items-start w-full"
                    >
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

          {/* Kolom Kanan */}
          <aside className="flex w-full flex-col gap-[16px] lg:w-[400px] shrink-0">
            <div className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Tampilan publik
              </h2>
              <p className="text-[14px] font-normal leading-[20px] text-[var(--teks-sekunder)]">
                Identitas pelapor anonim dan rincian sensitif disembunyikan sesuai kebijakan privasi Tada!.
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
                  href="/buatLaporan"
                  varian="utama"
                  className="w-full justify-center"
                >
                  Buat laporan baru
                </Tombol>
              </div>
            </div>

            <div className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Info laporan
              </h2>

              <div className="flex items-center justify-between text-[14px] leading-[20px] py-1 border-b border-[var(--garis-default)]">
                <span className="text-[var(--teks-sekunder)]">Kategori</span>
                <span className="font-semibold text-[var(--teks-utama)]">
                  {kategoriNama}
                </span>
              </div>

              <div className="flex items-center justify-between text-[14px] leading-[20px] py-1 border-b border-[var(--garis-default)]">
                <span className="text-[var(--teks-sekunder)]">Kecamatan</span>
                <span className="font-semibold text-[var(--teks-utama)]">
                  {wilayahNama}
                </span>
              </div>

              <div className="flex items-center justify-between text-[14px] leading-[20px] py-1 border-b border-[var(--garis-default)]">
                <span className="text-[var(--teks-sekunder)]">Tenggat SLA</span>
                <span className="font-semibold text-[var(--teks-utama)]">
                  {tenggatTeks}
                </span>
              </div>

              <div className="flex items-center justify-between text-[14px] leading-[20px] py-1">
                <span className="text-[var(--teks-sekunder)]">Pelapor</span>
                <span className="font-semibold text-[var(--teks-utama)]">
                  {pelaporNama}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
