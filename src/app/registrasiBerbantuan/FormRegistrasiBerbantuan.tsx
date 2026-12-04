"use client";

import { useRef, useState } from "react";
import InputJs from "@/components/Input";
import Peringatan from "@/components/Peringatan";
import PopUpBerhasil from "@/components/petugas/PopUpBerhasil";
import Tombol from "@/components/Tombol";

// Input.js tidak punya tipe; semua prop sisanya diteruskan ke <input>/<select>
const Input = InputJs as unknown as React.ComponentType<
  {
    id: string;
    label: string;
    placeholder?: string;
    tipe?: "teks" | "pilihan";
    wajib?: boolean;
    bantuan?: string;
    opsi?: { value: string; label: string }[];
  } & React.InputHTMLAttributes<HTMLInputElement>
>;

const OPSI_RENTAN = [
  { value: "lansia", label: "Lansia (60+)" },
  { value: "ibu_hamil", label: "Ibu hamil" },
  { value: "anak", label: "Anak-anak" },
  { value: "disabilitas", label: "Penyandang disabilitas" },
];

export default function FormRegistrasiBerbantuan() {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [berhasil, setBerhasil] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;

    if (!data.persetujuan) {
      setError("Centang persetujuan warga sebelum membuat akun.");
      return;
    }
    if (data.password.length < 8) {
      setError("Kata sandi sementara minimal 8 karakter.");
      return;
    }

    setMemproses(true);
    try {
      // Endpoint yang sama dengan pendaftaran mandiri: peran selalu dipaksa "warga"
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: data.nama,
          email: data.email,
          telepon: data.telepon,
          password: data.password,
          kategoriRentan: data.kategoriRentan,
        }),
      });
      const hasil = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(hasil.message || "Akun belum bisa dibuat. Periksa data lalu coba lagi.");
        return;
      }
      setBerhasil(true);
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
    } finally {
      setMemproses(false);
    }
  }

  function tutupPopUp() {
    setBerhasil(false);
    formRef.current?.reset();
  }

  return (
    <>
      <form ref={formRef} onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
        {error && <Peringatan judul="Gagal membuat akun" pesan={error} />}

        <Input id="nama" label="Nama lengkap warga" placeholder="Sesuai KTP" autoComplete="off" maxLength={100} />
        <Input
          id="email"
          type="email"
          label="Surel warga"
          placeholder="nama@contoh.com"
          autoComplete="off"
          maxLength={100}
        />
        <Input
          id="telepon"
          type="tel"
          label="Nomor telepon warga"
          placeholder="08xxxxxxxxxx"
          autoComplete="off"
          inputMode="numeric"
          pattern="08[0-9]{8,11}"
          title="Nomor diawali 08, 10–13 digit"
        />
        <Input
          id="password"
          type="text"
          label="Kata sandi sementara"
          placeholder="Minimal 8 karakter"
          autoComplete="off"
          minLength={8}
        />
        <Input
          id="kategoriRentan"
          tipe="pilihan"
          label="Kategori rentan (opsional)"
          wajib={false}
          placeholder="Tidak termasuk"
          opsi={OPSI_RENTAN}
        />

        <label className="flex cursor-pointer items-center gap-3 py-2.5 text-base leading-6 text-teks-utama">
          <input
            type="checkbox"
            name="persetujuan"
            value="ya"
            className="size-6 shrink-0 cursor-pointer rounded-sudut-sm accent-aksi-utama"
          />
          Warga menyetujui pendaftaran dibantu petugas
        </label>

        <Tombol type="submit" className="w-full" disabled={memproses}>
          {memproses ? "Memproses…" : "Buat akun warga"}
        </Tombol>
      </form>

      {berhasil && <PopUpBerhasil judul="Berhasil Melakukan Registrasi Bantuan" onTutup={tutupPopUp} />}
    </>
  );
}
