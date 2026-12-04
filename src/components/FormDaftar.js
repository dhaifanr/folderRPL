"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "./Input";
import Peringatan from "./Peringatan";
import Tombol from "./Tombol";

const OPSI_RENTAN = [
  { value: "lansia", label: "Lansia (60+)" },
  { value: "ibu_hamil", label: "Ibu hamil" },
  { value: "anak", label: "Anak-anak" },
  { value: "disabilitas", label: "Penyandang disabilitas" },
];

export default function FormDaftar() {
  const router = useRouter();
  const [error, setError] = useState(null);
  const [memproses, setMemproses] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    const data = Object.fromEntries(new FormData(e.currentTarget));

    if (data.password.length < 8) {
      setError("Kata sandi minimal 8 karakter. Tambah panjang kata sandi lalu coba lagi.");
      return;
    }
    if (data.password !== data.konfirmasiPassword) {
      setError("Kata sandi dan ulangi kata sandi tidak sama. Ketik ulang keduanya.");
      return;
    }

    setMemproses(true);
    try {
      const payload = { ...data };
      delete payload.konfirmasiPassword;
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const hasil = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(hasil.message || "Akun belum bisa dibuat. Periksa data lalu coba lagi.");
        return;
      }
      router.push("/login?daftar=sukses");
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
    } finally {
      setMemproses(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
      {error && <Peringatan judul="Gagal mendaftar" pesan={error} />}

      <Input
        id="nama"
        label="Nama lengkap"
        placeholder="Sesuai KTP"
        autoComplete="name"
      />
      <Input
        id="email"
        type="email"
        label="Surel"
        placeholder="nama@contoh.com"
        autoComplete="email"
      />
      <Input
        id="telepon"
        type="tel"
        label="Nomor telepon"
        placeholder="08xxxxxxxxxx"
        autoComplete="tel"
        inputMode="numeric"
        pattern="08[0-9]{8,11}"
        title="Nomor diawali 08, 10–13 digit"
      />
      <Input
        id="password"
        type="password"
        label="Kata sandi"
        placeholder="Minimal 8 karakter"
        autoComplete="new-password"
        minLength={8}
      />
      <Input
        id="konfirmasiPassword"
        type="password"
        label="Ulangi kata sandi"
        placeholder="Ketik ulang kata sandi"
        autoComplete="new-password"
      />
      <Input
        id="kategoriRentan"
        tipe="pilihan"
        label="Kategori rentan (opsional)"
        wajib={false}
        placeholder="Tidak termasuk"
        opsi={OPSI_RENTAN}
      />
      <p className="text-sm leading-5 text-teks-sekunder">
        Pilih jika kamu lansia (60+), ibu hamil, anak-anak, atau penyandang
        disabilitas. Data ini hanya ditampilkan sebagai angka agregat.
      </p>

      <Tombol type="submit" className="w-full" disabled={memproses}>
        {memproses ? "Memproses…" : "Daftar"}
      </Tombol>
    </form>
  );
}
