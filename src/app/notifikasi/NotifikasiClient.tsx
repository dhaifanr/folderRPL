"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export type NotifikasiItem = {
  id: number;
  idLaporan: number;
  judul: string;
  isi: string;
  waktu: string;
  sudahDibaca: boolean;
};

export default function NotifikasiClient({
  initialItems,
}: {
  initialItems: NotifikasiItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<NotifikasiItem[]>(initialItems);
  const [tab, setTab] = useState<"semua" | "belum">("semua");
  const [memprosesSemua, setMemprosesSemua] = useState(false);

  const jumlahBelumDibaca = useMemo(
    () => items.filter((i) => !i.sudahDibaca).length,
    [items]
  );

  const tampil = useMemo(
    () => (tab === "belum" ? items.filter((i) => !i.sudahDibaca) : items),
    [items, tab]
  );

  async function handleTandaiSemua() {
    if (jumlahBelumDibaca === 0 || memprosesSemua) return;
    setMemprosesSemua(true);
    try {
      const res = await fetch("/api/notifikasi", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tandai_semua: true }),
      });
      if (res.ok) {
        setItems((prev) => prev.map((i) => ({ ...i, sudahDibaca: true })));
        router.refresh();
      }
    } finally {
      setMemprosesSemua(false);
    }
  }

  async function handleBukaLaporan(item: NotifikasiItem) {
    if (!item.sudahDibaca) {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, sudahDibaca: true } : i))
      );
      fetch("/api/notifikasi", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_notifikasi: item.id }),
      }).catch(() => {});
    }
    router.push(`/detailLaporan?id=${item.idLaporan}`);
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-6 pt-8 pb-12 lg:px-[80px]">
      {/* Header Judul & Tombol Tandai Semua Dibaca */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-[32px] leading-[40px] font-extrabold text-[var(--teks-utama)]">
            Notifikasi
          </h1>
          <p className="text-[16px] leading-[24px] text-[var(--teks-sekunder)]">
            {jumlahBelumDibaca} belum dibaca
          </p>
        </div>

        <button
          type="button"
          disabled={jumlahBelumDibaca === 0 || memprosesSemua}
          onClick={handleTandaiSemua}
          className="flex h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] px-4 text-[16px] leading-[24px] font-semibold text-[var(--brand-500)] transition-colors hover:bg-white/70 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {memprosesSemua ? "Memproses…" : "Tandai semua dibaca"}
        </button>
      </div>

      {/* Tab Semua / Belum dibaca */}
      <div className="flex w-full border-b border-[var(--garis-default)]" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "semua"}
          onClick={() => setTab("semua")}
          className={`cursor-pointer px-4 py-3 text-[16px] leading-[24px] transition-colors ${
            tab === "semua"
              ? "border-b-[3px] border-[var(--brand-500)] font-semibold text-[var(--brand-500)]"
              : "font-medium text-[var(--teks-sekunder)] hover:text-[var(--teks-utama)]"
          }`}
        >
          Semua
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "belum"}
          onClick={() => setTab("belum")}
          className={`cursor-pointer px-4 py-3 text-[16px] leading-[24px] transition-colors ${
            tab === "belum"
              ? "border-b-[3px] border-[var(--brand-500)] font-semibold text-[var(--brand-500)]"
              : "font-medium text-[var(--teks-sekunder)] hover:text-[var(--teks-utama)]"
          }`}
        >
          Belum dibaca
        </button>
      </div>

      {/* Daftar Notifikasi */}
      <div className="flex w-full flex-col overflow-hidden rounded-[12px] border border-[var(--garis-default)] bg-[var(--bg-permukaan)] shadow-[var(--shadow-kartu)]">
        {tampil.length === 0 ? (
          <div className="px-6 py-14 text-center text-[15px] text-[var(--teks-sekunder)]">
            {tab === "belum"
              ? "Semua notifikasi sudah dibaca."
              : "Belum ada notifikasi untuk akun Anda."}
          </div>
        ) : (
          tampil.map((item) => (
            <div
              key={item.id}
              className={`flex flex-col items-start justify-between gap-4 border-b border-[var(--garis-default)] px-6 py-5 last:border-b-0 sm:flex-row sm:items-start ${
                item.sudahDibaca ? "bg-white" : "bg-[var(--bg-lembut)]"
              }`}
            >
              <div className="flex flex-1 items-start gap-4 min-w-0">
                <span
                  aria-hidden="true"
                  className={`mt-2 size-[10px] shrink-0 rounded-full ${
                    item.sudahDibaca ? "bg-slate-300" : "bg-[var(--brand-500)]"
                  }`}
                />
                <div className="flex flex-1 flex-col gap-1 min-w-0">
                  <p
                    className={`text-[16px] leading-[24px] text-[var(--teks-utama)] ${
                      item.sudahDibaca ? "font-medium" : "font-semibold"
                    }`}
                  >
                    {item.judul}
                  </p>
                  <p className="text-[16px] leading-[24px] text-[var(--teks-sekunder)]">
                    {item.isi}
                  </p>
                  <p className="text-[14px] leading-[20px] text-[var(--teks-sekunder)]">
                    {item.waktu}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleBukaLaporan(item)}
                className="flex h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] px-4 text-[16px] leading-[24px] font-semibold text-[var(--brand-500)] transition-colors hover:bg-[var(--bg-brand-lembut)] whitespace-nowrap"
              >
                Buka laporan
              </button>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
