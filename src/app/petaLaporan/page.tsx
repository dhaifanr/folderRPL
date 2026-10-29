import type { Metadata } from "next";
import { cookies } from "next/headers";
import { supabase } from "@/lib/supabase";
import PetaLaporanClient, {
  StatistikItem,
  CategoryBarItem,
  DistrictReportItem,
} from "./PetaLaporanClient";
import { TitikLaporan } from "@/components/PetaSebaran";

export const metadata: Metadata = {
  title: "Peta & Statistik Laporan · Tada! Tanggap Sumedang",
  description:
    "Sebaran laporan dan kinerja penanganan di Kabupaten Sumedang dari basis data publik.",
};

export const dynamic = "force-dynamic";

export default async function PetaLaporanPage() {
  // Ambil sesi pengguna dari cookie tada_session
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("tada_session");
  let isLoggedIn = false;
  let namaPengguna = "Warga";
  let peranPengguna = "Warga";
  if (sessionCookie?.value) {
    try {
      const sesi = JSON.parse(sessionCookie.value);
      if (sesi.id_pengguna || sesi.nama) {
        isLoggedIn = true;
        namaPengguna = sesi.nama || "Warga";
        peranPengguna =
          sesi.peran === "masyarakat" || sesi.peran === "warga"
            ? "Warga"
            : sesi.peran || "Warga";
      }
    } catch {
      // Abaikan jika gagal parse
    }
  }

  // Query Supabase untuk seluruh data laporan, wilayah, kategori, kepuasan, dan pengguna
  const [
    { data: laporanList },
    { data: katList },
    { data: wilList },
    { data: ratingList },
    { data: penggunaList },
  ] = await Promise.all([
    supabase
      .from("laporan")
      .select("*")
      .order("id_laporan", { ascending: false }),
    supabase.from("kategori_laporan").select("*"),
    supabase.from("wilayah").select("*"),
    supabase.from("penilaian_kepuasan").select("rating"),
    supabase.from("pengguna").select("id_pengguna, kategori_rentan"),
  ]);

  const laporans = laporanList || [];
  const kategoris = katList || [];
  const wilayahs = wilList || [];
  const ratings = ratingList || [];
  const penggunas = penggunaList || [];

  // Peta Kategori
  const katMap: Record<number, { nama: string; idInduk: number | null }> = {};
  kategoris.forEach((k) => {
    katMap[k.id_kategori] = {
      nama: k.nama_kategori,
      idInduk: k.id_kategori_induk,
    };
  });

  // Peta Wilayah
  const wilMap: Record<number, string> = {};
  wilayahs.forEach((w) => {
    wilMap[w.id_wilayah] = w.nama_wilayah;
  });

  // Peta Pengguna Rentan
  const rentanUserSet = new Set<number>();
  penggunas.forEach((p) => {
    if (p.kategori_rentan) rentanUserSet.add(p.id_pengguna);
  });

  // Format Titik Laporan untuk Peta
  const titikList: TitikLaporan[] = laporans.map((r) => {
    const kode = `#TDA-${String(r.id_laporan).padStart(4, "0")}`;
    const katInfo = katMap[r.id_kategori];
    const katNama = katInfo?.nama || "Infrastruktur";
    const wilNama = wilMap[r.id_wilayah] || "Sumedang";

    let statusLabel = "Menunggu Verifikasi";
    if (r.status === "diproses") statusLabel = "Diproses";
    else if (r.status === "ditangani") statusLabel = "Menunggu Konfirmasi";
    else if (r.status === "tereskalasi") statusLabel = "Tereskalasi";
    else if (r.status === "selesai") statusLabel = "Selesai";

    let slaTeks = "Sisa 2 hari";
    if (r.status === "selesai") {
      slaTeks = "Selesai";
    } else if (r.tenggat_sla) {
      const sisaMs = new Date(r.tenggat_sla).getTime() - Date.now();
      const sisaJam = Math.round(sisaMs / (1000 * 60 * 60));
      if (sisaJam < 0) {
        slaTeks = `Terlambat ${Math.abs(sisaJam)} jam`;
      } else if (sisaJam <= 24) {
        slaTeks = `Sisa ${Math.max(1, sisaJam)} jam`;
      } else {
        const sisaHari = Math.max(1, Math.round(sisaJam / 24));
        slaTeks = `Sisa ${sisaHari} hari`;
      }
    }

    return {
      id: String(r.id_laporan),
      kode,
      judul: r.judul,
      kategori: katNama,
      subkategori: katNama,
      kecamatan: wilNama,
      desa: r.alamat_deskriptif || wilNama,
      status: statusLabel,
      slaTeks,
      lat: Number(r.latitude) || -6.9328,
      lng: Number(r.longitude) || 107.7745,
      alamat: r.alamat_deskriptif || undefined,
    };
  });

  // 1. Agregat Statistik
  const totalLaporan = laporans.length;
  const selesaiCount = laporans.filter((r) => r.status === "selesai").length;
  const terlambatCount = laporans.filter(
    (r) =>
      r.status === "tereskalasi" ||
      (r.tenggat_sla &&
        new Date(r.tenggat_sla).getTime() < Date.now() &&
        r.status !== "selesai")
  ).length;

  let rataRating = "Belum ada penilaian";
  if (ratings.length > 0) {
    const sum = ratings.reduce((acc, curr) => acc + (curr.rating || 0), 0);
    const avg = (sum / ratings.length).toFixed(1).replace(".", ",");
    rataRating = `${avg} / 5 (${ratings.length} penilaian)`;
  }

  const statistics: StatistikItem[] = [
    { label: "Total laporan", value: String(totalLaporan) },
    { label: "Selesai", value: String(selesaiCount) },
    { label: "Pernah terlambat", value: String(terlambatCount) },
    { label: "Kepuasan warga", value: rataRating },
  ];

  // 2. Kategori Bar Chart Dinamis
  const katCountMap: Record<string, number> = {
    Jalan: 0,
    Penerangan: 0,
    Sampah: 0,
    Drainase: 0,
  };

  laporans.forEach((r) => {
    const kNama = (katMap[r.id_kategori]?.nama || "").toLowerCase();
    if (kNama.includes("jalan") || kNama.includes("jembatan")) {
      katCountMap["Jalan"]++;
    } else if (kNama.includes("terang") || kNama.includes("lampu")) {
      katCountMap["Penerangan"]++;
    } else if (kNama.includes("sampah") || kNama.includes("bersih")) {
      katCountMap["Sampah"]++;
    } else if (kNama.includes("air") || kNama.includes("drainase")) {
      katCountMap["Drainase"]++;
    } else {
      katCountMap["Jalan"]++;
    }
  });

  const maxKat = Math.max(...Object.values(katCountMap), 1);
  const categoryBars: CategoryBarItem[] = [
    {
      label: "Jalan",
      value: String(katCountMap["Jalan"]),
      heightPx: Math.max(16, Math.round((katCountMap["Jalan"] / maxKat) * 140)),
    },
    {
      label: "Penerangan",
      value: String(katCountMap["Penerangan"]),
      heightPx: Math.max(16, Math.round((katCountMap["Penerangan"] / maxKat) * 140)),
    },
    {
      label: "Sampah",
      value: String(katCountMap["Sampah"]),
      heightPx: Math.max(16, Math.round((katCountMap["Sampah"] / maxKat) * 140)),
    },
    {
      label: "Drainase",
      value: String(katCountMap["Drainase"]),
      heightPx: Math.max(16, Math.round((katCountMap["Drainase"] / maxKat) * 140)),
    },
  ];

  // 3. Laporan per Kecamatan Dinamis
  const districtMap: Record<string, { total: number; selesai: number }> = {};
  wilayahs.forEach((w) => {
    districtMap[w.nama_wilayah] = { total: 0, selesai: 0 };
  });

  laporans.forEach((r) => {
    const wilNama = wilMap[r.id_wilayah] || "Lainnya";
    if (!districtMap[wilNama]) {
      districtMap[wilNama] = { total: 0, selesai: 0 };
    }
    districtMap[wilNama].total++;
    if (r.status === "selesai") {
      districtMap[wilNama].selesai++;
    }
  });

  const districtReports: DistrictReportItem[] = Object.entries(districtMap).map(
    ([district, counts]) => ({
      district,
      total: String(counts.total),
      completed: String(counts.selesai),
    })
  );

  // 4. Kelompok Rentan
  const rentanCount = laporans.filter((r) => rentanUserSet.has(r.id_pelapor)).length;
  const persenRentan = totalLaporan > 0 ? Math.round((rentanCount / totalLaporan) * 100) : 0;

  return (
    <PetaLaporanClient
      initialTitikList={titikList}
      statistics={statistics}
      categoryBars={categoryBars}
      districtReports={districtReports}
      rentanCount={rentanCount}
      persenRentan={persenRentan}
      isLoggedIn={isLoggedIn}
      namaPengguna={namaPengguna}
      peranPengguna={peranPengguna}
    />
  );
}
