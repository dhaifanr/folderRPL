import { NextResponse } from "next/server";
import { supabase, getMasterData } from "@/lib/supabase";
import { invalidasiLaporan } from "@/lib/dataPublik";

const SLA_JAM_DEFAULT = {
  "Jalan Berlubang / Rusak": 24,
  "Jembatan Rusak": 72,
  "Lampu Jalan Mati": 48,
  "Sampah Menumpuk Liar": 24,
  "Drainase Tersumbat / Banjir": 24,
};

export async function POST(request) {
  try {
    const sessionCookie = request.cookies.get("tada_session");
    let idPelapor = null;

    if (sessionCookie?.value) {
      try {
        const session = JSON.parse(sessionCookie.value);
        if (session.id_pengguna) idPelapor = session.id_pengguna;
      } catch {
        // fallback
      }
    }

    if (!idPelapor) {
      return NextResponse.json(
        { message: "Sesi berakhir atau belum masuk. Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      judul,
      deskripsi,
      kategori,
      subkategori,
      kecamatan,
      desa,
      patokan,
      latitude = -6.9312,
      longitude = 107.7735,
      isAnonim = false,
      fotoUrl = null,
    } = body;

    const judulBersih = typeof judul === "string" ? judul.trim() : "";
    const deskripsiBersih = typeof deskripsi === "string" ? deskripsi.trim() : "";

    if (!judulBersih || !deskripsiBersih) {
      return NextResponse.json(
        { message: "Judul dan deskripsi laporan wajib diisi." },
        { status: 400 }
      );
    }

    if (!fotoUrl || typeof fotoUrl !== "string") {
      return NextResponse.json(
        { message: "Foto bukti kondisi lapangan wajib diunggah." },
        { status: 400 }
      );
    }

    if (!subkategori && !kategori) {
      return NextResponse.json(
        { message: "Kategori dan subkategori laporan wajib dipilih." },
        { status: 400 }
      );
    }

    // Ambil data master kategori & wilayah dari cache
    const { katList, wilList } = await getMasterData();

    // Cari ID Kategori dari master cache
    const targetKatKey = (subkategori || kategori || "Jalan").toLowerCase();
    const matchedKat = katList.find((k) =>
      k.nama_kategori.toLowerCase().includes(targetKatKey)
    );
    const idKategori = matchedKat?.id_kategori || 5;

    // Hitung SLA
    const batasJam =
      matchedKat?.batas_waktu_sla_jam ||
      SLA_JAM_DEFAULT[subkategori] ||
      24;
    const tenggatSla = new Date(Date.now() + batasJam * 60 * 60 * 1000).toISOString();

    // Cari ID Wilayah dari master cache
    const targetWilKey = (kecamatan || "Jatinangor").toLowerCase();
    const matchedWil = wilList.find((w) =>
      w.nama_wilayah.toLowerCase().includes(targetWilKey)
    );
    const idWilayah = matchedWil?.id_wilayah || 1;

    const alamatGabungan = [desa, patokan].filter(Boolean).join(", ") || "Kabupaten Sumedang";

    // Simpan ke database Supabase
    const { data: laporanBaru, error: errInsert } = await supabase
      .from("laporan")
      .insert({
        id_pelapor: idPelapor,
        id_kategori: idKategori,
        id_wilayah: idWilayah,
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        latitude: parseFloat(latitude) || -6.9312,
        longitude: parseFloat(longitude) || 107.7735,
        alamat_deskriptif: alamatGabungan.slice(0, 255),
        status: "menunggu_verifikasi",
        tenggat_sla: tenggatSla,
        is_anonim: Boolean(isAnonim),
      })
      .select("id_laporan, judul, tanggal_lapor")
      .single();

    if (errInsert) {
      console.error("[Buat Laporan] Supabase error:", errInsert.message);
      return NextResponse.json(
        { message: `Gagal menyimpan laporan ke database: ${errInsert.message}` },
        { status: 500 }
      );
    }

    const kodeLaporan = `#TDA-${String(laporanBaru.id_laporan).padStart(4, "0")}`;

    // Catat riwayat status awal, periode SLA awal, & lampiran foto secara paralel (Promise.all)
    const tasksAfterInsert = [
      supabase.from("riwayat_status").insert({
        id_laporan: laporanBaru.id_laporan,
        status_lama: null,
        status_baru: "menunggu_verifikasi",
        id_pelaku: idPelapor,
        catatan: "Laporan dibuat oleh pelapor.",
        is_publik: true,
      }),
      supabase.from("periode_sla").insert({
        id_laporan: laporanBaru.id_laporan,
        urutan_periode: 1,
        jenis_periode: "awal",
        waktu_mulai: laporanBaru.tanggal_lapor || new Date().toISOString(),
        durasi_sla_jam: batasJam,
        tenggat: tenggatSla,
      }),
    ];

    if (fotoUrl) {
      tasksAfterInsert.push(
        supabase.from("lampiran_laporan").insert({
          id_laporan: laporanBaru.id_laporan,
          jenis_lampiran: "bukti_awal",
          nama_berkas: "foto_laporan.jpg",
          path_berkas: fotoUrl,
          ukuran: 1024 * 50,
        })
      );
    }

    await Promise.all(tasksAfterInsert);
    invalidasiLaporan();

    return NextResponse.json(
      {
        success: true,
        id_laporan: laporanBaru.id_laporan,
        kode: kodeLaporan,
        message: "Laporan berhasil dikirim dan tersimpan di database.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Buat Laporan] Unexpected error:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server saat mengirim laporan." },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const hanyaSaya = url.searchParams.get("saya") === "true";
    const sessionCookie = request.cookies.get("tada_session");
    let idPelapor = null;

    if (sessionCookie?.value) {
      try {
        const session = JSON.parse(sessionCookie.value);
        if (session.id_pengguna) idPelapor = session.id_pengguna;
      } catch {
        // Abaikan
      }
    }

    // Ambil data laporan dari Supabase secara paralel dengan cache master data
    let query = supabase
      .from("laporan")
      .select(
        "id_laporan, id_kategori, id_wilayah, id_pelapor, id_petugas, judul, status, tenggat_sla, latitude, longitude, alamat_deskriptif"
      )
      .is("deleted_at", null)
      .order("id_laporan", { ascending: false });

    // HANYA filter pelapor jika diminta secara spesifik oleh halaman laporanSaya (?saya=true)
    if (hanyaSaya && idPelapor) {
      query = query.eq("id_pelapor", idPelapor);
    }

    const [{ data: laporanList, error }, { katMap, wilMap }] = await Promise.all([
      query,
      getMasterData(),
    ]);

    if (error) {
      console.error("[GET /api/laporan] Supabase error:", error.message);
      return NextResponse.json({ success: false, data: [] }, { status: 500 });
    }

    const formatted = (laporanList || []).map((row) => {
      const kode = `#TDA-${String(row.id_laporan).padStart(4, "0")}`;
      const katNama = katMap[row.id_kategori] || "Lainnya";
      const wilNama = wilMap[row.id_wilayah] || "Sumedang";

      let statusLabel = "Menunggu Verifikasi";
      if (row.status === "diproses") statusLabel = "Diproses";
      else if (row.status === "ditangani") statusLabel = "Menunggu Konfirmasi";
      else if (row.status === "tereskalasi") statusLabel = "Tereskalasi";
      else if (row.status === "selesai") statusLabel = "Selesai";
      else if (row.status === "ditolak") statusLabel = "Ditolak";

      let slaTipe = "aman";
      let slaTeks = "Sisa 2 hari";

      if (row.status === "selesai" || row.status === "ditolak") {
        slaTipe = "selesai";
        slaTeks = row.status === "ditolak" ? "Ditolak" : "Selesai";
      } else if (row.tenggat_sla) {
        const sisaMs = new Date(row.tenggat_sla).getTime() - Date.now();
        const sisaJam = Math.round(sisaMs / (1000 * 60 * 60));
        if (sisaJam < 0) {
          slaTipe = "terlambat";
          slaTeks = `Terlambat ${Math.abs(sisaJam)} jam`;
        } else if (sisaJam <= 24) {
          slaTipe = "mendekati";
          slaTeks = `Sisa ${Math.max(1, sisaJam)} jam`;
        } else {
          const sisaHari = Math.max(1, Math.round(sisaJam / 24));
          slaTipe = "aman";
          slaTeks = `Sisa ${sisaHari} hari`;
        }
      }

      return {
        id: String(row.id_laporan),
        kode,
        judul: row.judul,
        kategori: katNama,
        kecamatan: wilNama,
        status: statusLabel,
        slaTeks,
        slaTipe,
        lat: Number(row.latitude) || -6.9328,
        lng: Number(row.longitude) || 107.7745,
        alamat: row.alamat_deskriptif || undefined,
        penanggungJawab: row.id_petugas ? "Petugas Dinas" : "Belum ditugaskan",
        linkDetail: `/detailLaporan?id=${row.id_laporan}`,
      };
    });

    return NextResponse.json({ success: true, data: formatted });
  } catch (err) {
    console.error("[GET /api/laporan] Unexpected error:", err);
    return NextResponse.json({ success: false, data: [] }, { status: 500 });
  }
}

