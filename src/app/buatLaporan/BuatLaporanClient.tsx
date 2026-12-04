"use client";

import { useState, useId } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import HeaderWarga from "@/components/HeaderWarga";
import Tombol from "@/components/Tombol";
import PetaPicker from "@/components/PetaPicker";
import ModalPopUp from "@/components/ModalPopUp";
import AtmosphericGlow from "@/components/AtmosphericGlow";

export type KategoriTree = Record<
  string,
  {
    subkategori: { nama: string; slaJam: number }[];
    labelSingkat: string;
  }
>;

const KATEGORI_DATA_DEFAULT: KategoriTree = {
  "Infrastruktur Jalan & Jembatan": {
    labelSingkat: "Jalan & Jembatan",
    subkategori: [
      { nama: "Jalan Berlubang / Rusak", slaJam: 24 },
      { nama: "Jembatan Rusak", slaJam: 72 },
    ],
  },
  "Penerangan Jalan Umum": {
    labelSingkat: "Penerangan jalan",
    subkategori: [{ nama: "Lampu Jalan Mati", slaJam: 48 }],
  },
  "Kebersihan & Persampahan": {
    labelSingkat: "Kebersihan & sampah",
    subkategori: [{ nama: "Sampah Menumpuk Liar", slaJam: 24 }],
  },
  "Saluran Air & Drainase": {
    labelSingkat: "Saluran air & drainase",
    subkategori: [{ nama: "Drainase Tersumbat / Banjir", slaJam: 24 }],
  },
};

type Props = {
  namaPengguna?: string;
  peranPengguna?: string;
  kategoriData?: KategoriTree;
  wilayahList?: string[];
};

