"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import TabAdmin from "@/components/admin/TabAdmin";
import BadgeStatus from "@/components/petugas/BadgeStatus";
import { LABEL_STATUS, type StatusLaporan } from "@/lib/laporan";

export type ModerasiItem = {
  id: number;
  kode: string;
  judul: string;
  pelapor: string;
  status: StatusLaporan;
  disembunyikan: boolean;
  alasanModerasi: string | null;
};

export default function ModerasiClient({
  initialItems,
}: {
  initialItems: ModerasiItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<ModerasiItem[]>(initialItems);
  const [cari, setCari] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterTampilan, setFilterTampilan] = useState("");

  // Dialog Sembunyikan / Lihat Alasan
  const [targetSembunyi, setTargetSembunyi] = useState<ModerasiItem | null>(null);
  const [alasanInput, setAlasanInput] = useState("");
  const [targetAlasan, setTargetAlasan] = useState<ModerasiItem | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  const tersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return items.filter((item) => {
      if (
        q &&
        !item.judul.toLowerCase().includes(q) &&
        !item.kode.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (filterStatus && item.status !== filterStatus) return false;
      if (filterTampilan === "tampil" && item.disembunyikan) return false;
      if (filterTampilan === "sembunyi" && !item.disembunyikan) return false;
      return true;
    });
  }, [items, cari, filterStatus, filterTampilan]);

  function bukaSembunyikan(item: ModerasiItem) {
    setTargetSembunyi(item);
    setAlasanInput("");
    setDialogError(null);
  }

  async function handleSembunyikan(e: React.FormEvent) {
    e.preventDefault();
    if (!targetSembunyi) return;
    setDialogError(null);

    if (!alasanInput.trim()) {
      setDialogError("Alasan wajib diisi sebelum menyembunyikan laporan.");
      return;
    }

    setMemproses(true);
    try {
      const res = await fetch("/api/admin/moderasi", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_laporan: targetSembunyi.id,
          tindakan: "sembunyikan",
          alasan: alasanInput.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Gagal menyembunyikan laporan.");

      setItems((prev) =>
        prev.map((i) =>
          i.id === targetSembunyi.id
            ? {
                ...i,
                disembunyikan: true,
                alasanModerasi: alasanInput.trim(),
              }
            : i
        )
      );
      setTargetSembunyi(null);
      router.refresh();
    } catch (err: any) {
      setDialogError(err.message || "Terjadi kesalahan.");
    } finally {
      setMemproses(false);
    }
  }

  async function handleTampilkanKembali(item: ModerasiItem) {
    setMemproses(true);
    setDialogError(null);
    try {
      const res = await fetch("/api/admin/moderasi", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_laporan: item.id,
          tindakan: "tampilkan",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Gagal menampilkan laporan.");

      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id
            ? { ...i, disembunyikan: false, alasanModerasi: null }
            : i
        )
      );
      setTargetAlasan(null);
      router.refresh();
    } catch (err: any) {
      setDialogError(err.message || "Terjadi kesalahan.");
    } finally {
      setMemproses(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-6 pt-8 pb-12 lg:px-[80px]">
      <h1 className="text-[32px] leading-[40px] font-extrabold text-[var(--teks-utama)]">
        Akun, unit &amp; moderasi
      </h1>

      <TabAdmin tabAktif="moderasi" />

      {/* 3 Filter */}
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="cari-moderasi"
            className="text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
          >
            Cari
          </label>
          <input
            id="cari-moderasi"
            type="text"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Judul atau kode laporan"
            className="h-[48px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 text-[16px] text-[var(--teks-utama)] placeholder:text-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="filter-status-moderasi"
            className="text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
          >
            Status
          </label>
          <div className="relative">
            <select
              id="filter-status-moderasi"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="h-[48px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] py-3 pl-4 pr-10 text-[16px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
            >
              <option value="">Semua status</option>
              {(Object.entries(LABEL_STATUS) as [StatusLaporan, string][]).map(
                ([val, lbl]) => (
                  <option key={val} value={val}>
                    {lbl}
                  </option>
                )
              )}
            </select>
            <img
              alt=""
              src="/assets/petugas/ikon-chevron-bawah.svg"
              width={20}
              height={20}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="filter-tampilan-moderasi"
            className="text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
          >
            Tampilan
          </label>
          <div className="relative">
            <select
              id="filter-tampilan-moderasi"
              value={filterTampilan}
              onChange={(e) => setFilterTampilan(e.target.value)}
              className="h-[48px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] py-3 pl-4 pr-10 text-[16px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
            >
              <option value="">Semua</option>
              <option value="tampil">Ditampilkan</option>
              <option value="sembunyi">Disembunyikan</option>
            </select>
            <img
              alt=""
              src="/assets/petugas/ikon-chevron-bawah.svg"
              width={20}
              height={20}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
            />
          </div>
        </div>
      </div>

      {/* Tabel Moderasi Laporan */}
      <div className="w-full overflow-x-auto rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)]">
        <table className="w-full min-w-[960px] border-collapse text-left">
          <thead>
            <tr className="bg-[var(--bg-brand-lembut)] text-[14px] leading-[20px] font-semibold text-[var(--teks-sekunder)]">
              <th className="h-12 w-[130px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                ID
              </th>
              <th className="h-12 border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Judul
              </th>
              <th className="h-12 w-[180px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Pelapor
              </th>
              <th className="h-12 w-[220px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Status
              </th>
              <th className="h-12 w-[160px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Tampilan
              </th>
              <th className="h-12 w-[170px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {tersaring.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="bg-[var(--bg-permukaan)] px-4 py-10 text-center text-[15px] text-[var(--teks-sekunder)]"
                >
                  Tidak ada laporan yang sesuai dengan filter.
                </td>
              </tr>
            ) : (
              tersaring.map((item) => (
                <tr
                  key={item.id}
                  className="bg-[var(--bg-permukaan)] transition-colors hover:bg-[var(--bg-halaman)]"
                >
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)] whitespace-nowrap">
                    {item.kode}
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                    {item.judul}
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                    {item.pelapor}
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                    <BadgeStatus status={item.status} />
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-[14px] leading-[20px] font-semibold ${
                        item.disembunyikan
                          ? "bg-[var(--bg-lembut)] text-[var(--teks-sekunder)]"
                          : "bg-[var(--sla-aman-bg)] text-[var(--sla-aman-teks)]"
                      }`}
                    >
                      {item.disembunyikan ? "Disembunyikan" : "Ditampilkan"}
                    </span>
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                    {item.disembunyikan ? (
                      <button
                        type="button"
                        onClick={() => {
                          setDialogError(null);
                          setTargetAlasan(item);
                        }}
                        className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[16px] font-semibold text-[var(--brand-500)] hover:bg-[var(--bg-brand-lembut)]"
                      >
                        Lihat alasan
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => bukaSembunyikan(item)}
                        className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[16px] font-semibold text-[var(--brand-500)] hover:bg-[var(--bg-brand-lembut)]"
                      >
                        Sembunyikan
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-[16px] leading-[24px] text-[var(--teks-sekunder)]">
        Sembunyikan wajib disertai alasan lewat Dialog Konfirmasi. Laporan tidak
        dihapus (soft delete); status dan riwayat tetap utuh untuk audit.
      </p>

      {/* Dialog Konfirmasi Sembunyikan */}
      {targetSembunyi && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <form
            onSubmit={handleSembunyikan}
            className="flex w-full max-w-[460px] flex-col gap-4 rounded-[12px] border border-[var(--garis-default)] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] leading-[28px] font-bold text-[var(--teks-utama)]">
                Sembunyikan laporan {targetSembunyi.kode}
              </h2>
              <button
                type="button"
                onClick={() => setTargetSembunyi(null)}
                className="cursor-pointer rounded-lg p-1.5 text-[var(--teks-sekunder)] hover:bg-[var(--bg-lembut)]"
              >
                ✕
              </button>
            </div>

            <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
              Laporan <span className="font-semibold text-[var(--teks-utama)]">{targetSembunyi.judul}</span>{" "}
              akan disembunyikan dari halaman publik (soft delete). Status dan riwayat
              tetap tersimpan untuk audit.
            </p>

            {dialogError && (
              <p className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-[14px] text-[var(--teks-bahaya)]">
                {dialogError}
              </p>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                Alasan moderasi <span className="text-[var(--teks-bahaya)]">*</span>
              </label>
              <textarea
                value={alasanInput}
                onChange={(e) => setAlasanInput(e.target.value)}
                placeholder="Contoh: Berisi iklan / melanggar privasi warga"
                className="h-[100px] w-full resize-none rounded-[10px] border border-[var(--garis-tegas)] p-3 text-[15px]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTargetSembunyi(null)}
                className="h-[44px] cursor-pointer rounded-[10px] border border-[var(--garis-tegas)] px-5 text-[15px] font-semibold text-[var(--teks-utama)] hover:bg-[var(--bg-lembut)]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={memproses}
                className="h-[44px] cursor-pointer rounded-[10px] bg-[var(--aksi-bahaya)] px-5 text-[15px] font-semibold text-white hover:opacity-90 disabled:opacity-60"
              >
                {memproses ? "Menyimpan…" : "Sembunyikan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Dialog Lihat Alasan & Tampilkan Kembali */}
      {targetAlasan && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="flex w-full max-w-[440px] flex-col gap-4 rounded-[12px] border border-[var(--garis-default)] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] leading-[28px] font-bold text-[var(--teks-utama)]">
                Alasan moderasi {targetAlasan.kode}
              </h2>
              <button
                type="button"
                onClick={() => setTargetAlasan(null)}
                className="cursor-pointer rounded-lg p-1.5 text-[var(--teks-sekunder)] hover:bg-[var(--bg-lembut)]"
              >
                ✕
              </button>
            </div>

            {dialogError && (
              <p className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-[14px] text-[var(--teks-bahaya)]">
                {dialogError}
              </p>
            )}

            <div className="rounded-[10px] bg-[var(--bg-lembut)] p-4 text-[15px] leading-[22px] text-[var(--teks-utama)]">
              {targetAlasan.alasanModerasi || "Tidak ada catatan alasan."}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleTampilkanKembali(targetAlasan)}
                disabled={memproses}
                className="h-[44px] cursor-pointer rounded-[10px] border border-[var(--garis-tegas)] px-4 text-[15px] font-semibold text-[var(--teks-utama)] hover:bg-[var(--bg-lembut)] disabled:opacity-60"
              >
                {memproses ? "Memproses…" : "Tampilkan kembali"}
              </button>
              <button
                type="button"
                onClick={() => setTargetAlasan(null)}
                className="h-[44px] cursor-pointer rounded-[10px] bg-[var(--brand-500)] px-5 text-[15px] font-semibold text-white hover:bg-[var(--brand-600)]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
