"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import TabAdmin from "@/components/admin/TabAdmin";

export type WilayahItem = {
  id: number;
  nama: string;
  unitKoordinator: string | null;
  jumlahLaporan: number;
};

export default function WilayahClient({
  initialWilayah,
}: {
  initialWilayah: WilayahItem[];
}) {
  const router = useRouter();
  const [wilayahList, setWilayahList] = useState<WilayahItem[]>(initialWilayah);
  const [cari, setCari] = useState("");
  const [pesanError, setPesanError] = useState<string | null>(null);

  // Modal Tambah / Ubah Wilayah
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [modeEdit, setModeEdit] = useState<WilayahItem | null>(null);
  const [formNama, setFormNama] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  const tersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return wilayahList.filter((w) => !q || w.nama.toLowerCase().includes(q));
  }, [wilayahList, cari]);

  function bukaTambah() {
    setModeEdit(null);
    setFormNama("");
    setFormError(null);
    setModalTerbuka(true);
  }

  function bukaUbah(item: WilayahItem) {
    setModeEdit(item);
    setFormNama(item.nama);
    setFormError(null);
    setModalTerbuka(true);
  }

  async function handleHapus(item: WilayahItem) {
    setPesanError(null);
    try {
      const res = await fetch(`/api/admin/wilayah?id=${item.id}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPesanError(json.message || "Gagal menghapus wilayah.");
        return;
      }
      setWilayahList((prev) => prev.filter((w) => w.id !== item.id));
      router.refresh();
    } catch {
      setPesanError("Tidak dapat terhubung ke server.");
    }
  }

  async function handleSimpan(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!formNama.trim()) {
      setFormError("Nama kecamatan wajib diisi.");
      return;
    }

    setMemproses(true);
    try {
      const res = await fetch("/api/admin/wilayah", {
        method: modeEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(modeEdit ? { id_wilayah: modeEdit.id } : {}),
          nama_wilayah: formNama.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Gagal menyimpan wilayah.");

      if (modeEdit) {
        setWilayahList((prev) =>
          prev.map((w) =>
            w.id === modeEdit.id ? { ...w, nama: json.data.nama_wilayah } : w
          )
        );
      } else {
        setWilayahList((prev) => [
          ...prev,
          {
            id: json.data.id_wilayah,
            nama: json.data.nama_wilayah,
            unitKoordinator: null,
            jumlahLaporan: 0,
          },
        ]);
      }
      setModalTerbuka(false);
      router.refresh();
    } catch (err: any) {
      setFormError(err.message || "Terjadi kesalahan.");
    } finally {
      setMemproses(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-6 pt-8 pb-12 lg:px-[80px]">
      <h1 className="text-[32px] leading-[40px] font-extrabold text-[var(--teks-utama)]">
        Akun, unit &amp; moderasi
      </h1>

      <TabAdmin tabAktif="wilayah" />

      {pesanError && (
        <p className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-[var(--teks-bahaya)]">
          {pesanError}
        </p>
      )}

      {/* Filter & Tombol Tambah Wilayah */}
      <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-2">
          <label
            htmlFor="cari-wilayah"
            className="text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
          >
            Cari
          </label>
          <input
            id="cari-wilayah"
            type="text"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Nama kecamatan"
            className="h-[48px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 text-[16px] text-[var(--teks-utama)] placeholder:text-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={bukaTambah}
          className="flex h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-6 text-[16px] leading-[24px] font-semibold text-white transition-colors hover:bg-[var(--brand-600)]"
        >
          Tambah wilayah
        </button>
      </div>

      {/* Tabel Wilayah */}
      <div className="w-full overflow-x-auto rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)]">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="bg-[var(--bg-lembut)] text-[14px] leading-[20px] font-semibold text-[var(--teks-sekunder)]">
              <th className="h-12 border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Nama kecamatan
              </th>
              <th className="h-12 w-[300px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Unit koordinator
              </th>
              <th className="h-12 w-[140px] border-b border-[var(--garis-default)] px-4 py-3 text-right font-semibold">
                Laporan
              </th>
              <th className="h-12 w-[200px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {tersaring.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="bg-[var(--bg-permukaan)] px-4 py-10 text-center text-[15px] text-[var(--teks-sekunder)]"
                >
                  Tidak ada wilayah yang sesuai dengan pencarian.
                </td>
              </tr>
            ) : (
              tersaring.map((w) => {
                const bisaHapus = !w.unitKoordinator && w.jumlahLaporan === 0;
                return (
                  <tr
                    key={w.id}
                    className="bg-[var(--bg-permukaan)] transition-colors hover:bg-[var(--bg-halaman)]"
                  >
                    <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                      {w.nama}
                    </td>
                    <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                      {w.unitKoordinator || "Belum ada unit"}
                    </td>
                    <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-right text-[16px] leading-[24px] text-[var(--teks-utama)]">
                      {w.jumlahLaporan}
                    </td>
                    <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => bukaUbah(w)}
                          className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[16px] font-semibold text-[var(--brand-500)] hover:bg-[var(--bg-brand-lembut)]"
                        >
                          Ubah
                        </button>
                        {bisaHapus && (
                          <button
                            type="button"
                            onClick={() => handleHapus(w)}
                            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[16px] font-semibold text-[var(--brand-500)] hover:bg-[var(--bg-brand-lembut)]"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="text-[16px] leading-[24px] text-[var(--teks-sekunder)]">
        Wilayah yang sudah dipakai laporan atau unit tidak bisa dihapus. Data wilayah
        dipakai untuk penugasan, batas akses, dan statistik.
      </p>

      {/* Modal Tambah / Ubah Wilayah */}
      {modalTerbuka && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <form
            onSubmit={handleSimpan}
            className="flex w-full max-w-[420px] flex-col gap-4 rounded-[12px] border border-[var(--garis-default)] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] leading-[28px] font-bold text-[var(--teks-utama)]">
                {modeEdit ? "Ubah wilayah" : "Tambah wilayah"}
              </h2>
              <button
                type="button"
                onClick={() => setModalTerbuka(false)}
                className="cursor-pointer rounded-lg p-1.5 text-[var(--teks-sekunder)] hover:bg-[var(--bg-lembut)]"
              >
                ✕
              </button>
            </div>

            {formError && (
              <p className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-[14px] text-[var(--teks-bahaya)]">
                {formError}
              </p>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                Nama kecamatan
              </label>
              <input
                type="text"
                value={formNama}
                onChange={(e) => setFormNama(e.target.value)}
                placeholder="Contoh: Sumedang Selatan"
                className="h-[44px] rounded-[10px] border border-[var(--garis-tegas)] px-3.5 text-[15px]"
              />
            </div>

            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalTerbuka(false)}
                className="h-[44px] cursor-pointer rounded-[10px] border border-[var(--garis-tegas)] px-5 text-[15px] font-semibold text-[var(--teks-utama)] hover:bg-[var(--bg-lembut)]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={memproses}
                className="h-[44px] cursor-pointer rounded-[10px] bg-[var(--brand-500)] px-5 text-[15px] font-semibold text-white hover:bg-[var(--brand-600)] disabled:opacity-60"
              >
                {memproses ? "Menyimpan…" : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
