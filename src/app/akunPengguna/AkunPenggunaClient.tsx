"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import TabAdmin from "@/components/admin/TabAdmin";

export type AkunItem = {
  id: number;
  nama: string;
  surel: string;
  peran: string;
  status: string;
  idUnit: number | null;
  namaUnit: string;
};

export type OpsiUnit = {
  id: number;
  nama: string;
};

const LABEL_PERAN: Record<string, string> = {
  warga: "Pelapor",
  petugas: "Petugas",
  pimpinan: "Pimpinan",
  administrator: "Administrator",
};

export default function AkunPenggunaClient({
  initialAkun,
  unitList,
}: {
  initialAkun: AkunItem[];
  unitList: OpsiUnit[];
}) {
  const router = useRouter();
  const [akunList, setAkunList] = useState<AkunItem[]>(initialAkun);
  const [cari, setCari] = useState("");
  const [filterPeran, setFilterPeran] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [memprosesId, setMemprosesId] = useState<number | null>(null);

  // Modal Tambah / Ubah Akun
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [modeEdit, setModeEdit] = useState<AkunItem | null>(null);
  const [formNama, setFormNama] = useState("");
  const [formSurel, setFormSurel] = useState("");
  const [formTelepon, setFormTelepon] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formPeran, setFormPeran] = useState("petugas");
  const [formUnit, setFormUnit] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [simpanMemproses, setSimpanMemproses] = useState(false);

  const tersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return akunList.filter((a) => {
      if (q && !a.nama.toLowerCase().includes(q) && !a.surel.toLowerCase().includes(q)) {
        return false;
      }
      if (filterPeran && a.peran !== filterPeran) return false;
      if (filterStatus && a.status !== filterStatus) return false;
      return true;
    });
  }, [akunList, cari, filterPeran, filterStatus]);

  function bukaTambah() {
    setModeEdit(null);
    setFormNama("");
    setFormSurel("");
    setFormTelepon("");
    setFormPassword("");
    setFormPeran("petugas");
    setFormUnit(unitList[0] ? String(unitList[0].id) : "");
    setFormError(null);
    setModalTerbuka(true);
  }

  function bukaUbah(akun: AkunItem) {
    setModeEdit(akun);
    setFormNama(akun.nama);
    setFormSurel(akun.surel);
    setFormTelepon("");
    setFormPassword("");
    setFormPeran(akun.peran);
    setFormUnit(akun.idUnit ? String(akun.idUnit) : "");
    setFormError(null);
    setModalTerbuka(true);
  }

  async function toggleStatus(akun: AkunItem) {
    const statusBaru = akun.status === "aktif" ? "nonaktif" : "aktif";
    setMemprosesId(akun.id);
    try {
      const res = await fetch("/api/admin/akun", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_pengguna: akun.id, status_akun: statusBaru }),
      });
      if (res.ok) {
        setAkunList((prev) =>
          prev.map((a) => (a.id === akun.id ? { ...a, status: statusBaru } : a))
        );
        router.refresh();
      }
    } finally {
      setMemprosesId(null);
    }
  }

  async function handleSimpanModal(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!formNama.trim()) {
      setFormError("Nama wajib diisi.");
      return;
    }

    setSimpanMemproses(true);
    try {
      if (modeEdit) {
        const res = await fetch("/api/admin/akun", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id_pengguna: modeEdit.id,
            nama: formNama.trim(),
            peran: formPeran,
            id_unit_layanan: formUnit ? Number(formUnit) : null,
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.message || "Gagal memperbarui akun.");

        const namaUnitBaru =
          unitList.find((u) => String(u.id) === formUnit)?.nama || "—";
        setAkunList((prev) =>
          prev.map((a) =>
            a.id === modeEdit.id
              ? {
                  ...a,
                  nama: json.data.nama,
                  peran: json.data.peran,
                  idUnit: json.data.id_unit_layanan,
                  namaUnit: json.data.id_unit_layanan ? namaUnitBaru : "—",
                }
              : a
          )
        );
      } else {
        if (!formSurel.trim()) {
          setFormError("Surel wajib diisi.");
          setSimpanMemproses(false);
          return;
        }
        if (formPassword.length < 8) {
          setFormError("Kata sandi minimal 8 karakter.");
          setSimpanMemproses(false);
          return;
        }

        const res = await fetch("/api/admin/akun", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nama: formNama.trim(),
            surel: formSurel.trim(),
            nomor_telepon: formTelepon.trim() || null,
            password: formPassword,
            peran: formPeran,
            id_unit_layanan: formUnit ? Number(formUnit) : null,
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.message || "Gagal menambahkan akun.");

        const namaUnitBaru =
          unitList.find((u) => String(u.id) === formUnit)?.nama || "—";
        const baru: AkunItem = {
          id: json.data.id_pengguna,
          nama: json.data.nama,
          surel: json.data.surel,
          peran: json.data.peran,
          status: json.data.status_akun,
          idUnit: json.data.id_unit_layanan,
          namaUnit: json.data.id_unit_layanan ? namaUnitBaru : "—",
        };
        setAkunList((prev) => [...prev, baru]);
      }
      setModalTerbuka(false);
      router.refresh();
    } catch (err: any) {
      setFormError(err.message || "Terjadi kesalahan.");
    } finally {
      setSimpanMemproses(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-6 pt-8 pb-12 lg:px-[80px]">
      <h1 className="text-[32px] leading-[40px] font-extrabold text-[var(--teks-utama)]">
        Akun, unit &amp; moderasi
      </h1>

      <TabAdmin tabAktif="akun" />

      {/* Filter & Tombol Tambah */}
      <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-end">
        <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="cari-akun"
              className="text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
            >
              Cari
            </label>
            <input
              id="cari-akun"
              type="text"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Nama atau surel"
              className="h-[48px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 text-[16px] text-[var(--teks-utama)] placeholder:text-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="filter-peran"
              className="text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
            >
              Peran
            </label>
            <div className="relative">
              <select
                id="filter-peran"
                value={filterPeran}
                onChange={(e) => setFilterPeran(e.target.value)}
                className="h-[48px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] py-3 pl-4 pr-10 text-[16px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
              >
                <option value="">Semua peran</option>
                <option value="petugas">Petugas</option>
                <option value="pimpinan">Pimpinan</option>
                <option value="warga">Pelapor</option>
                <option value="administrator">Administrator</option>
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
              htmlFor="filter-status-akun"
              className="text-[16px] leading-[24px] font-semibold text-[var(--teks-utama)]"
            >
              Status
            </label>
            <div className="relative">
              <select
                id="filter-status-akun"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="h-[48px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] py-3 pl-4 pr-10 text-[16px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
              >
                <option value="">Semua status</option>
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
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
          Tambah akun petugas
        </button>
      </div>

      {/* Tabel Akun Pengguna */}
      <div className="w-full overflow-x-auto rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)]">
        <table className="w-full min-w-[960px] border-collapse text-left">
          <thead>
            <tr className="bg-[var(--bg-lembut)] text-[14px] leading-[20px] font-semibold text-[var(--teks-sekunder)]">
              <th className="h-12 border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Nama
              </th>
              <th className="h-12 w-[250px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Surel
              </th>
              <th className="h-12 w-[140px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Peran
              </th>
              <th className="h-12 w-[210px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Unit
              </th>
              <th className="h-12 w-[120px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
                Status
              </th>
              <th className="h-12 w-[210px] border-b border-[var(--garis-default)] px-4 py-3 font-semibold">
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
                  Tidak ada akun pengguna yang sesuai dengan filter.
                </td>
              </tr>
            ) : (
              tersaring.map((akun) => {
                const aktif = akun.status === "aktif";
                return (
                  <tr
                    key={akun.id}
                    className="bg-[var(--bg-permukaan)] transition-colors hover:bg-[var(--bg-halaman)]"
                  >
                    <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                      {akun.nama}
                    </td>
                    <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[15px] leading-[22px] text-[var(--teks-utama)]">
                      {akun.surel}
                    </td>
                    <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[16px] leading-[24px] text-[var(--teks-utama)]">
                      {LABEL_PERAN[akun.peran] || akun.peran}
                    </td>
                    <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3 text-[15px] leading-[22px] text-[var(--teks-utama)]">
                      {akun.namaUnit}
                    </td>
                    <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-[14px] leading-[20px] font-semibold ${
                          aktif
                            ? "bg-[var(--sla-aman-bg)] text-[var(--sla-aman-teks)]"
                            : "bg-[var(--bg-lembut)] text-[var(--teks-sekunder)]"
                        }`}
                      >
                        {aktif ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="h-12 border-b border-[var(--garis-default)] px-4 py-3">
                      <div className="flex items-center gap-1">
                        {aktif ? (
                          <>
                            <button
                              type="button"
                              onClick={() => bukaUbah(akun)}
                              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[16px] font-semibold text-[var(--brand-500)] hover:bg-[var(--bg-brand-lembut)]"
                            >
                              Ubah
                            </button>
                            <button
                              type="button"
                              disabled={memprosesId === akun.id}
                              onClick={() => toggleStatus(akun)}
                              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[16px] font-semibold text-[var(--brand-500)] hover:bg-[var(--bg-brand-lembut)] disabled:opacity-50"
                            >
                              Nonaktifkan
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={memprosesId === akun.id}
                            onClick={() => toggleStatus(akun)}
                            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[16px] font-semibold text-[var(--brand-500)] hover:bg-[var(--bg-brand-lembut)] disabled:opacity-50"
                          >
                            Aktifkan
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

      <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
        {tersaring.length === 0
          ? "Menampilkan 0 dari 0 akun"
          : `Menampilkan 1–${tersaring.length} dari ${tersaring.length} akun`}
      </p>

      {/* Modal Tambah / Ubah Akun */}
      {modalTerbuka && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <form
            onSubmit={handleSimpanModal}
            className="flex w-full max-w-[480px] flex-col gap-4 rounded-[12px] border border-[var(--garis-default)] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] leading-[28px] font-bold text-[var(--teks-utama)]">
                {modeEdit ? "Ubah akun pengguna" : "Tambah akun petugas"}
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
                Nama lengkap
              </label>
              <input
                type="text"
                value={formNama}
                onChange={(e) => setFormNama(e.target.value)}
                className="h-[44px] rounded-[10px] border border-[var(--garis-tegas)] px-3.5 text-[15px]"
              />
            </div>

            {!modeEdit && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                    Surel
                  </label>
                  <input
                    type="email"
                    value={formSurel}
                    onChange={(e) => setFormSurel(e.target.value)}
                    placeholder="petugas@sumedang.go.id"
                    className="h-[44px] rounded-[10px] border border-[var(--garis-tegas)] px-3.5 text-[15px]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                    Kata sandi awal (min. 8 karakter)
                  </label>
                  <input
                    type="password"
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    className="h-[44px] rounded-[10px] border border-[var(--garis-tegas)] px-3.5 text-[15px]"
                  />
                </div>
              </>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                  Peran
                </label>
                <select
                  value={formPeran}
                  onChange={(e) => setFormPeran(e.target.value)}
                  className="h-[44px] rounded-[10px] border border-[var(--garis-tegas)] bg-white px-3 text-[15px]"
                >
                  <option value="petugas">Petugas</option>
                  <option value="pimpinan">Pimpinan</option>
                  <option value="warga">Pelapor</option>
                  <option value="administrator">Administrator</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                  Unit layanan
                </label>
                <select
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  className="h-[44px] rounded-[10px] border border-[var(--garis-tegas)] bg-white px-3 text-[15px]"
                >
                  <option value="">Tidak terikat unit</option>
                  {unitList.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nama}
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
                disabled={simpanMemproses}
                className="h-[44px] cursor-pointer rounded-[10px] bg-[var(--brand-500)] px-5 text-[15px] font-semibold text-white hover:bg-[var(--brand-600)] disabled:opacity-60"
              >
                {simpanMemproses ? "Menyimpan…" : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
