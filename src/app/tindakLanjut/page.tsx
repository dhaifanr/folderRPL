import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import HeaderPetugas from "@/components/petugas/HeaderPetugas";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import { formatTanggal, hitungSla, kodeLaporan, type StatusLaporan } from "@/lib/laporan";
import { bacaSesiPetugas } from "@/lib/petugas";
import { getMasterData, supabase } from "@/lib/supabase";
import TindakLanjutClient, {
  type PeriodeSlaBaris,
  type RiwayatBaris,
} from "./TindakLanjutClient";

export const metadata: Metadata = {
  title: "Detail Laporan & Tindak Lanjut · Tada! Tanggap Sumedang",
  description: "Catat progres dan kirim bukti hasil penanganan laporan oleh petugas.",
};

export const dynamic = "force-dynamic";

export default async function TindakLanjutPage({
  searchParams,
}: {
  searchParams?: Promise<{ id?: string }>;
}) {
  const sesi = await bacaSesiPetugas();
  if (!sesi) redirect("/login");

  const params = searchParams ? await searchParams : {};
  const idLaporan = Number((params.id || "").replace(/\D/g, ""));

  let query = supabase
    .from("laporan")
    .select(
      "id_laporan, judul, deskripsi, alamat_deskriptif, status, tanggal_lapor, tenggat_sla, is_anonim, id_pelapor, id_pimpinan, id_kategori, id_wilayah, id_petugas"
    )
    .is("deleted_at", null);

  if (idLaporan > 0) {
    query = query.eq("id_laporan", idLaporan);
  } else {
    query = query
      .eq("id_petugas", sesi.id_pengguna)
      .order("tenggat_sla", { ascending: true })
      .limit(1);
  }

  const [{ data: laporan }, { katList, wilMap }] = await Promise.all([
    query.maybeSingle(),
    getMasterData(),
  ]);

  if (!laporan) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-brand-lembut)]">
        <HeaderPetugas menuAktif="tugas" nama={sesi.nama} />
        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
          <h1 className="text-2xl font-bold text-[var(--teks-utama)]">
            Laporan Tidak Ditemukan
          </h1>
          <p className="text-[var(--teks-sekunder)]">
            Laporan tugas dengan ID tersebut tidak tersedia.
          </p>
          <Link
            href="/laporanTugas"
            className="mt-2 rounded-[10px] bg-[var(--brand-500)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-600)]"
          >
            Kembali ke Laporan Tugas
          </Link>
        </main>
      </div>
    );
  }

  const [{ data: lampiranList }, { data: periodeList }, { data: riwayatList }] =
    await Promise.all([
      supabase
        .from("lampiran_laporan")
        .select("id_lampiran, jenis_lampiran, nama_berkas, path_berkas")
        .eq("id_laporan", laporan.id_laporan)
        .order("id_lampiran", { ascending: true }),
      supabase
        .from("periode_sla")
        .select(
          "urutan_periode, jenis_periode, waktu_mulai, durasi_sla_jam, tenggat, waktu_akhir, waktu_eskalasi"
        )
        .eq("id_laporan", laporan.id_laporan)
        .order("urutan_periode", { ascending: true }),
      supabase
        .from("riwayat_status")
        .select("status_baru, waktu_perubahan, catatan, id_pelaku")
        .eq("id_laporan", laporan.id_laporan)
        .order("waktu_perubahan", { ascending: false }),
    ]);

  const idPenggunaUnik = [
    ...new Set(
      [
        laporan.id_pelapor,
        laporan.id_pimpinan,
        ...(riwayatList || []).map((r) => r.id_pelaku),
      ].filter(Boolean) as number[]
    ),
  ];

  const { data: penggunaRows } = idPenggunaUnik.length
    ? await supabase
        .from("pengguna")
        .select("id_pengguna, nama")
        .in("id_pengguna", idPenggunaUnik)
    : { data: [] as { id_pengguna: number; nama: string }[] };

  const penggunaMap = new Map(
    (penggunaRows || []).map((p) => [p.id_pengguna, p.nama])
  );

  const katRow = katList.find((k) => k.id_kategori === laporan.id_kategori);
  const katInduk = katRow?.id_kategori_induk
    ? katList.find((k) => k.id_kategori === katRow.id_kategori_induk)?.nama_kategori
    : null;
  const kategoriLabel = katInduk
    ? `${katInduk} › ${katRow?.nama_kategori || ""}`
    : katRow?.nama_kategori || "Lainnya";

  const kecamatan = wilMap[laporan.id_wilayah] || "Sumedang";
  const lokasiGabung = laporan.alamat_deskriptif
    ? `${laporan.alamat_deskriptif}, ${kecamatan}`
    : kecamatan;
  const kode = kodeLaporan(laporan.id_laporan);

  const labelJenisPeriode: Record<string, string> = {
    awal: "Awal",
    tindak_lanjut: "Tindak lanjut",
    perbaikan: "Perbaikan",
  };

  const periodeSla: PeriodeSlaBaris[] =
    periodeList && periodeList.length > 0
      ? periodeList.map((p) => {
          const refAkhir = p.waktu_akhir
            ? new Date(p.waktu_akhir).getTime()
            : Date.now();
          const terlambatJam =
            p.waktu_eskalasi || new Date(p.tenggat).getTime() < refAkhir
              ? Math.max(
                  0,
                  Math.round((refAkhir - new Date(p.tenggat).getTime()) / 3_600_000)
                )
              : 0;
          return {
            periode: `${p.urutan_periode} · ${
              labelJenisPeriode[p.jenis_periode] || p.jenis_periode
            } (${Math.round(Number(p.durasi_sla_jam))} jam)`,
            mulai: formatTanggal(p.waktu_mulai, false),
            tenggat: formatTanggal(p.tenggat, false),
            berakhir: p.waktu_akhir ? formatTanggal(p.waktu_akhir, false) : "—",
            terlambat: terlambatJam > 0 ? `Ya, ${terlambatJam} jam` : "Tidak",
          };
        })
      : [
          {
            periode: `1 · Awal (${katRow?.batas_waktu_sla_jam || 24} jam)`,
            mulai: formatTanggal(laporan.tanggal_lapor, false),
            tenggat: formatTanggal(laporan.tenggat_sla, false),
            berakhir: "—",
            terlambat:
              laporan.tenggat_sla && new Date(laporan.tenggat_sla).getTime() < Date.now()
                ? `Ya, ${Math.max(
                    1,
                    Math.round(
                      (Date.now() - new Date(laporan.tenggat_sla).getTime()) / 3_600_000
                    )
                  )} jam`
                : "Tidak",
          },
        ];

  const LABEL_RIWAYAT: Record<string, string> = {
    menunggu_verifikasi: "Menunggu Verifikasi",
    diproses: "Diproses",
    ditangani: "Menunggu Konfirmasi",
    tereskalasi: "Tereskalasi",
    ditolak: "Ditolak",
    selesai: "Selesai",
  };

  const riwayat: RiwayatBaris[] = (riwayatList || []).map((r, idx) => ({
    status: LABEL_RIWAYAT[r.status_baru] || r.status_baru,
    waktu: `${formatTanggal(r.waktu_perubahan)} · ${
      r.id_pelaku ? penggunaMap.get(r.id_pelaku) || "Petugas" : "Sistem"
    }`,
    catatan: r.catatan || undefined,
    aktif: idx === 0,
  }));

  const namaPelapor = laporan.is_anonim
    ? "Disembunyikan dari publik (Anonim)"
    : `Disembunyikan dari publik · ${
        penggunaMap.get(laporan.id_pelapor) || "Warga"
      }`;
  const namaPimpinan = laporan.id_pimpinan
    ? penggunaMap.get(laporan.id_pimpinan) || "Pimpinan Unit"
    : "Pimpinan Unit";

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderPetugas menuAktif="tugas" nama={sesi.nama} />
      <div className="relative z-10 flex flex-1 flex-col">
        <TindakLanjutClient
        idLaporan={laporan.id_laporan}
        kode={kode}
        judul={laporan.judul}
        deskripsi={laporan.deskripsi}
        status={laporan.status as StatusLaporan}
        sla={hitungSla(laporan.tenggat_sla, laporan.status)}
        metaTeks={`${kode} · ${kategoriLabel} · ${lokasiGabung} · Dilaporkan ${formatTanggal(
          laporan.tanggal_lapor
        )}`}
        fotoList={(lampiranList || []).map((f) => ({
          id: f.id_lampiran,
          url: f.path_berkas,
          label: f.nama_berkas || "Foto laporan",
        }))}
        periodeSla={periodeSla}
        initialRiwayat={riwayat}
        pelaporInfo={namaPelapor}
        tenggatInfo={formatTanggal(laporan.tenggat_sla)}
        pimpinanInfo={namaPimpinan}
        namaPetugas={sesi.nama}
        />
      </div>
    </div>
  );
}
