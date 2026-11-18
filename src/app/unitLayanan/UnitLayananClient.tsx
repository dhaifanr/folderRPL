"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import TabAdmin from "@/components/admin/TabAdmin";

export type UnitItem = {
  id: number;
  nama: string;
  idWilayah: number | null;
  kecamatan: string;
  idPimpinan: number | null;
  namaPimpinan: string;
  idKoordinator: number | null;
  namaKoordinator: string;
  jumlahPetugas: number;
};

export type OpsiPengguna = {
  id: number;
  nama: string;
};

export default function UnitLayananClient({
  initialUnits,
  wilayahList,
  opsiPimpinan,
  opsiKoordinator,
}: {
  initialUnits: UnitItem[];
  wilayahList: { id: number; nama: string }[];
  opsiPimpinan: OpsiPengguna[];
  opsiKoordinator: OpsiPengguna[];
}) {
  const router = useRouter();
  const [unitList, setUnitList] = useState<UnitItem[]>(initialUnits);
  const [cari, setCari] = useState("");
  const [filterWilayah, setFilterWilayah] = useState("");

  // Modal Tambah / Ubah Unit
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [modeEdit, setModeEdit] = useState<UnitItem | null>(null);
  const [formNama, setFormNama] = useState("");
  const [formWilayah, setFormWilayah] = useState("");
  const [formPimpinan, setFormPimpinan] = useState("");
  const [formKoordinator, setFormKoordinator] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  const tersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return unitList.filter((u) => {
      if (q && !u.nama.toLowerCase().includes(q)) return false;
      if (filterWilayah && String(u.idWilayah || "") !== filterWilayah) return false;
      return true;
    });
  }, [unitList, cari, filterWilayah]);

  function bukaTambah() {
    setModeEdit(null);
    setFormNama("");
    setFormWilayah("");
    setFormPimpinan("");
    setFormKoordinator("");
    setFormError(null);
    setModalTerbuka(true);
  }

  function bukaUbah(unit: UnitItem) {
    setModeEdit(unit);
    setFormNama(unit.nama);
    setFormWilayah(unit.idWilayah ? String(unit.idWilayah) : "");
    setFormPimpinan(unit.idPimpinan ? String(unit.idPimpinan) : "");
    setFormKoordinator(unit.idKoordinator ? String(unit.idKoordinator) : "");
    setFormError(null);
    setModalTerbuka(true);
  }

  async function handleSimpan(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!formNama.trim()) {
      setFormError("Nama unit wajib diisi.");
      return;
    }

    setMemproses(true);
    try {
      const payload = {
        ...(modeEdit ? { id_unit_layanan: modeEdit.id } : {}),
        nama_unit: formNama.trim(),
        id_wilayah: formWilayah ? Number(formWilayah) : null,
        id_pimpinan: formPimpinan ? Number(formPimpinan) : null,
        id_koordinator: formKoordinator ? Number(formKoordinator) : null,
      };

      const res = await fetch("/api/admin/unit", {
        method: modeEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Gagal menyimpan unit layanan.");

      const kecLabel = formWilayah
        ? wilayahList.find((w) => String(w.id) === formWilayah)?.nama || "—"
        : "— (kabupaten)";
      const pimpLabel = formPimpinan
        ? opsiPimpinan.find((p) => String(p.id) === formPimpinan)?.nama || "—"
        : "—";
      const koorLabel = formKoordinator
        ? opsiKoordinator.find((k) => String(k.id) === formKoordinator)?.nama || "—"
        : "—";

      if (modeEdit) {
        setUnitList((prev) =>
          prev.map((u) =>
            u.id === modeEdit.id
              ? {
                  ...u,
                  nama: json.data.nama_unit,
                  idWilayah: json.data.id_wilayah,
                  kecamatan: kecLabel,
                  idPimpinan: json.data.id_pimpinan,
                  namaPimpinan: pimpLabel,
                  idKoordinator: json.data.id_koordinator,
                  namaKoordinator: koorLabel,
                }
              : u
          )
        );
      } else {
        setUnitList((prev) => [
          ...prev,
          {
            id: json.data.id_unit_layanan,
            nama: json.data.nama_unit,
            idWilayah: json.data.id_wilayah,
            kecamatan: kecLabel,
            idPimpinan: json.data.id_pimpinan,
            namaPimpinan: pimpLabel,
            idKoordinator: json.data.id_koordinator,
            namaKoordinator: koorLabel,
            jumlahPetugas: 0,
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

      <TabAdmin tabAktif="unit" />

      {/* Filter & Tombol Tambah Unit */}
      <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-end">
        <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="cari-unit"
              className="text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
            >
              Cari
            </label>
            <input
              id="cari-unit"
              type="text"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Nama unit"
              className="h-[48px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 text-[16px] text-[var(--teks-utama)] placeholder:text-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="filter-kecamatan-unit"
              className="text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
            >
              Kecamatan
            </label>
            <div className="relative">
              <select
                id="filter-kecamatan-unit"
                value={filterWilayah}
                onChange={(e) => setFilterWilayah(e.target.value)}
                className="h-[48px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] py-3 pl-4 pr-10 text-[16px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
              >
                <option value="">Semua kecamatan</option>
                {wilayahList.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.nama}
                  </option>
                ))}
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

        <button
          type="button"
          onClick={bukaTambah}
          className="flex h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[var(--brand-500)] px-6 text-[16px] leading-[24px] font-semibold text-white transition-colors hover:bg-[var(--brand-600)]"
        >
          Tambah unit
        </button>
      </div>

      {/* Tabel Unit Layanan */}
      <div className="w-full overflow-x-auto rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)]">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="bg-[var(--bg-lembut)] text-[14px] leading-[20px] font-semibold text-[var(--teks-sekunder)]">
              <th className="h-12 border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Nama unit
              </th>
              <th className="h-12 w-[180px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Kecamatan
              </th>
              <th className="h-12 w-[200px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Pimpinan
              </th>
              <th className="h-12 w-[200px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Petugas Koordinator
              </th>
              <th className="h-12 w-[110px] border-b border-[var(--garis-default)] px-4 py-3 text-right font-semibold">
                Petugas
              </th>
              <th className="h-12 w-[120px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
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
                  Tidak ada unit layanan yang sesuai dengan filter.
                </td>
              </tr>
            ) : (
              tersaring.map((u) => (
                <tr
                  key={u.id}
                  className="bg-[var(--bg-permukaan)] transition-colors hover:bg-[var(--bg-halaman)]"
                >
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                    {u.nama}
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                    {u.kecamatan}
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                    {u.namaPimpinan}
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                    {u.namaKoordinator}
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-right text-[16px] leading-[24px] text-[var(--teks-utama)]">
                    {u.jumlahPetugas}
                  </td>
                  <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                    <button
                      type="button"
                      onClick={() => bukaUbah(u)}
                      className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[16px] font-semibold text-[var(--brand-500)] hover:bg-[var(--bg-brand-lembut)]"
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

      {/* Callout Syarat Unit Layanan */}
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
            Syarat unit layanan
          </p>
          <p className="text-[14px] leading-[20px] text-[var(--teks-utama)]">
            Unit kecamatan wajib punya koordinator dan pimpinan aktif sebelum bisa
            menerima laporan. Unit kabupaten boleh tanpa wilayah.
          </p>
        </div>
      </div>

      {/* Modal Tambah / Ubah Unit */}
      {modalTerbuka && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <form
            onSubmit={handleSimpan}
            className="flex w-full max-w-[480px] flex-col gap-4 rounded-[12px] border border-[var(--garis-default)] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] leading-[28px] font-bold text-[var(--teks-utama)]">
                {modeEdit ? "Ubah unit layanan" : "Tambah unit layanan"}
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
                Nama unit
              </label>
              <input
                type="text"
                value={formNama}
                onChange={(e) => setFormNama(e.target.value)}
                placeholder="Contoh: Dinas PUPR"
                className="h-[44px] rounded-[10px] border border-[var(--garis-tegas)] px-3.5 text-[15px]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                Kecamatan (opsional untuk unit kabupaten)
              </label>
              <select
                value={formWilayah}
                onChange={(e) => setFormWilayah(e.target.value)}
                className="h-[44px] rounded-[10px] border border-[var(--garis-tegas)] bg-white px-3 text-[15px]"
              >
                <option value="">— (kabupaten)</option>
                {wilayahList.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.nama}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                  Pimpinan
                </label>
                <select
                  value={formPimpinan}
                  onChange={(e) => setFormPimpinan(e.target.value)}
                  className="h-[44px] rounded-[10px] border border-[var(--garis-tegas)] bg-white px-3 text-[15px]"
                >
                  <option value="">Belum ditetapkan</option>
                  {opsiPimpinan.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                  Petugas Koordinator
                </label>
                <select
                  value={formKoordinator}
                  onChange={(e) => setFormKoordinator(e.target.value)}
                  className="h-[44px] rounded-[10px] border border-[var(--garis-tegas)] bg-white px-3 text-[15px]"
                >
                  <option value="">Belum ditetapkan</option>
                  {opsiKoordinator.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.nama}
                    </option>
                  ))}
                </select>
              </div>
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
