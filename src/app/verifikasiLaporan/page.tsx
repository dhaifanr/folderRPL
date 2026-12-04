import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import BadgeStatus from "@/components/petugas/BadgeStatus";
import HeaderPetugas from "@/components/petugas/HeaderPetugas";
import AtmosphericGlow from "@/components/AtmosphericGlow";
import LabelSla from "@/components/petugas/LabelSla";
import { getMasterData, supabase } from "@/lib/supabase";
import {
  formatTanggal,
  hitungSla,
  kodeLaporan,
  LABEL_STATUS,
  type StatusLaporan,
} from "@/lib/laporan";
import { ambilWilayahKoordinator, bacaSesiPetugas } from "@/lib/petugas";
import PanelVerifikasi from "./PanelVerifikasi";

export const metadata: Metadata = {
  title: "Verifikasi Laporan · Tada! Tanggap Sumedang",
};

export const dynamic = "force-dynamic";

const LABEL_RENTAN: Record<string, string> = {
  lansia: "Lansia",
  anak: "Anak",
  ibu_hamil: "Ibu hamil",
};

const LABEL_PERIODE: Record<string, string> = {
  awal: "Awal",
  tindak_lanjut: "Tindak lanjut",
  perbaikan: "Perbaikan",
};

/** "Rina Wulandari" → "Rina W." */
function singkatNama(nama: string) {
  const [depan, ...sisa] = nama.trim().split(/\s+/);
  return sisa.length ? `${depan} ${sisa[sisa.length - 1][0]}.` : depan;
}

/** "081234564410" → "0812 xxxx 4410" */
function samarkanTelepon(no: string | null) {
  if (!no) return null;
  return no.length >= 8 ? `${no.slice(0, 4)} xxxx ${no.slice(-4)}` : no;
}

const KARTU =
  "flex w-full flex-col rounded-sudut-lg border border-garis-default bg-bg-permukaan p-6 shadow-kartu";

type Props = { searchParams: Promise<{ id?: string }> };

