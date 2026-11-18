"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "./Input";
import Peringatan from "./Peringatan";
import Tombol from "./Tombol";

export default function FormMasuk({ baruDaftar = false }) {
  const router = useRouter();
  const [error, setError] = useState(null);
  const [memproses, setMemproses] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setMemproses(true);

    const data = Object.fromEntries(new FormData(e.currentTarget));

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const hasil = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(hasil.message || "Surel atau kata sandi salah. Coba lagi.");
        return;
      }
      const peran = hasil.user?.peran;
      if (peran === "petugas") {
        router.push("/antreanVerifikasi");
      } else if (peran === "pimpinan") {
        router.push("/laporanTereskalasi");
      } else if (peran === "administrator") {
        router.push("/kategoriSla");
      } else {
        router.push("/laporanSaya");
      }
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
    } finally {
      setMemproses(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
      {error ? (
        <Peringatan judul="Gagal masuk" pesan={error} />
      ) : (
        baruDaftar && (
          <Peringatan
            jenis="sukses"
            judul="Sukses Daftar"
            pesan="Silahkan login menggunakan akun Anda"
          />
        )
      )}

      <Input
        id="email"
        type="email"
        label="Surel"
        placeholder="nama@contoh.com"
        autoComplete="email"
      />
      <Input
        id="password"
        type="password"
        label="Kata sandi"
        placeholder="Kata sandi"
        autoComplete="current-password"
      />

      <Tombol type="submit" className="w-full" disabled={memproses}>
        {memproses ? "Memproses…" : "Masuk"}
      </Tombol>
    </form>
  );
}
