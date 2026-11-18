"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export type KategoriItem = {
  id: number;
  idInduk: number | null;
  nama: string;
  slaJam: number | null;
  dipakaiCount: number;
};

type ModeForm = "ubah_sub" | "tambah_sub" | "tambah_utama";

export default function KategoriSlaClient({
  initialKategori,
}: {
  initialKategori: KategoriItem[];
}) {
  const router = useRouter();
  const [kategoriList, setKategoriList] = useState<KategoriItem[]>(initialKategori);

  const indukList = useMemo(
    () => kategoriList.filter((k) => k.idInduk === null),
    [kategoriList]
  );

  const [selectedIndukId, setSelectedIndukId] = useState<number | null>(
    indukList[0]?.id ?? null
  );

  const activeInduk = useMemo(
    () => indukList.find((k) => k.id === selectedIndukId) || indukList[0] || null,
    [indukList, selectedIndukId]
  );

  const subList = useMemo(
    () =>
      activeInduk
        ? kategoriList.filter((k) => k.idInduk === activeInduk.id)
        : [],
    [kategoriList, activeInduk]
  );

  // State Form Bawah
  const [mode, setMode] = useState<ModeForm>("ubah_sub");
  const [editId, setEditId] = useState<number | null>(subList[0]?.id ?? null);
  const [namaInput, setNamaInput] = useState(subList[0]?.nama ?? "");
  const [slaInput, setSlaInput] = useState(
    subList[0]?.slaJam != null ? String(subList[0].slaJam) : "72"
  );
  const [memproses, setMemproses] = useState(false);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);

  function pilihInduk(induk: KategoriItem) {
    setSelectedIndukId(induk.id);
    const firstSub = kategoriList.find((k) => k.idInduk === induk.id);
    setMode("ubah_sub");
    setEditId(firstSub?.id ?? null);
    setNamaInput(firstSub?.nama ?? "");
    setSlaInput(firstSub?.slaJam != null ? String(firstSub.slaJam) : "48");
    setPesanError(null);
    setPesanSukses(null);
  }

  function mulaiUbah(sub: KategoriItem) {
    setMode("ubah_sub");
    setEditId(sub.id);
    setNamaInput(sub.nama);
    setSlaInput(sub.slaJam != null ? String(sub.slaJam) : "48");
    setPesanError(null);
    setPesanSukses(null);
  }

  function mulaiTambahSub() {
    setMode("tambah_sub");
    setEditId(null);
    setNamaInput("");
    setSlaInput("48");
    setPesanError(null);
    setPesanSukses(null);
  }

  function mulaiTambahUtama() {
    setMode("tambah_utama");
    setEditId(null);
    setNamaInput("");
    setSlaInput("");
    setPesanError(null);
    setPesanSukses(null);
  }

  async function handleSimpan(e: React.FormEvent) {
    e.preventDefault();
    setPesanError(null);
    setPesanSukses(null);

    if (!namaInput.trim()) {
      setPesanError("Nama kategori wajib diisi.");
      return;
    }

    if (mode !== "tambah_utama") {
      const jam = Number(slaInput);
      if (!jam || jam < 1) {
        setPesanError("SLA minimal 1 jam.");
        return;
      }
    }

    setMemproses(true);
    try {
      if (mode === "ubah_sub" && editId) {
        const res = await fetch("/api/admin/kategori", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id_kategori: editId,
            nama_kategori: namaInput.trim(),
            batas_waktu_sla_jam: Number(slaInput),
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.message || "Gagal memperbarui subkategori.");

        setKategoriList((prev) =>
          prev.map((k) =>
            k.id === editId
              ? {
                  ...k,
                  nama: json.data.nama_kategori,
                  slaJam: json.data.batas_waktu_sla_jam,
                }
              : k
          )
        );
        setPesanSukses("Subkategori dan SLA berhasil diperbarui.");
      } else if (mode === "tambah_sub" && activeInduk) {
        const res = await fetch("/api/admin/kategori", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id_kategori_induk: activeInduk.id,
            nama_kategori: namaInput.trim(),
            batas_waktu_sla_jam: Number(slaInput),
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.message || "Gagal menambahkan subkategori.");

        const baru: KategoriItem = {
          id: json.data.id_kategori,
          idInduk: json.data.id_kategori_induk,
          nama: json.data.nama_kategori,
          slaJam: json.data.batas_waktu_sla_jam,
          dipakaiCount: 0,
        };
        setKategoriList((prev) => [...prev, baru]);
        setMode("ubah_sub");
        setEditId(baru.id);
        setPesanSukses("Subkategori baru berhasil ditambahkan.");
      } else if (mode === "tambah_utama") {
        const res = await fetch("/api/admin/kategori", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id_kategori_induk: null,
            nama_kategori: namaInput.trim(),
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.message || "Gagal menambahkan kategori utama.");

        const baru: KategoriItem = {
          id: json.data.id_kategori,
          idInduk: null,
          nama: json.data.nama_kategori,
          slaJam: null,
          dipakaiCount: 0,
        };
        setKategoriList((prev) => [...prev, baru]);
        setSelectedIndukId(baru.id);
        setMode("tambah_sub");
        setNamaInput("");
        setSlaInput("48");
        setPesanSukses("Kategori utama baru berhasil ditambahkan.");
      }
      router.refresh();
    } catch (err: any) {
      setPesanError(err.message || "Terjadi kesalahan saat menyimpan.");
    } finally {
      setMemproses(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-6 pt-8 pb-12 lg:px-[80px]">
      {/* Header Judul + Tombol Tambah Kategori Utama */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-[32px] leading-[40px] font-extrabold text-[var(--teks-utama)]">
          Kategori &amp; SLA
        </h1>
        <button
          type="button"
          onClick={mulaiTambahUtama}
          className="flex h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-6 text-[16px] leading-[24px] font-semibold text-white transition-colors hover:bg-[var(--brand-600)]"
        >
          Tambah kategori utama
        </button>
      </div>

      {/* Konten 2 Kolom */}
      <div className="flex w-full flex-col items-start gap-6 lg:flex-row">
        {/* Panel Kiri: Daftar Kategori Utama */}
        <aside className="flex w-full shrink-0 flex-col gap-1 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-3 shadow-[var(--shadow-kartu)] lg:w-[360px]">
          {indukList.map((induk) => {
            const jumlahSub = kategoriList.filter((k) => k.idInduk === induk.id).length;
            const aktif = activeInduk?.id === induk.id;
            return (
              <button
                key={induk.id}
                type="button"
                onClick={() => pilihInduk(induk)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-[8px] p-3 text-left transition-colors ${
                  aktif
                    ? "bg-[var(--bg-brand-lembut)] text-[var(--brand-500)] font-semibold"
                    : "text-[var(--teks-utama)] hover:bg-[var(--bg-halaman)] font-normal"
                }`}
              >
                <span className="text-[16px] leading-[24px]">{induk.nama}</span>
                <span className="text-[14px] leading-[20px] font-normal text-[var(--teks-sekunder)]">
                  {jumlahSub} sub
                </span>
              </button>
            );
          })}
        </aside>

        {/* Panel Kanan: Tabel Subkategori & Form Ubah/Tambah */}
        <section className="flex w-full flex-1 flex-col gap-4 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 shadow-[var(--shadow-kartu)] min-w-0">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="text-[20px] leading-[28px] font-bold text-[var(--teks-utama)]">
              Subkategori: {activeInduk?.nama || "—"}
            </h2>
            <button
              type="button"
              onClick={mulaiTambahSub}
              className="flex h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-6 text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)] transition-colors hover:bg-[var(--bg-lembut)]"
            >
              Tambah subkategori
            </button>
          </div>

          <div className="w-full overflow-x-auto rounded-[12px] border border-[var(--garis-default)]">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead>
                <tr className="bg-[var(--bg-lembut)] text-[14px] leading-[20px] font-semibold text-[var(--teks-sekunder)]">
                  <th className="h-12 border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                    Subkategori
                  </th>
                  <th className="h-12 w-[120px] border-b border-[var(--garis-default)] px-4 py-3 text-right font-semibold">
                    SLA (jam)
                  </th>
                  <th className="h-12 w-[170px] border-b border-[var(--garis-default)] px-4 py-3 text-right font-semibold">
                    Dipakai di laporan
                  </th>
                  <th className="h-12 w-[140px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {subList.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="bg-[var(--bg-permukaan)] px-4 py-8 text-center text-[14px] text-[var(--teks-sekunder)]"
                    >
                      Belum ada subkategori pada kategori ini.
                    </td>
                  </tr>
                ) : (
                  subList.map((sub) => (
                    <tr
                      key={sub.id}
                      className={`transition-colors ${
                        mode === "ubah_sub" && editId === sub.id
                          ? "bg-[var(--bg-brand-lembut)]/40"
                          : "bg-[var(--bg-permukaan)] hover:bg-[var(--bg-halaman)]"
                      }`}
                    >
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                        {sub.nama}
                      </td>
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-right text-[16px] leading-[24px] text-[var(--teks-utama)]">
                        {sub.slaJam ?? "—"}
                      </td>
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-right text-[16px] leading-[24px] text-[var(--teks-utama)]">
                        {sub.dipakaiCount}
                      </td>
                      <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                        <button
                          type="button"
                          onClick={() => mulaiUbah(sub)}
                          className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[16px] leading-[24px] font-semibold text-[var(--brand-500)] transition-colors hover:bg-[var(--bg-brand-lembut)]"
                        >
                          Ubah
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Callout Info Perubahan SLA */}
          <div className="flex items-start gap-3 rounded-[6px] border-l-4 border-[var(--brand-500)] bg-[var(--bg-brand-lembut)] p-4">
            <img
              alt=""
              src="/assets/ikon-sla.svg"
              width={20}
              height={20}
              className="mt-0.5 shrink-0"
            />
            <div className="flex flex-col gap-0.5">
              <p className="text-[16px] leading-[24px] font-semibold text-[var(--brand-500)]">
                Perubahan SLA
              </p>
              <p className="text-[14px] leading-[20px] text-[var(--teks-utama)]">
                Perubahan SLA hanya berlaku untuk laporan baru. Laporan yang sedang
                berjalan tetap memakai tenggat lama. Kategori yang sudah dipakai laporan
                tidak bisa dihapus.
              </p>
            </div>
          </div>

          {/* Form Ubah / Tambah */}
          <form
            onSubmit={handleSimpan}
            className="flex flex-col gap-4 rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-lembut)] p-5 shadow-[var(--shadow-kartu)]"
          >
            <h3 className="text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]">
              {mode === "ubah_sub"
                ? "Ubah subkategori"
                : mode === "tambah_sub"
                ? `Tambah subkategori (${activeInduk?.nama || ""})`
                : "Tambah kategori utama"}
            </h3>

            {pesanError && (
              <p className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-[14px] text-[var(--teks-bahaya)]">
                {pesanError}
              </p>
            )}
            {pesanSukses && (
              <p className="rounded-[8px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-[14px] text-emerald-900">
                {pesanSukses}
              </p>
            )}

            <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-end">
              <div className="flex flex-1 flex-col gap-2">
                <label
                  htmlFor="nama-kategori-input"
                  className="flex gap-1 text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
                >
                  <span>
                    {mode === "tambah_utama"
                      ? "Nama kategori utama"
                      : "Nama subkategori"}
                  </span>
                  <span className="text-[var(--teks-bahaya)]">*</span>
                </label>
                <input
                  id="nama-kategori-input"
                  type="text"
                  value={namaInput}
                  onChange={(e) => setNamaInput(e.target.value)}
                  placeholder={
                    mode === "tambah_utama" ? "Contoh: Fasilitas Umum" : "Jalan rusak"
                  }
                  className="h-[48px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 text-[16px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
                />
              </div>

              {mode !== "tambah_utama" && (
                <div className="flex w-full flex-col gap-2 lg:w-[260px]">
                  <label
                    htmlFor="sla-jam-input"
                    className="flex gap-1 text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
                  >
                    <span>SLA (jam)</span>
                    <span className="text-[var(--teks-bahaya)]">*</span>
                  </label>
                  <input
                    id="sla-jam-input"
                    type="number"
                    min={1}
                    value={slaInput}
                    onChange={(e) => setSlaInput(e.target.value)}
                    placeholder="72"
                    className="h-[48px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 text-[16px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={memproses}
                className="flex h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-6 text-[16px] leading-[24px] font-semibold text-white transition-colors hover:bg-[var(--brand-600)] disabled:opacity-60"
              >
                {memproses ? "Menyimpan…" : "Simpan"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