export default function BuatLaporanClient({
  namaPengguna = "Warga",
  peranPengguna = "Warga",
  kategoriData,
  wilayahList = ["Jatinangor", "Cimanggung", "Tanjungsari"],
}: Props) {
  const router = useRouter();

  const dataKategori =
    kategoriData && Object.keys(kategoriData).length > 0
      ? kategoriData
      : KATEGORI_DATA_DEFAULT;

  const defaultKatKey = Object.keys(dataKategori)[0] || "Infrastruktur Jalan & Jembatan";
  const defaultSubKey =
    dataKategori[defaultKatKey]?.subkategori[0]?.nama || "Jalan Berlubang / Rusak";

  // State Form
  const [kategori, setKategori] = useState(defaultKatKey);
  const [subkategori, setSubkategori] = useState(defaultSubKey);
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [kecamatan, setKecamatan] = useState(wilayahList[0] || "Jatinangor");
  const [desa, setDesa] = useState("");
  const [patokan, setPatokan] = useState("");
  const [coords, setCoords] = useState({ lat: -6.9312, lng: 107.7735 });
  const [isAnonim, setIsAnonim] = useState(false);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);

  // State Status Pengiriman
  const [memproses, setMemproses] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [suksesKode, setSuksesKode] = useState<string | null>(null);
  const [suksesId, setSuksesId] = useState<string | number | null>(null);

  // Subkategori aktif & SLA yang berlaku
  const subkategoriList = dataKategori[kategori]?.subkategori || [];
  const selectedSub = subkategoriList.find((s) => s.nama === subkategori) || subkategoriList[0];
  const slaJam = selectedSub?.slaJam || 24;
  const labelSingkat = dataKategori[kategori]?.labelSingkat || "Laporan";

  function handleKategoriChange(newKat: string) {
    setKategori(newKat);
    const newSubs = dataKategori[newKat]?.subkategori || [];
    if (newSubs.length > 0) {
      setSubkategori(newSubs[0].nama);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setErrorMsg("Format foto wajib JPG atau PNG.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Ukuran foto maksimal 5 MB.");
      return;
    }

    // Validasi magic-byte untuk memastikan isi berkas benar-benar JPG atau PNG
    const headerBuf = new Uint8Array(await file.slice(0, 8).arrayBuffer());
    const isJpeg = headerBuf[0] === 0xff && headerBuf[1] === 0xd8 && headerBuf[2] === 0xff;
    const isPng =
      headerBuf[0] === 0x89 &&
      headerBuf[1] === 0x50 &&
      headerBuf[2] === 0x4e &&
      headerBuf[3] === 0x47;
    if (!isJpeg && !isPng) {
      setErrorMsg("Isi berkas bukan gambar JPG/PNG yang valid.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      // Kompres gambar secara otomatis di sisi client (maks 1200px, JPEG 0.75) agar ringan saat dikirim & dimuat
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
            const compressed = canvas.toDataURL("image/jpeg", 0.75);
            setFotoPreview(compressed);
            return;
          }
        } catch {
          // Fallback ke dataUrl asli
        }
        setFotoPreview(dataUrl);
      };
      img.onerror = () => setFotoPreview(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!judul.trim()) {
      setErrorMsg("Harap masukkan judul laporan.");
      return;
    }
    if (!deskripsi.trim()) {
      setErrorMsg("Harap masukkan deskripsi kondisi masalah.");
      return;
    }

    setMemproses(true);

    try {
      const res = await fetch("/api/laporan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul,
          deskripsi,
          kategori,
          subkategori,
          kecamatan,
          desa,
          patokan,
          latitude: coords.lat,
          longitude: coords.lng,
          isAnonim,
          fotoUrl: fotoPreview,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok && !data.success) {
        setErrorMsg(data.message || "Gagal mengirim laporan. Coba lagi.");
        return;
      }

      setSuksesKode(data.kode || "#TDA-0026");
      if (data.id) setSuksesId(data.id);
    } catch {
      setErrorMsg("Tidak dapat terhubung ke server. Periksa koneksi Anda.");
    } finally {
      setMemproses(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <AtmosphericGlow />
      {/* Header Khusus Warga (WF-05 / WF-03) */}
      <HeaderWarga
        menuAktif="buatLaporan"
        nama={namaPengguna}
        peran={peranPengguna}
      />

      {/* Pop-up 2.2 · Laporan terkirim (Figma node 126:6433) */}
      <ModalPopUp
        terbuka={Boolean(suksesKode)}
        tipe="laporan_terkirim"
        onTutup={() => {
          setSuksesKode(null);
          router.push("/laporanSaya");
          router.refresh();
        }}
        onKonfirmasiUtama={() => {
          setSuksesKode(null);
          router.push("/laporanSaya");
          router.refresh();
        }}
      />

      {/* Konten Halaman Buat Laporan (node 71:4267) */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-[24px] px-6 pb-[48px] pt-[32px] lg:px-[80px]">
        {/* Breadcrumb Navigasi (node 71:4268) */}
        <nav
          aria-label="Navigasi rekam jejak"
          className="flex items-center gap-[8px] text-[14px] leading-[20px]"
        >
          <Link
            href="/laporanSaya"
            className="font-medium text-[var(--brand-500)] transition-colors hover:underline"
          >
            Laporan saya
          </Link>
          <span className="text-[var(--teks-sekunder)]">/</span>
          <span className="font-semibold text-[var(--teks-utama)]">
            Buat laporan
          </span>
        </nav>

        {/* Judul Halaman (node 71:4269) */}
        <h1 className="text-[32px] font-extrabold leading-[40px] text-[var(--teks-utama)]">
          Buat laporan
        </h1>

        {/* Grid 2 Kolom (node 71:4270) */}
        <div className="flex w-full flex-col items-start gap-[24px] lg:flex-row">
          {/* Kolom Kiri: Formulir Laporan (node 71:4271) */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-1 flex-col gap-[32px] w-full rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-6 sm:p-8 shadow-sm"
          >
            {errorMsg && (
              <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">
                <svg className="size-5 shrink-0 text-red-600" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
                </svg>
                <span>{errorMsg}</span>
              </div>
            )}

            {/* SEKSI 1: Jenis Masalah (node 71:4272) */}
            <section className="flex flex-col gap-[16px]">
              <h2 className="text-[18px] font-semibold leading-[28px] text-[var(--teks-utama)]">
                1. Jenis masalah
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Input Kategori */}
                <div className="flex flex-col gap-2">
                  <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                    Kategori <span className="text-red-500">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <select
                      value={kategori}
                      onChange={(e) => handleKategoriChange(e.target.value)}
                      className="h-[50px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] pl-4 pr-10 text-[15px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
                    >
                      {Object.keys(dataKategori).map((kat) => (
                        <option key={kat} value={kat}>
                          {kat}
                        </option>
                      ))}
                    </select>
                    <img
                      alt=""
                      aria-hidden="true"
                      src="/assets/ikon-chevron-bawah.svg"
                      className="pointer-events-none absolute right-4 size-5"
                    />
                  </div>
                </div>

                {/* Input Subkategori */}
                <div className="flex flex-col gap-2">
                  <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                    Subkategori <span className="text-red-500">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <select
                      value={subkategori}
                      onChange={(e) => setSubkategori(e.target.value)}
                      className="h-[50px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] pl-4 pr-10 text-[15px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
                    >
                      {subkategoriList.map((sub) => (
                        <option key={sub.nama} value={sub.nama}>
                          {sub.nama} (SLA {sub.slaJam} jam)
                        </option>
                      ))}
                    </select>
                    <img
                      alt=""
                      aria-hidden="true"
                      src="/assets/ikon-chevron-bawah.svg"
                      className="pointer-events-none absolute right-4 size-5"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* SEKSI 2: Detail Laporan (node 71:4277) */}
            <section className="flex flex-col gap-[16px] border-t border-[var(--garis-default)] pt-[24px]">
              <h2 className="text-[18px] font-semibold leading-[28px] text-[var(--teks-utama)]">
                2. Detail
              </h2>

              {/* Judul Laporan */}
              <div className="flex flex-col gap-2">
                <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                  Judul laporan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Contoh: Jembatan Rusak di Desa Cikeruh"
                  maxLength={150}
                  className="h-[50px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 text-[15px] text-[var(--teks-utama)] placeholder-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none"
                />
              </div>

              {/* Deskripsi Masalah */}
              <div className="flex flex-col gap-2">
                <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                  Deskripsi masalah <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Jelaskan kondisi kerusakan atau masalah secara rinci agar petugas dapat segera melakukan penanganan..."
                  className="w-full rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] p-4 text-[15px] text-[var(--teks-utama)] placeholder-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none"
                />
              </div>
            </section>

            {/* SEKSI 3: Lokasi (node 71:4281) */}
            <section className="flex flex-col gap-[16px] border-t border-[var(--garis-default)] pt-[24px]">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-semibold leading-[28px] text-[var(--teks-utama)]">
                  3. Lokasi
                </h2>
                <span className="text-xs text-[var(--teks-sekunder)]">
                  Geser pin atau klik pada peta untuk menentukan koordinat nyata
                </span>
              </div>

              {/* Peta Interaktif Real OpenStreetMap */}
              <PetaPicker
                lat={coords.lat}
                lng={coords.lng}
                kecamatan={kecamatan}
                onChange={setCoords}
                className="h-[280px] w-full"
              />

              {/* Baris Input Kecamatan & Desa (node 71:4285) */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                    Kecamatan <span className="text-red-500">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <select
                      value={kecamatan}
                      onChange={(e) => setKecamatan(e.target.value)}
                      className="h-[50px] w-full appearance-none rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] pl-4 pr-10 text-[15px] text-[var(--teks-utama)] focus:border-[var(--brand-500)] focus:outline-none"
                    >
                      {wilayahList.map((wil) => (
                        <option key={wil} value={wil}>
                          {wil}
                        </option>
                      ))}
                    </select>
                    <img
                      alt=""
                      aria-hidden="true"
                      src="/assets/ikon-chevron-bawah.svg"
                      className="pointer-events-none absolute right-4 size-5"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                    Desa / Kelurahan
                  </label>
                  <input
                    type="text"
                    value={desa}
                    onChange={(e) => setDesa(e.target.value)}
                    placeholder="Contoh: Desa Cikeruh"
                    className="h-[50px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 text-[15px] text-[var(--teks-utama)] placeholder-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none"
                  />
                </div>
              </div>

              {/* Input Patokan / Alamat Deskriptif (node 71:4288) */}
              <div className="flex flex-col gap-2">
                <label className="text-[14px] font-semibold text-[var(--teks-utama)]">
                  Patokan / Detail Alamat
                </label>
                <input
                  type="text"
                  value={patokan}
                  onChange={(e) => setPatokan(e.target.value)}
                  placeholder="Contoh: Depan minimarket, dekat pertigaan jalan utama"
                  className="h-[50px] w-full rounded-[10px] border border-[var(--garis-tegas)] bg-[var(--bg-permukaan)] px-4 text-[15px] text-[var(--teks-utama)] placeholder-[var(--teks-samar)] focus:border-[var(--brand-500)] focus:outline-none"
                />
              </div>
            </section>

            {/* SEKSI 4: Foto Bukti & Anonim (node 71:4289) */}
            <section className="flex flex-col gap-[16px] border-t border-[var(--garis-default)] pt-[24px]">
              <h2 className="text-[18px] font-semibold leading-[28px] text-[var(--teks-utama)]">
                4. Foto
              </h2>

              {/* Area Unggah Foto (node 71:4291) */}
              <label className="flex h-[180px] w-full cursor-pointer flex-col items-center justify-center rounded-[10px] border-2 border-dashed border-[var(--garis-default)] bg-slate-50/60 p-4 transition-colors hover:bg-slate-50 relative overflow-hidden">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {fotoPreview ? (
                  <div className="relative size-full flex items-center justify-center">
                    <img
                      src={fotoPreview}
                      alt="Preview Foto Bukti"
                      className="max-h-full max-w-full object-contain rounded-md"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFotoPreview(null);
                      }}
                      className="absolute top-2 right-2 rounded-full bg-red-600 p-1.5 text-white shadow-md hover:bg-red-700"
                    >
                      <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-center">
                    <img
                      alt=""
                      src="/assets/icon-image.svg"
                      className="size-8 text-[var(--teks-sekunder)] opacity-70"
                    />
                    <p className="text-[14px] font-semibold text-[var(--teks-utama)]">
                      Klik atau seret foto bukti ke sini
                    </p>
                    <p className="text-[12px] text-[var(--teks-sekunder)]">
                      Maksimal 5 MB · Format JPG, PNG, atau WebP
                    </p>
                  </div>
                )}
              </label>

              {/* Checkbox Anonim (node 71:4292) */}
              <label className="flex items-start gap-3 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={isAnonim}
                  onChange={(e) => setIsAnonim(e.target.checked)}
                  className="size-5 rounded border-[var(--garis-tegas)] text-[var(--brand-500)] focus:ring-[var(--brand-500)] mt-0.5"
                />
                <div className="flex flex-col">
                  <span className="text-[14px] font-semibold text-[var(--teks-utama)]">
                    Sembunyikan identitas saya dari publik (Anonim)
                  </span>
                  <span className="text-[12px] text-[var(--teks-sekunder)]">
                    Nama Anda tidak akan ditampilkan di halaman peta dan detail laporan publik.
                  </span>
                </div>
              </label>
            </section>

            {/* Tombol Aksi (node 71:4293) */}
            <div className="flex items-center justify-end gap-3 border-t border-[var(--garis-default)] pt-6">
              <Tombol
                href="/laporanSaya"
                varian="sekunder"
                ukuran="md"
              >
                Batal
              </Tombol>
              <Tombol
                type="submit"
                varian="utama"
                ukuran="md"
                disabled={memproses}
              >
                {memproses ? "Mengirim Laporan…" : "Kirim laporan"}
              </Tombol>
            </div>
          </form>

          {/* Kolom Kanan: Sidebar Informasi (node 71:4296) */}
          <aside className="flex w-full flex-col gap-[16px] lg:w-[400px] shrink-0">
            {/* Kartu 1: Batas waktu penanganan (node 71:4297) */}
            <div className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Batas waktu penanganan
              </h2>

              {/* Badge Pill SLA */}
              <div className="inline-flex w-fit items-center rounded-full bg-blue-100 px-3 py-1 text-[14px] font-semibold text-blue-800">
                {slaJam} jam
              </div>

              <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                {labelSingkat} ditangani paling lambat {slaJam} jam sejak laporan dikirim. Batas waktu mengikuti subkategori.
              </p>
            </div>

            {/* Kartu 2: Setelah laporan dikirim (node 71:4302) */}
            <div className="flex w-full flex-col gap-[12px] rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] p-[24px] shadow-sm">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[var(--teks-utama)]">
                Setelah laporan dikirim
              </h2>

              <ul className="flex flex-col gap-3 text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                <li className="flex items-start gap-2">
                  <span className="font-semibold text-[var(--teks-utama)]">1.</span>
                  <span>Koordinator kecamatan memverifikasi laporan.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-semibold text-[var(--teks-utama)]">2.</span>
                  <span>Laporan diteruskan ke petugas penanggung jawab.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-semibold text-[var(--teks-utama)]">3.</span>
                  <span>Petugas mengunggah foto bukti hasil penanganan.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-semibold text-[var(--teks-utama)]">4.</span>
                  <span>Kamu mengonfirmasi hasil, lalu laporan selesai.</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

