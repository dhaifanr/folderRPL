"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Peringatan from "@/components/Peringatan";
import PopUpBerhasil from "@/components/petugas/PopUpBerhasil";
import Tombol from "@/components/Tombol";

type Props = {
  idLaporan: number;
  unitList: { id: number; nama: string }[];
  petugasList: { id: number; nama: string; idUnit: number }[];
};

const KELAS_FIELD =
  "w-full rounded-sudut-md border border-garis-tegas bg-bg-permukaan px-4 py-3 text-base leading-6 text-teks-utama outline-none placeholder:text-teks-samar focus:border-aksi-utama focus:ring-2 focus:ring-aksi-utama/30";

async function kirim(body: Record<string, unknown>) {
  const res = await fetch("/api/petugas/verifikasi", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const hasil = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(hasil.message || "Gagal memproses laporan. Coba lagi.");
  return hasil;
}

export default function PanelVerifikasi({ idLaporan, unitList, petugasList }: Props) {
  const router = useRouter();
  const [idUnit, setIdUnit] = useState("");
  const [idPetugas, setIdPetugas] = useState("");
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [dialogTolak, setDialogTolak] = useState(false);
  const [berhasil, setBerhasil] = useState<{ unit: string; petugas: string } | null>(null);

  const petugasUnit = petugasList.filter((p) => String(p.idUnit) === idUnit);

  async function handleTerima(e: React.FormEvent) {
    e.preventDefault();
    if (!idUnit || !idPetugas) {
      setError("Pilih unit layanan dan petugas penanggung jawab terlebih dahulu.");
      return;
    }
    setError(null);
    setMemproses(true);
    try {
      await kirim({
        id_laporan: idLaporan,
        tindakan: "terima",
        id_unit_layanan: Number(idUnit),
        id_petugas: Number(idPetugas),
        catatan,
      });
      setBerhasil({
        unit: unitList.find((u) => String(u.id) === idUnit)?.nama ?? "",
        petugas: petugasList.find((p) => String(p.id) === idPetugas)?.nama ?? "",
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setMemproses(false);
    }
  }

  function kembaliKeAntrean() {
    router.push("/antreanVerifikasi");
    router.refresh();
  }

  return (
    <>
      <form
        onSubmit={handleTerima}
        className="flex w-full flex-col gap-3 rounded-sudut-lg border-2 border-aksi-utama bg-bg-permukaan p-6 shadow-kartu"
      >
        <h2 className="text-lg leading-[26px] font-semibold text-teks-utama">Verifikasi dan disposisi</h2>
        <p className="text-sm leading-5 text-teks-sekunder">
          Periksa kelengkapan laporan. Jika valid, pilih unit dan petugas penanggung jawab.
        </p>

        {error && <Peringatan judul="Belum bisa diproses" pesan={error} />}

        <Pilihan
          id="unit-layanan"
          label="Unit layanan"
          placeholder="Pilih unit layanan"
          value={idUnit}
          onChange={(v) => {
            setIdUnit(v);
            setIdPetugas("");
          }}
          opsi={unitList.map((u) => ({ value: String(u.id), label: u.nama }))}
        />
        <Pilihan
          id="petugas"
          label="Petugas penanggung jawab"
          placeholder={
            idUnit && petugasUnit.length === 0 ? "Belum ada petugas di unit ini" : "Pilih petugas di unit ini"
          }
          value={idPetugas}
          onChange={setIdPetugas}
          disabled={!idUnit || petugasUnit.length === 0}
          opsi={petugasUnit.map((p) => ({ value: String(p.id), label: p.nama }))}
        />

        <div className="flex flex-col gap-2">
          <label htmlFor="catatan" className="text-base leading-6 font-semibold text-teks-utama">
            Catatan untuk petugas (opsional)
          </label>
          <textarea
            id="catatan"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            maxLength={150}
            placeholder="Contoh: titik sumbatan di dekat gorong-gorong"
            className={`${KELAS_FIELD} h-[120px] resize-none`}
          />
        </div>

        <Tombol type="submit" className="w-full" disabled={memproses}>
          {memproses ? "Memproses…" : "Terima dan tugaskan"}
        </Tombol>
        <Tombol
          varian="bahaya"
          className="w-full bg-aksi-bahaya! hover:bg-red-900!"
          disabled={memproses}
          onClick={() => setDialogTolak(true)}
        >
          Tolak laporan
        </Tombol>
      </form>

      {dialogTolak && (
        <DialogTolak
          idLaporan={idLaporan}
          onBatal={() => setDialogTolak(false)}
          onSelesai={kembaliKeAntrean}
        />
      )}

      {berhasil && (
        <PopUpBerhasil
          judul="Berhasil Menerima dan Menugaskan!"
          pesan={
            <>
              Kepada Unit Layanan: <span className="font-medium">{berhasil.unit}</span> dan Petugas:{" "}
              <span className="font-medium">{berhasil.petugas}</span>
            </>
          }
          onTutup={kembaliKeAntrean}
        />
      )}
    </>
  );
}

type PilihanProps = {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  opsi: { value: string; label: string }[];
  disabled?: boolean;
};

function Pilihan({ id, label, placeholder, value, onChange, opsi, disabled }: PilihanProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="flex gap-1 text-base leading-6 font-semibold text-teks-utama">
        {label}
        <span className="text-teks-bahaya">*</span>
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={`${KELAS_FIELD} cursor-pointer appearance-none pr-11 disabled:cursor-not-allowed disabled:bg-bg-lembut ${
            value ? "" : "text-teks-samar"
          }`}
        >
          <option value="">{placeholder}</option>
          {opsi.map((o) => (
            <option key={o.value} value={o.value} className="text-teks-utama">
              {o.label}
            </option>
          ))}
        </select>
        <img
          alt=""
          src="/assets/petugas/ikon-chevron-bawah.svg"
          width={20}
          height={20}
          className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
        />
      </div>
    </div>
  );
}

type DialogTolakProps = {
  idLaporan: number;
  onBatal: () => void;
  onSelesai: () => void;
};

/** Dialog 3.3 · Tolak laporan (komponen Figma "Dialog Konfirmasi", node 71:4684). */
function DialogTolak({ idLaporan, onBatal, onSelesai }: DialogTolakProps) {
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => e.key === "Escape" && !memproses && onBatal();
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [onBatal, memproses]);

  async function handleTolak(e: React.FormEvent) {
    e.preventDefault();
    if (!alasan.trim()) {
      setError("Tulis alasan penolakan agar pelapor tahu apa yang perlu diperbaiki.");
      return;
    }
    setError(null);
    setMemproses(true);
    try {
      await kirim({ id_laporan: idLaporan, tindakan: "tolak", alasan: alasan.trim() });
      onSelesai();
    } catch (err) {
      setError((err as Error).message);
      setMemproses(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-teks-utama/40 p-4">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-tolak"
        onSubmit={handleTolak}
        className="flex w-full max-w-[480px] flex-col gap-4 rounded-2xl bg-bg-permukaan p-6 shadow-melayang"
      >
        <div className="flex items-start gap-3">
          <h2 id="judul-tolak" className="flex-1 text-xl leading-7 font-bold text-teks-utama">
            Tolak laporan ini?
          </h2>
          <button
            type="button"
            onClick={onBatal}
            aria-label="Tutup dialog"
            className="flex size-11 shrink-0 items-center justify-center rounded-sudut-md hover:bg-bg-lembut"
          >
            <img alt="" src="/assets/petugas/ikon-tutup-dialog.svg" width={20} height={20} />
          </button>
        </div>
        <p className="text-base leading-6 text-teks-sekunder">
          Pelapor akan menerima notifikasi beserta alasan penolakan. Laporan yang ditolak tidak bisa
          dibuka lagi.
        </p>

        <div className="flex flex-col gap-2">
          <label htmlFor="alasan-tolak" className="flex gap-1 text-base leading-6 font-semibold text-teks-utama">
            Alasan penolakan <span className="text-teks-bahaya">*</span>
          </label>
          <textarea
            id="alasan-tolak"
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            maxLength={255}
            autoFocus
            aria-describedby="bantuan-tolak"
            placeholder="Contoh: lokasi di luar wilayah Kabupaten Sumedang"
            className={`${KELAS_FIELD} h-[120px] resize-none`}
          />
          <p id="bantuan-tolak" className={`text-sm leading-5 ${error ? "text-teks-bahaya" : "text-teks-sekunder"}`}>
            {error ?? "Alasan dikirim ke pelapor."}
          </p>
        </div>

        <div className="flex justify-end gap-3">
          <Tombol varian="sekunder" onClick={onBatal} disabled={memproses}>
            Batal
          </Tombol>
          <Tombol
            type="submit"
            varian="bahaya"
            className="bg-aksi-bahaya! hover:bg-red-900!"
            disabled={memproses}
          >
            {memproses ? "Memproses…" : "Ya, tolak laporan"}
          </Tombol>
        </div>
      </form>
    </div>
  );
}
