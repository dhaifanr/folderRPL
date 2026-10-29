import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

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

    // Jika belum login atau sesi tamu, gunakan akun pertama atau default
    if (!idPelapor) {
      const { data: userFirst } = await supabase
        .from("pengguna")
        .select("id_pengguna")
        .limit(1)
        .maybeSingle();
      idPelapor = userFirst?.id_pengguna || 1;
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

    if (!judul || !deskripsi) {
      return NextResponse.json(
        { message: "Judul dan deskripsi laporan wajib diisi." },
        { status: 400 }
      );
    }

    // Cari ID Kategori dari tabel kategori_laporan
    let idKategori = 5; // Default subkategori
    const { data: katData } = await supabase
      .from("kategori_laporan")
      .select("id_kategori, batas_waktu_sla_jam")
      .ilike("nama_kategori", `%${subkategori || kategori || "Jalan"}%`)
      .limit(1)
      .maybeSingle();

    if (katData?.id_kategori) {
      idKategori = katData.id_kategori;
    }

    // Hitung SLA
    const batasJam =
      katData?.batas_waktu_sla_jam ||
      SLA_JAM_DEFAULT[subkategori] ||
      24;
    const tenggatSla = new Date(Date.now() + batasJam * 60 * 60 * 1000).toISOString();

    // Cari ID Wilayah
    let idWilayah = 1; // Default Jatinangor
    const { data: wilData } = await supabase
      .from("wilayah")
      .select("id_wilayah")
      .ilike("nama_wilayah", `%${kecamatan || "Jatinangor"}%`)
      .limit(1)
      .maybeSingle();

    if (wilData?.id_wilayah) {
      idWilayah = wilData.id_wilayah;
    }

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

    // Catat riwayat status awal
    await supabase.from("riwayat_status").insert({
      id_laporan: laporanBaru.id_laporan,
      status_lama: null,
      status_baru: "menunggu_verifikasi",
      catatan: "Laporan dibuat oleh pelapor.",
    });

    // Simpan lampiran foto jika ada
    if (fotoUrl) {
      await supabase.from("lampiran_laporan").insert({
        id_laporan: laporanBaru.id_laporan,
        jenis_lampiran: "bukti_awal",
        nama_berkas: "foto_laporan.jpg",
        path_berkas: fotoUrl,
        ukuran: 1024 * 50,
      });
    }

    return NextResponse.json({
      success: true,
      id_laporan: laporanBaru.id_laporan,
      kode: kodeLaporan,
      message: "Laporan berhasil dikirim dan tersimpan di database.",
    });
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

    // Ambil data laporan dari Supabase
    let query = supabase
      .from("laporan")
      .select("*")
      .order("id_laporan", { ascending: false });

    // HANYA filter pelapor jika diminta secara spesifik oleh halaman laporanSaya (?saya=true)
    if (hanyaSaya && idPelapor) {
      query = query.eq("id_pelapor", idPelapor);
    }

    let { data: laporanList, error } = await query;

    if (error) {
      console.error("[GET /api/laporan] Supabase error:", error.message);
      return NextResponse.json({ success: false, data: [] }, { status: 500 });
    }

    // Ambil kategori dan wilayah untuk label tampilan
    const { data: katList } = await supabase
      .from("kategori_laporan")
      .select("id_kategori, nama_kategori");
    const { data: wilList } = await supabase
      .from("wilayah")
      .select("id_wilayah, nama_wilayah");

    const katMap = {};
    katList?.forEach((k) => {
      katMap[k.id_kategori] = k.nama_kategori;
    });

    const wilMap = {};
    wilList?.forEach((w) => {
      wilMap[w.id_wilayah] = w.nama_wilayah;
    });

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

      if (row.status === "selesai") {
        slaTipe = "selesai";
        slaTeks = "Selesai";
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