export default async function VerifikasiLaporanPage({ searchParams }: Props) {
  const sesi = await bacaSesiPetugas();
  if (!sesi) redirect("/login");

  const { id } = await searchParams;
  const idLaporan = Number.parseInt(id ?? "", 10);

  const [wilayahList, { data: laporan }, { katList, wilMap }] = await Promise.all([
    ambilWilayahKoordinator(sesi.id_pengguna),
    Number.isNaN(idLaporan)
      ? Promise.resolve({ data: null })
      : supabase
          .from("laporan")
          .select(
            "id_laporan, id_pelapor, id_kategori, id_wilayah, judul, deskripsi, alamat_deskriptif, status, tanggal_lapor, tenggat_sla, is_anonim, waktu_verifikasi, alasan_moderasi"
          )
          .eq("id_laporan", idLaporan)
          .is("deleted_at", null)
          .maybeSingle(),
    getMasterData(),
  ]);

  const berwenang = laporan && wilayahList.some((w) => w.id_wilayah === laporan.id_wilayah);

  if (!laporan || !berwenang) {
    return (
      <div className="flex flex-1 flex-col bg-bg-brand-lembut">
        <HeaderPetugas menuAktif="antrean" nama={sesi.nama} />
        <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
          <h1 className="text-2xl leading-8 font-bold text-teks-utama">Laporan tidak ditemukan</h1>
          <p className="text-base leading-6 text-teks-sekunder">
            Laporan ini tidak ada atau berada di luar wilayah yang Anda koordinasi.
          </p>
          <Link href="/antreanVerifikasi" className="font-semibold text-teks-brand hover:underline">
            Kembali ke antrean verifikasi
          </Link>
        </main>
      </div>
    );
  }

  const [
    { data: pelapor },
    { data: lampiran },
    { data: periodeList },
    { data: riwayatList },
    { data: unitList },
    { data: petugasList },
  ] = await Promise.all([
    supabase
      .from("pengguna")
      .select("nama, nomor_telepon, kategori_rentan")
      .eq("id_pengguna", laporan.id_pelapor)
      .maybeSingle(),
    supabase
      .from("lampiran_laporan")
      .select("id_lampiran, nama_berkas, path_berkas")
      .eq("id_laporan", laporan.id_laporan)
      .eq("jenis_lampiran", "bukti_awal")
      .order("waktu_unggah"),
    supabase
      .from("periode_sla")
      .select("id_periode_sla, urutan_periode, jenis_periode, waktu_mulai, durasi_sla_jam, tenggat, waktu_akhir, waktu_eskalasi")
      .eq("id_laporan", laporan.id_laporan)
      .order("urutan_periode"),
    supabase
      .from("riwayat_status")
      .select("id_riwayat, status_baru, catatan, waktu_perubahan, id_pelaku")
      .eq("id_laporan", laporan.id_laporan)
      .order("waktu_perubahan", { ascending: false }),
    supabase
      .from("unit_layanan")
      .select("id_unit_layanan, nama_unit, id_wilayah, id_pimpinan")
      .order("nama_unit"),
    supabase
      .from("pengguna")
      .select("id_pengguna, nama, id_unit_layanan")
      .eq("peran", "petugas")
      .eq("status_akun", "aktif")
      .not("id_unit_layanan", "is", null)
      .order("nama"),
  ]);

  const kategori = katList.find((k) => k.id_kategori === laporan.id_kategori);
  const induk = kategori?.id_kategori_induk
    ? katList.find((k) => k.id_kategori === kategori.id_kategori_induk)
    : null;

  // Nama pelaku riwayat dan pimpinan unit wilayah
  const unitWilayah = (unitList || []).find(
    (u) => u.id_wilayah === laporan.id_wilayah && u.id_pimpinan
  );
  const idPengguna = [
    ...new Set(
      [...(riwayatList || []).map((r) => r.id_pelaku), unitWilayah?.id_pimpinan].filter(Boolean)
    ),
  ];
  const { data: penggunaList } = idPengguna.length
    ? await supabase.from("pengguna").select("id_pengguna, nama").in("id_pengguna", idPengguna)
    : { data: [] as { id_pengguna: number; nama: string }[] };
  const namaPengguna = new Map((penggunaList || []).map((p) => [p.id_pengguna, p.nama]));
  const wilayah = { nama_wilayah: wilMap[laporan.id_wilayah] || "" };

  const kode = kodeLaporan(laporan.id_laporan);
  const status = laporan.status as StatusLaporan;
  const sla = hitungSla(laporan.tenggat_sla, laporan.status);
  const namaKategori = [induk?.nama_kategori, kategori?.nama_kategori].filter(Boolean).join(" › ");
  const lokasi = [laporan.alamat_deskriptif, wilayah?.nama_wilayah].filter(Boolean).join(", ");

  const riwayat = (riwayatList || []).map((r) => ({
    id: r.id_riwayat,
    status: LABEL_STATUS[r.status_baru as StatusLaporan] ?? r.status_baru,
    waktu: formatTanggal(r.waktu_perubahan),
    pelaku: r.id_pelaku ? namaPengguna.get(r.id_pelaku) || "Pengguna" : "Sistem",
    catatan: r.catatan,
  }));
  if (riwayat.length === 0) {
    riwayat.push({
      id: 0,
      status: LABEL_STATUS.menunggu_verifikasi,
      waktu: formatTanggal(laporan.tanggal_lapor),
      pelaku: "Sistem",
      catatan: "Laporan dibuat.",
    });
  }

  const fotoList = (lampiran || []).slice(0, 2);
  const pelaporTeks = pelapor
    ? [singkatNama(pelapor.nama), samarkanTelepon(pelapor.nomor_telepon)].filter(Boolean).join(" · ")
    : "—";

  return (
    <div className="relative flex min-h-screen flex-1 flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      <HeaderPetugas menuAktif="antrean" nama={sesi.nama} />

      <main className="relative z-10 flex w-full flex-col gap-6 px-4 pt-8 pb-12 sm:px-20">
        <nav aria-label="Jejak navigasi" className="text-sm leading-5 text-teks-brand">
          <Link href="/antreanVerifikasi" className="hover:underline">
            Antrean verifikasi
          </Link>
          <span aria-hidden="true">{"  /  "}</span>
          <span aria-current="page">{kode}</span>
        </nav>

        <section className="flex flex-col items-start gap-3">
          <h1 className="text-[32px] leading-10 font-extrabold text-teks-utama">{laporan.judul}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <BadgeStatus status={status} />
            <LabelSla kondisi={sla.kondisi} teks={sla.teks} />
          </div>
          <p className="text-sm leading-5 text-teks-sekunder">
            {[kode, namaKategori, lokasi, `Dilaporkan ${formatTanggal(laporan.tanggal_lapor)}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </section>

        <div className="flex w-full flex-col items-start gap-6 lg:flex-row">
          <div className="flex w-full min-w-0 flex-1 flex-col gap-6">
            <section className={`${KARTU} gap-4`}>
              <h2 className="text-lg leading-[26px] font-semibold text-teks-utama">Foto</h2>
              <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                {[0, 1].map((i) =>
                  fotoList[i] ? (
                    <img
                      key={fotoList[i].id_lampiran}
                      src={fotoList[i].path_berkas}
                      alt={`Foto laporan ${i + 1}`}
                      className="h-40 w-full rounded-sudut-md bg-bg-lembut object-cover"
                    />
                  ) : (
                    <div
                      key={`kosong-${i}`}
                      className="flex h-40 w-full flex-col items-center justify-center gap-1.5 rounded-sudut-md bg-bg-lembut"
                    >
                      <img alt="" src="/assets/petugas/ikon-gambar.svg" width={32} height={32} />
                      <span className="text-sm leading-5 text-teks-sekunder">
                        {fotoList.length === 0 && i === 0 ? "Tidak ada foto" : `Foto laporan ${i + 1}`}
                      </span>
                    </div>
                  )
                )}
              </div>
            </section>

            <section className={`${KARTU} gap-3`}>
              <h2 className="text-lg leading-[26px] font-semibold text-teks-utama">Deskripsi</h2>
              <p className="text-base leading-6 whitespace-pre-line text-teks-sekunder">
                {laporan.deskripsi}
              </p>
            </section>

            <section className={`${KARTU} gap-3`}>
              <h2 className="text-lg leading-[26px] font-semibold text-teks-utama">Periode SLA</h2>
              <div className="w-full overflow-x-auto rounded-sudut-lg border border-garis-default">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="bg-bg-lembut text-sm leading-5 font-semibold text-teks-sekunder">
                      <th scope="col" className="h-12 border-b border-garis-default px-4">Periode</th>
                      <th scope="col" className="h-12 w-[150px] border-b border-garis-default px-4">Mulai</th>
                      <th scope="col" className="h-12 w-[150px] border-b border-garis-default px-4">Tenggat</th>
                      <th scope="col" className="h-12 w-[150px] border-b border-garis-default px-4">Berakhir</th>
                      <th scope="col" className="h-12 w-[110px] border-b border-garis-default px-4">Terlambat</th>
                    </tr>
                  </thead>
                  <tbody className="bg-bg-permukaan text-base leading-6 text-teks-utama">
                    {(periodeList || []).map((p) => {
                      const batas = p.waktu_akhir ? new Date(p.waktu_akhir) : new Date();
                      const terlambat = batas > new Date(p.tenggat);
                      return (
                        <tr key={p.id_periode_sla} className="h-12 border-b border-garis-default last:border-b-0">
                          <td className="px-4">
                            {p.urutan_periode} · {LABEL_PERIODE[p.jenis_periode] ?? p.jenis_periode} (
                            {Number(p.durasi_sla_jam)} jam)
                          </td>
                          <td className="px-4 whitespace-nowrap">{formatTanggal(p.waktu_mulai, false)}</td>
                          <td className="px-4 whitespace-nowrap">{formatTanggal(p.tenggat, false)}</td>
                          <td className="px-4 whitespace-nowrap">{formatTanggal(p.waktu_akhir, false)}</td>
                          <td className="px-4">{terlambat ? "Ya" : "Tidak"}</td>
                        </tr>
                      );
                    })}
                    {(periodeList || []).length === 0 && (
                      <tr className="h-12">
                        <td className="px-4">1 · Awal</td>
                        <td className="px-4 whitespace-nowrap">{formatTanggal(laporan.tanggal_lapor, false)}</td>
                        <td className="px-4 whitespace-nowrap">{formatTanggal(laporan.tenggat_sla, false)}</td>
                        <td className="px-4">—</td>
                        <td className="px-4">{sla.kondisi === "terlambat" ? "Ya" : "Tidak"}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className={`${KARTU} gap-2`}>
              <h2 className="text-lg leading-[26px] font-semibold text-teks-utama">Riwayat penanganan</h2>
              <ol className="flex w-full flex-col">
                {riwayat.map((r, i) => {
                  const aktif = i === 0;
                  const terakhir = i === riwayat.length - 1;
                  return (
                    <li key={r.id} className="flex w-full gap-3">
                      <div className="flex flex-col items-center gap-1 pt-1.5">
                        <img
                          alt=""
                          src={aktif ? "/assets/petugas/titik-riwayat-aktif.svg" : "/assets/timeline-dot-gray.svg"}
                          width={14}
                          height={14}
                          className="shrink-0"
                        />
                        {!terakhir && <div className="w-0.5 flex-1 bg-garis-default" />}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5 pb-5">
                        <p
                          className={`text-base leading-6 font-semibold ${
                            aktif ? "text-teks-brand" : "text-teks-utama"
                          }`}
                        >
                          {r.status}
                        </p>
                        <p className="text-sm leading-5 text-teks-sekunder">
                          {r.waktu} · {r.pelaku}
                        </p>
                        {r.catatan && <p className="text-base leading-6 text-teks-utama">{r.catatan}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          </div>

          <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[400px]">
            {status === "menunggu_verifikasi" ? (
              <PanelVerifikasi
                idLaporan={laporan.id_laporan}
                unitList={(unitList || []).map((u) => ({ id: u.id_unit_layanan, nama: u.nama_unit }))}
                petugasList={(petugasList || []).map((p) => ({
                  id: p.id_pengguna,
                  nama: p.nama,
                  idUnit: p.id_unit_layanan,
                }))}
              />
            ) : (
              <section className={`${KARTU} gap-3`}>
                <h2 className="text-lg leading-[26px] font-semibold text-teks-utama">
                  Verifikasi dan disposisi
                </h2>
                <p className="text-sm leading-5 text-teks-sekunder">
                  Laporan ini sudah diverifikasi
                  {laporan.waktu_verifikasi ? ` pada ${formatTanggal(laporan.waktu_verifikasi)}` : ""}.
                  Status sekarang: {LABEL_STATUS[status] ?? status}.
                </p>
                {laporan.alasan_moderasi && (
                  <p className="text-sm leading-5 text-teks-utama">
                    Alasan penolakan: {laporan.alasan_moderasi}
                  </p>
                )}
              </section>
            )}

            <section className={`${KARTU} gap-3`}>
              <h2 className="text-lg leading-[26px] font-semibold text-teks-utama">Info laporan</h2>
              <BarisInfo label="Pelapor" nilai={pelaporTeks} />
              <BarisInfo
                label="Kategori rentan"
                nilai={pelapor?.kategori_rentan ? LABEL_RENTAN[pelapor.kategori_rentan] : "Tidak ada"}
              />
              <BarisInfo label="Tenggat" nilai={formatTanggal(laporan.tenggat_sla)} />
              <BarisInfo
                label="Pimpinan unit wilayah"
                nilai={
                  unitWilayah?.id_pimpinan ? namaPengguna.get(unitWilayah.id_pimpinan) || "—" : "—"
                }
              />
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}

function BarisInfo({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="flex w-full items-start justify-between gap-4 text-sm leading-5">
      <span className="text-teks-sekunder">{label}</span>
      <span className="text-right font-semibold text-teks-utama">{nilai}</span>
    </div>
  );
}
