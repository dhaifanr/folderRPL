"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import ModalPopUp from "@/components/ModalPopUp";
import BadgeStatus from "@/components/petugas/BadgeStatus";
import LabelSla from "@/components/petugas/LabelSla";
import type { KondisiSla, StatusLaporan } from "@/lib/laporan";

export type PeriodeSlaBaris = {
  periode: string;
  mulai: string;
  tenggat: string;
  berakhir: string;
  terlambat: string;
};

export type RiwayatBaris = {
  status: string;
  waktu: string;
  catatan?: string;
  aktif?: boolean;
};

type Props = {
  idLaporan: number;
  kode: string;
  judul: string;
  deskripsi: string;
  status: StatusLaporan;
  sla: { kondisi: KondisiSla; teks: string };
  metaTeks: string;
  fotoList: { id: number; url: string; label: string }[];
  periodeSla: PeriodeSlaBaris[];
  initialRiwayat: RiwayatBaris[];
  pelaporInfo: string;
  tenggatInfo: string;
  pimpinanInfo: string;
  namaPetugas: string;
};

export default function TindakLanjutClient({
  idLaporan,
  kode,
  judul,
  deskripsi,
  status,
  sla,
  metaTeks,
  fotoList,
  periodeSla,
  initialRiwayat,
  pelaporInfo,
  tenggatInfo,
  pimpinanInfo,
  namaPetugas,
}: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [statusSekarang, setStatusSekarang] = useState<StatusLaporan>(status);
  const [riwayat, setRiwayat] = useState<RiwayatBaris[]>(initialRiwayat);

  // State Progres
  const [catatanProgres, setCatatanProgres] = useState("");
  const [isPublikProgres, setIsPublikProgres] = useState(true);
  const [simpanProgresMemproses, setSimpanProgresMemproses] = useState(false);
  const [progresInfo, setProgresInfo] = useState<string | null>(null);

  // State Selesai Dikerjakan (Kirim Bukti Hasil)
  const [fotoBukti, setFotoBukti] = useState<string | null>(null);
  const [catatanHasil, setCatatanHasil] = useState("");
  const [kirimMemproses, setKirimMemproses] = useState(false);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [popUpSukses, setPopUpSukses] = useState(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPesanError(null);

    if (file.size > 5 * 1024 * 1024) {
      setPesanError("Ukuran foto maksimal 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new window.Image();
      img.onload = () => {
        try {
          const MAX_DIM = 1200;
          let { width, height } = img;
          if (width > MAX_DIM || height > MAX_DIM) {
            if (width > height) {
              height = Math.round((height * MAX_DIM) / width);
              width = MAX_DIM;
            } else {
              width = Math.round((width * MAX_DIM) / height);
              height = MAX_DIM;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            setFotoBukti(canvas.toDataURL("image/jpeg", 0.75));
            return;
          }
        } catch {
          // fallback
        }
        setFotoBukti(dataUrl);
      };
      img.onerror = () => setFotoBukti(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  async function handleSimpanProgres() {
    setPesanError(null);
    setProgresInfo(null);

    if (!catatanProgres.trim()) {
      setPesanError("Isi catatan progres terlebih dahulu.");
      return;
    }

    setSimpanProgresMemproses(true);
    try {
      const res = await fetch("/api/petugas/tindak-lanjut", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_laporan: idLaporan,
          aksi: "progres",
          catatan_progres: catatanProgres.trim(),
          is_publik: isPublikProgres,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Gagal menyimpan progres.");

      const waktuSekarang = new Date().toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      setRiwayat((prev) => [
        {
          status: "Diproses",
          waktu: `${waktuSekarang} · ${namaPetugas}`,
          catatan: `Progres: ${catatanProgres.trim()}`,
          aktif: true,
        },
        ...prev.map((r) => ({ ...r, aktif: false })),
      ]);
      setCatatanProgres("");
      setProgresInfo("Catatan progres berhasil disimpan.");
      router.refresh();
    } catch (err: any) {
      setPesanError(err.message || "Terjadi kesalahan saat menyimpan progres.");
    } finally {
      setSimpanProgresMemproses(false);
    }
  }

  async function handleKirimBukti(e: React.FormEvent) {
    e.preventDefault();
    setPesanError(null);
    setProgresInfo(null);

    if (!fotoBukti) {
      setPesanError("Unggah minimal 1 foto bukti penanganan terlebih dahulu.");
      return;
    }
    if (!catatanHasil.trim()) {
      setPesanError("Isi catatan hasil penanganan sebelum mengirim bukti.");
      return;
    }

    setKirimMemproses(true);
    try {
      const res = await fetch("/api/petugas/tindak-lanjut", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_laporan: idLaporan,
          aksi: "selesai",
          foto_url: fotoBukti,
          catatan_hasil: catatanHasil.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Gagal mengirim bukti hasil.");

      setStatusSekarang("ditangani");
      setPopUpSukses(true);
      router.refresh();
    } catch (err: any) {
      setPesanError(err.message || "Terjadi kesalahan saat mengirim bukti hasil.");
    } finally {
      setKirimMemproses(false);
    }
  }

  const sudahSelesai =
    statusSekarang === "ditangani" ||
    statusSekarang === "selesai" ||
    statusSekarang === "ditolak";

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-6 pt-8 pb-12 lg:px-[80px]">
      {/* Pop-up 4.2 · Bukti terkirim (Figma node 170:5043) */}
      <ModalPopUp
        terbuka={popUpSukses}
        tipe="bukti_terkirim"
        onTutup={() => {
          setPopUpSukses(false);
          router.push("/laporanTugas");
        }}
        onKonfirmasiUtama={() => {
          setPopUpSukses(false);
          router.push("/laporanTugas");
        }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px] leading-[20px]">
        <Link href="/laporanTugas" className="text-[var(--brand-500)] hover:underline">
          Laporan tugas
        </Link>
        <span className="text-[var(--teks-samar)]">/</span>
        <span className="text-[var(--brand-500)]">{kode}</span>
      </nav>

      {/* Header Laporan */}
      <div className="flex flex-col gap-3">
        <h1 className="text-[32px] leading-[40px] font-extrabold text-[var(--teks-utama)]">
          {judul}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <BadgeStatus status={statusSekarang} />
          <LabelSla kondisi={sla.kondisi} teks={sla.teks} />
        </div>
        <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">{metaTeks}</p>
      </div>

      {/* Konten 2 Kolom */}
      <div className="flex w-full flex-col items-start gap-6 lg:flex-row">
        {/* Kolom Kiri */}
        <div className="flex w-full flex-1 flex-col gap-6 min-w-0">
          {/* Card Foto */}
          <section className="flex flex-col gap-4 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)]">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
              Foto
            </h2>
            {fotoList.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {fotoList.map((f) => (
                  <div
                    key={f.id}
                    className="relative h-[160px] overflow-hidden rounded-[10px] bg-[var(--bg-lembut)]"
                  >
                    <img
                      src={f.url}
                      alt={f.label}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-[160px] w-full flex-col items-center justify-center gap-1.5 rounded-[10px] bg-[var(--bg-lembut)]">
                <img
                  alt=""
                  src="/assets/petugas/ikon-gambar.svg"
                  width={32}
                  height={32}
                />
                <span className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                  Foto laporan
                </span>
              </div>
            )}
          </section>

          {/* Card Deskripsi */}
          <section className="flex flex-col gap-3 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)]">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
              Deskripsi
            </h2>
            <p className="text-[16px] leading-[24px] text-[var(--teks-sekunder)]">
              {deskripsi}
            </p>
          </section>

          {/* Card Periode SLA */}
          <section className="flex flex-col gap-3 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)]">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
              Periode SLA
            </h2>
            <div className="w-full overflow-x-auto rounded-[12px] border border-[var(--garis-default)]">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="bg-[var(--bg-lembut)] text-[14px] leading-[20px] font-semibold text-[var(--teks-sekunder)]">
                    <th className="h-12 border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                      Periode
                    </th>
                    <th className="h-12 w-[140px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                      Mulai
                    </th>
                    <th className="h-12 w-[140px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                      Tenggat
                    </th>
                    <th className="h-12 w-[140px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                      Berakhir
                    </th>
                    <th className="h-12 w-[115px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                      Terlambat
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {periodeSla.map((p, idx) => (
                    <tr key={idx} className="bg-[var(--bg-permukaan)]">
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[15px] leading-[22px] text-[var(--teks-utama)]">
                        {p.periode}
                      </td>
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[15px] leading-[22px] text-[var(--teks-utama)] whitespace-nowrap">
                        {p.mulai}
                      </td>
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[15px] leading-[22px] text-[var(--teks-utama)] whitespace-nowrap">
                        {p.tenggat}
                      </td>
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[15px] leading-[22px] text-[var(--teks-utama)] whitespace-nowrap">
                        {p.berakhir}
                      </td>
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[15px] leading-[22px] text-[var(--teks-utama)] whitespace-nowrap">
                        {p.terlambat}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Card Riwayat Penanganan */}
          <section className="flex flex-col gap-3 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)]">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
              Riwayat penanganan
            </h2>
            {riwayat.length === 0 ? (
              <p className="text-[14px] text-[var(--teks-sekunder)]">
                Belum ada riwayat penanganan tercatat.
              </p>
            ) : (
              <div className="flex flex-col">
                {riwayat.map((item, idx) => {
                  const terakhir = idx === riwayat.length - 1;
                  return (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="flex flex-col items-center self-stretch pt-1.5">
                        <img
                          alt=""
                          src={
                            item.aktif
                              ? "/assets/petugas/titik-riwayat-aktif.svg"
                              : "/assets/timeline-dot-gray.svg"
                          }
                          width={14}
                          height={14}
                          className="shrink-0"
                        />
                        {!terakhir && (
                          <div className="mt-1 w-[2px] flex-1 bg-[var(--garis-tegas)]" />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col gap-0.5 pb-5">
                        <p
                          className={`text-[16px] leading-[24px] font-semibold ${
                            item.aktif
                              ? "text-[var(--brand-500)]"
                              : "text-[var(--teks-utama)]"
                          }`}
                        >
                          {item.status}
                        </p>
                        <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                          {item.waktu}
                        </p>
                        {item.catatan && (
                          <p className="text-[16px] leading-[24px] text-[var(--teks-utama)]">
                            {item.catatan}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Kolom Kanan */}
        <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[400px]">
          {/* Panel Tindak Lanjut */}
          <form
            onSubmit={handleKirimBukti}
            className="flex flex-col gap-3 rounded-[12px] border-2 border-[var(--brand-500)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)]"
          >
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
              Tindak lanjut
            </h2>

            {pesanError && (
              <p className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-[14px] text-[var(--teks-bahaya)]">
                {pesanError}
              </p>
            )}
            {progresInfo && (
              <p className="rounded-[8px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-[14px] text-emerald-900">
                {progresInfo}
              </p>
            )}

            <div className="flex flex-col gap-2">
              <label
                htmlFor="catatan-progres"
                className="flex gap-1 text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
              >
                <span>Catatan progres</span>
                <span className="text-[var(--teks-bahaya)]">*</span>
              </label>
              <textarea
                id="catatan-progres"
                value={catatanProgres}
                onChange={(e) => setCatatanProgres(e.target.value)}
                disabled={sudahSelesai || simpanProgresMemproses}
                placeholder="Tindakan yang sudah dilakukan"
                className="h-[120px] w-full resize-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)] placeholder:text-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none disabled:opacity-60"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-[var(--teks-sekunder)] select-none">
              <input
                type="checkbox"
                checked={isPublikProgres}
                onChange={(e) => setIsPublikProgres(e.target.checked)}
                disabled={sudahSelesai || simpanProgresMemproses}
                className="h-4 w-4 rounded border-[var(--garis-tegas)] text-[var(--brand-500)]"
              />
              <span>Tampilkan catatan ini ke pelapor dan publik</span>
            </label>

            <button
              type="button"
              onClick={handleSimpanProgres}
              disabled={sudahSelesai || simpanProgresMemproses}
              className="flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-6 text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)] transition-colors hover:bg-[var(--bg-lembut)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {simpanProgresMemproses ? "Menyimpan…" : "Simpan progres"}
            </button>

            <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
              Progres tidak memperpanjang tenggat.
            </p>

            <p className="mt-1 text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]">
              Selesai dikerjakan?
            </p>

            {/* Unggah Foto Bukti Penanganan */}
            <div className="flex flex-col gap-2">
              <label className="flex gap-1 text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]">
                <span>Foto bukti penanganan</span>
                <span className="text-[var(--teks-bahaya)]">*</span>
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={sudahSelesai || kirimMemproses}
                className="flex w-full cursor-pointer flex-col items-center gap-3 rounded-[10px] border border-dashed border-[var(--garis-tegas)] bg-[var(--bg-lembut)] p-6 text-center transition-colors hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {fotoBukti ? (
                  <img
                    src={fotoBukti}
                    alt="Pratinjau bukti penanganan"
                    className="h-[140px] w-full rounded-[8px] object-cover"
                  />
                ) : (
                  <>
                    <img
                      alt=""
                      src="/assets/petugas/ikon-gambar.svg"
                      width={28}
                      height={28}
                    />
                    <span className="text-[16px] leading-[24px] font-semibold text-[var(--brand-500)]">
                      Pilih foto atau seret ke sini
                    </span>
                    <span className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                      Bisa ambil dari kamera di ponsel
                    </span>
                  </>
                )}
              </button>

              <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                JPG atau PNG, maks. 5 MB per foto. Minimal 1 foto.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="catatan-hasil"
                className="flex gap-1 text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
              >
                <span>Catatan hasil</span>
                <span className="text-[var(--teks-bahaya)]">*</span>
              </label>
              <textarea
                id="catatan-hasil"
                value={catatanHasil}
                onChange={(e) => setCatatanHasil(e.target.value)}
                disabled={sudahSelesai || kirimMemproses}
                placeholder="Hasil penanganan"
                className="h-[120px] w-full resize-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)] placeholder:text-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none disabled:opacity-60"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-[var(--teks-sekunder)] select-none">
              <input
                type="checkbox"
                checked={isPublikProgres}
                onChange={(e) => setIsPublikProgres(e.target.checked)}
                disabled={sudahSelesai || simpanProgresMemproses}
                className="h-4 w-4 rounded border-[var(--garis-tegas)] text-[var(--brand-500)]"
              />
              <span>Tampilkan catatan ini ke pelapor dan publik</span>
            </label>

            <button
              type="submit"
              disabled={sudahSelesai || kirimMemproses}
              className="mt-1 flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-6 text-[16px] leading-[24px] font-semibold text-white transition-colors hover:bg-[var(--brand-600)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {kirimMemproses
                ? "Mengirim…"
                : sudahSelesai
                ? "Bukti hasil telah dikirim"
                : "Kirim bukti hasil"}
            </button>
          </form>

          {/* Card Info Laporan */}
          <section className="flex flex-col gap-3 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)]">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--teks-utama)]">
              Info laporan
            </h2>
            <div className="flex items-center justify-between gap-4 text-[14px] leading-[20px]">
              <span className="text-[var(--teks-sekunder)]">Pelapor</span>
              <span className="text-right font-semibold text-[var(--teks-utama)]">
                {pelaporInfo}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 text-[14px] leading-[20px]">
              <span className="text-[var(--teks-sekunder)]">Tenggat</span>
              <span className="text-right font-semibold text-[var(--teks-utama)]">
                {tenggatInfo}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 text-[14px] leading-[20px]">
              <span className="text-[var(--teks-sekunder)]">Pimpinan terkait</span>
              <span className="text-right font-semibold text-[var(--teks-utama)]">
                {pimpinanInfo}
              </span>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
