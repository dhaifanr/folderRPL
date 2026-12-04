import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import HeaderPimpinan from "@/components/pimpinan/HeaderPimpinan";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import { getMasterData, supabase } from "@/lib/supabase";
import { formatTanggal, hitungSla, kodeLaporan, type StatusLaporan } from "@/lib/laporan";
import { ambilUnitPimpinan, bacaSesiPimpinan } from "@/lib/pimpinan";
import TugaskanUlangClient, {
  type OpsiPetugas,
  type PeriodeSlaBaris,
  type RiwayatBaris,
} from "./TugaskanUlangClient";

export const metadata: Metadata = {
  title: "Detail Laporan & Tugaskan Ulang · Tada! Tanggap Sumedang",
  description: "Penugasan ulang laporan tereskalasi kepada petugas dan penetapan tenggat SLA baru.",
};

export const dynamic = "force-dynamic";

export default async function TugaskanUlangPage({
  searchParams,
}: {
  searchParams?: Promise<{ id?: string }>;
}) {
  const sesi = await bacaSesiPimpinan();
  if (!sesi) redirect("/login");

  const params = searchParams ? await searchParams : {};
  const idLaporan = Number((params.id || "").replace(/\D/g, ""));

  let query = supabase
    .from("laporan")
    .select(
      "id_laporan, judul, deskripsi, status, tanggal_lapor, tenggat_sla, id_kategori, id_wilayah, id_petugas, id_pimpinan"
    )
    .is("deleted_at", null);

  if (idLaporan > 0) {
    query = query.eq("id_laporan", idLaporan);
  } else {
    query = query.eq("status", "tereskalasi").order("tenggat_sla", { ascending: true }).limit(1);
  }

  const [{ data: laporan }, unit, { katList, wilMap }] = await Promise.all([
    query.maybeSingle(),
    ambilUnitPimpinan(sesi.id_pengguna, sesi.id_unit_layanan),
    getMasterData(),
  ]);

  if (!laporan) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-brand-lembut)]">
        <HeaderPimpinan menuAktif="tereskalasi" nama={sesi.nama} />
        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
          <h1 className="text-2xl font-bold text-[var(--teks-utama)]">
            Laporan Tidak Ditemukan
          </h1>
          <p className="text-[var(--teks-sekunder)]">
            Tidak ada laporan tereskalasi yang sesuai dengan ID tersebut.
          </p>
          <Link
            href="/laporanTereskalasi"
            className="mt-2 rounded-[10px] bg-[var(--brand-500)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-600)]"
          >
            Kembali ke Laporan Tereskalasi
          </Link>
        </main>
      </div>
    );
  }

  const [
    { data: lampiranList },
    { data: periodeList },
    { data: riwayatList },
    { data: petugasList },
    { data: unitList },
  ] = await Promise.all([
    supabase
      .from("lampiran_laporan")
      .select("id_lampiran, jenis_lampiran, nama_berkas, path_berkas")
      .eq("id_laporan", laporan.id_laporan)
      .order("id_lampiran", { ascending: true }),
    supabase
      .from("periode_sla")
      .select("urutan_periode, jenis_periode, waktu_mulai, durasi_sla_jam, tenggat, waktu_akhir, waktu_eskalasi")
      .eq("id_laporan", laporan.id_laporan)
      .order("urutan_periode", { ascending: true }),
    supabase
      .from("riwayat_status")
      .select("status_baru, waktu_perubahan, catatan, id_pelaku")
      .eq("id_laporan", laporan.id_laporan)
      .order("waktu_perubahan", { ascending: false }),
    supabase
      .from("pengguna")
      .select("id_pengguna, nama, id_unit_layanan")
      .eq("peran", "petugas")
      .eq("status_akun", "aktif")
      .order("nama", { ascending: true }),
    supabase.from("unit_layanan").select("id_unit_layanan, nama_unit"),
  ]);

  const unitMap = new Map((unitList || []).map((u) => [u.id_unit_layanan, u.nama_unit]));

  // Ambil nama pelaku riwayat & petugas sebelumnya
  const idPelakuUnik = [
    ...new Set(
      [
        laporan.id_petugas,
        ...(riwayatList || []).map((r) => r.id_pelaku),
      ].filter(Boolean) as number[]
    ),
  ];

  const { data: pelakuRows } = idPelakuUnik.length
    ? await supabase
        .from("pengguna")
        .select("id_pengguna, nama, peran")
        .in("id_pengguna", idPelakuUnik)
    : { data: [] as { id_pengguna: number; nama: string; peran: string }[] };

  const pelakuMap = new Map((pelakuRows || []).map((p) => [p.id_pengguna, p]));

  // Kategori & induk
  const katRow = katList.find((k) => k.id_kategori === laporan.id_kategori);
  const katInduk = katRow?.id_kategori_induk
    ? katList.find((k) => k.id_kategori === katRow.id_kategori_induk)?.nama_kategori
    : null;
  const kategoriLabel = katInduk
    ? `${katInduk} › ${katRow?.nama_kategori || ""}`
    : katRow?.nama_kategori || "Lainnya";

  const kecamatan = wilMap[laporan.id_wilayah] || "Sumedang";
  const kode = kodeLaporan(laporan.id_laporan);

  const labelJenisPeriode: Record<string, string> = {
    awal: "Awal",
    tindak_lanjut: "Tindak lanjut",
    perbaikan: "Perbaikan",
  };

  const periodeSla: PeriodeSlaBaris[] =
    periodeList && periodeList.length > 0
      ? periodeList.map((p) => {
          const terlambatJam = p.waktu_eskalasi
            ? Math.max(
                1,
                Math.round(
                  ((p.waktu_akhir ? new Date(p.waktu_akhir).getTime() : Date.now()) -
                    new Date(p.tenggat).getTime()) /
                    3_600_000
                )
              )
            : new Date(p.tenggat).getTime() < (p.waktu_akhir ? new Date(p.waktu_akhir).getTime() : Date.now())
            ? Math.max(
                1,
                Math.round(
                  ((p.waktu_akhir ? new Date(p.waktu_akhir).getTime() : Date.now()) -
                    new Date(p.tenggat).getTime()) /
                    3_600_000
                )
              )
            : 0;
          return {
            periode: `${p.urutan_periode} · ${labelJenisPeriode[p.jenis_periode] || p.jenis_periode} (${Math.round(Number(p.durasi_sla_jam))} jam)`,
            mulai: formatTanggal(p.waktu_mulai, false),
            tenggat: formatTanggal(p.tenggat, false),
            berakhir: p.waktu_akhir ? formatTanggal(p.waktu_akhir, false) : "—",
            terlambat: terlambatJam > 0 ? `Ya, ${terlambatJam} jam` : "Tidak",
          };
        })
      : [
          {
            periode: `1 · Awal (${katRow?.batas_waktu_sla_jam || 48} jam)`,
            mulai: formatTanggal(laporan.tanggal_lapor, false),
            tenggat: formatTanggal(laporan.tenggat_sla, false),
            berakhir: "—",
            terlambat: laporan.tenggat_sla && new Date(laporan.tenggat_sla).getTime() < Date.now()
              ? `Ya, ${Math.max(1, Math.round((Date.now() - new Date(laporan.tenggat_sla).getTime()) / 3_600_000))} jam`
              : "Tidak",
          },
        ];

  const LABEL_STATUS_RIWAYAT: Record<string, string> = {
    menunggu_verifikasi: "Menunggu Verifikasi",
    diproses: "Diproses",
    ditangani: "Menunggu Konfirmasi",
    tereskalasi: "Tereskalasi",
    ditolak: "Ditolak",
    selesai: "Selesai",
  };

  const riwayat: RiwayatBaris[] = (riwayatList || []).map((r, idx) => {
    const pelaku = r.id_pelaku ? pelakuMap.get(r.id_pelaku) : null;
    const namaPelaku = pelaku ? pelaku.nama : "Sistem";
    return {
      status: LABEL_STATUS_RIWAYAT[r.status_baru] || r.status_baru,
      waktu: `${formatTanggal(r.waktu_perubahan)} · ${namaPelaku}`,
      catatan: r.catatan || undefined,
      aktif: idx === 0,
    };
  });

  const petugasSebelumnyaObj = laporan.id_petugas
    ? pelakuMap.get(laporan.id_petugas)
    : null;
  const namaUnitLaporan =
    unit?.nama_unit ||
    (petugasSebelumnyaObj && "id_unit_layanan" in petugasSebelumnyaObj
      ? undefined
      : undefined) ||
    "Kabupaten Sumedang";

  const opsiPetugas: OpsiPetugas[] = (petugasList || []).map((p) => ({
    id: p.id_pengguna,
    nama: p.nama,
    unit: p.id_unit_layanan ? unitMap.get(p.id_unit_layanan) || "Unit Layanan" : "Umum",
  }));

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderPimpinan menuAktif="tereskalasi" nama={sesi.nama} />
      <div className="relative z-10 flex flex-1 flex-col">
        <TugaskanUlangClient
        idLaporan={laporan.id_laporan}
        kode={kode}
        judul={laporan.judul}
        deskripsi={laporan.deskripsi}
        status={laporan.status as StatusLaporan}
        sla={hitungSla(laporan.tenggat_sla, laporan.status)}
        metaTeks={`${kode} · ${kategoriLabel} · ${kecamatan} · Dilaporkan ${formatTanggal(
          laporan.tanggal_lapor
        )}`}
        fotoList={(lampiranList || []).map((f) => ({
          id: f.id_lampiran,
          url: f.path_berkas,
          label: f.nama_berkas || "Foto laporan",
        }))}
        periodeSla={periodeSla}
        riwayat={riwayat}
        opsiPetugas={opsiPetugas}
        petugasSebelumnya={
          petugasSebelumnyaObj ? petugasSebelumnyaObj.nama : "Belum ditugaskan"
        }
        tenggatLama={formatTanggal(laporan.tenggat_sla)}
        namaUnit={namaUnitLaporan}
        />
      </div>
    </div>
  );
}
