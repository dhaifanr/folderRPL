import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { invalidasiLaporan } from "@/lib/dataPublik";
import { kodeLaporan } from "@/lib/laporan";

export async function POST(request) {
  try {
    const sessionCookie = request.cookies.get("tada_session");
    let idPengguna = null;
    if (sessionCookie?.value) {
      try {
        const session = JSON.parse(sessionCookie.value);
        if (session.id_pengguna) idPengguna = Number(session.id_pengguna);
      } catch {
        // Abaikan
      }
    }

    if (!idPengguna) {
      return NextResponse.json(
        { message: "Sesi berakhir. Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const id_laporan = body.id_laporan || body.idLaporan;
    const tindakan = body.tindakan;
    const alasan_penolakan = body.alasan_penolakan || body.alasan;

    if (!id_laporan || !["setuju", "tolak", "reopen"].includes(tindakan)) {
      return NextResponse.json(
        { message: "ID laporan dan tindakan yang valid wajib disertakan." },
        { status: 400 }
      );
    }

    if ((tindakan === "tolak" || tindakan === "reopen") && (!alasan_penolakan || !String(alasan_penolakan).trim())) {
      return NextResponse.json(
        { message: "Alasan wajib diisi jika hasil tidak sesuai atau ingin dibuka kembali." },
        { status: 400 }
      );
    }

    const numericId = parseInt(String(id_laporan).replace(/\D/g, ""), 10);
    if (isNaN(numericId) || numericId <= 0) {
      return NextResponse.json({ message: "ID laporan tidak valid." }, { status: 400 });
    }

    const { data: laporan, error: errLap } = await supabase
      .from("laporan")
      .select("id_laporan, id_pelapor, id_petugas, id_kategori, judul, status, tenggat_konfirmasi, selesai_otomatis")
      .eq("id_laporan", numericId)
      .is("deleted_at", null)
      .maybeSingle();

    // Fallback jika kolom FR-017 belum dimigrasi
    let lapData = laporan;
    if (errLap && (errLap.message?.includes("tenggat_konfirmasi") || errLap.message?.includes("selesai_otomatis") || errLap.message?.includes("schema cache"))) {
      const fb = await supabase
        .from("laporan")
        .select("id_laporan, id_pelapor, id_petugas, id_kategori, judul, status")
        .eq("id_laporan", numericId)
        .is("deleted_at", null)
        .maybeSingle();
      lapData = fb.data ? { ...fb.data, tenggat_konfirmasi: null, selesai_otomatis: false } : null;
    }

    if (!lapData) {
      return NextResponse.json({ message: "Laporan tidak ditemukan." }, { status: 404 });
    }

    if (lapData.id_pelapor !== idPengguna) {
      return NextResponse.json(
        { message: "Anda tidak berhak mengonfirmasi laporan milik pelapor lain." },
        { status: 403 }
      );
    }

    const sekarangIso = new Date().toISOString();
    const kode = kodeLaporan(numericId);

    // FR-017 / TC-045: Buka kembali (reopen) dalam 3 hari setelah selesai otomatis
    if (tindakan === "reopen") {
      if (lapData.status !== "selesai" || !lapData.selesai_otomatis) {
        return NextResponse.json(
          { message: "Hanya laporan yang selesai otomatis oleh sistem yang dapat dibuka kembali." },
          { status: 409 }
        );
      }

      const { data: riwayatOtomatis } = await supabase
        .from("riwayat_status")
        .select("waktu_perubahan")
        .eq("id_laporan", numericId)
        .eq("status_baru", "selesai")
        .order("waktu_perubahan", { ascending: false })
        .limit(1)
        .maybeSingle();

      const batasReopenMs = 3 * 24 * 60 * 60 * 1000;
      if (
        riwayatOtomatis?.waktu_perubahan &&
        Date.now() - new Date(riwayatOtomatis.waktu_perubahan).getTime() > batasReopenMs
      ) {
        return NextResponse.json(
          { message: "Batas waktu buka kembali (3 hari setelah selesai otomatis) telah berakhir." },
          { status: 409 }
        );
      }

      const tenggatBaruIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      const { data: periodeTerakhir } = await supabase
        .from("periode_sla")
        .select("urutan_periode")
        .eq("id_laporan", numericId)
        .order("urutan_periode", { ascending: false })
        .limit(1)
        .maybeSingle();

      const urutanBaru = (periodeTerakhir?.urutan_periode || 1) + 1;

      await Promise.all([
        supabase
          .from("laporan")
          .update({
            status: "diproses",
            tenggat_sla: tenggatBaruIso,
            tenggat_konfirmasi: null,
            selesai_otomatis: false,
          })
          .eq("id_laporan", numericId),
        supabase.from("riwayat_status").insert({
          id_laporan: numericId,
          status_lama: "selesai",
          status_baru: "diproses",
          id_pelaku: idPengguna,
          catatan: `Laporan dibuka kembali oleh pelapor: ${String(alasan_penolakan).trim()}`,
          is_publik: true,
        }),
        supabase.from("periode_sla").insert({
          id_laporan: numericId,
          urutan_periode: urutanBaru,
          jenis_periode: "perbaikan",
          waktu_mulai: sekarangIso,
          durasi_sla_jam: 24,
          tenggat: tenggatBaruIso,
          alasan: String(alasan_penolakan).trim().slice(0, 255),
        }),
        ...(lapData.id_petugas
          ? [
              supabase.from("notifikasi").insert({
                id_penerima: lapData.id_petugas,
                id_laporan: numericId,
                jenis: "konfirmasi_ditolak",
                isi: `Pelapor membuka kembali ${kode} (${lapData.judul}): ${String(alasan_penolakan).trim()}`.slice(0, 255),
              }),
            ]
          : []),
      ]);

      invalidasiLaporan();
      return NextResponse.json({
        success: true,
        status: "diproses",
        message: "Laporan berhasil dibuka kembali dan dikirim ulang ke petugas.",
      });
    }

    // TC-031: Konfirmasi hanya bisa dilakukan ketika status laporan 'ditangani'
    if (lapData.status !== "ditangani") {
      return NextResponse.json(
        { message: "Konfirmasi hanya dapat dilakukan pada laporan berstatus Menunggu Konfirmasi." },
        { status: 409 }
      );
    }

    const statusBaru = tindakan === "setuju" ? "selesai" : "diproses";
    const catatanRiwayat =
      tindakan === "setuju"
        ? "Pelapor menyetujui hasil penanganan. Laporan dinyatakan selesai."
        : `Pelapor menolak hasil penanganan: "${String(alasan_penolakan).trim()}". Petugas ditugaskan kembali.`;

    const dbTasks = [
      supabase.from("riwayat_status").insert({
        id_laporan: numericId,
        status_lama: "ditangani",
        status_baru: statusBaru,
        id_pelaku: idPengguna,
        catatan: catatanRiwayat,
        is_publik: true,
      }),
    ];

    if (tindakan === "setuju") {
      dbTasks.push(
        supabase
          .from("laporan")
          .update({ status: "selesai", tenggat_konfirmasi: null, selesai_otomatis: false })
          .eq("id_laporan", numericId)
          .then(async (res) => {
            if (res.error && (res.error.message?.includes("tenggat_konfirmasi") || res.error.message?.includes("selesai_otomatis") || res.error.message?.includes("schema cache"))) {
              await supabase.from("laporan").update({ status: "selesai" }).eq("id_laporan", numericId);
            }
          })
      );
    } else {
      const [{ data: periodeTerakhir }, { data: katRow }] = await Promise.all([
        supabase
          .from("periode_sla")
          .select("urutan_periode")
          .eq("id_laporan", numericId)
          .order("urutan_periode", { ascending: false })
          .limit(1)
          .maybeSingle(),
        lapData.id_kategori
          ? supabase
              .from("kategori_laporan")
              .select("batas_waktu_sla_jam")
              .eq("id_kategori", lapData.id_kategori)
              .maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

      const durasiJam = Number(katRow?.batas_waktu_sla_jam) || 24;
      const urutanBaru = (periodeTerakhir?.urutan_periode || 1) + 1;
      const tenggatBaruIso = new Date(Date.now() + durasiJam * 3_600_000).toISOString();

      dbTasks.push(
        supabase
          .from("laporan")
          .update({ status: "diproses", tenggat_sla: tenggatBaruIso, tenggat_konfirmasi: null })
          .eq("id_laporan", numericId)
          .then(async (res) => {
            if (res.error && (res.error.message?.includes("tenggat_konfirmasi") || res.error.message?.includes("selesai_otomatis") || res.error.message?.includes("schema cache"))) {
              await supabase
                .from("laporan")
                .update({ status: "diproses", tenggat_sla: tenggatBaruIso })
                .eq("id_laporan", numericId);
            }
          }),
        supabase
          .from("periode_sla")
          .update({ waktu_akhir: sekarangIso })
          .eq("id_laporan", numericId)
          .is("waktu_akhir", null),
        supabase.from("periode_sla").insert({
          id_laporan: numericId,
          urutan_periode: urutanBaru,
          jenis_periode: "perbaikan",
          waktu_mulai: sekarangIso,
          durasi_sla_jam: durasiJam,
          tenggat: tenggatBaruIso,
          alasan: String(alasan_penolakan).trim().slice(0, 255),
        })
      );

      if (lapData.id_petugas) {
        dbTasks.push(
          supabase.from("notifikasi").insert({
            id_penerima: lapData.id_petugas,
            id_laporan: numericId,
            jenis: "konfirmasi_ditolak",
            isi: `Pelapor menolak hasil penanganan ${kode}: ${String(alasan_penolakan).trim()}`.slice(0, 255),
          })
        );
      }
    }

    await Promise.all(dbTasks);
    invalidasiLaporan();

    return NextResponse.json({
      success: true,
      status: statusBaru,
      message:
        tindakan === "setuju"
          ? "Terima kasih! Konfirmasi hasil berhasil disimpan. Laporan kini Selesai."
          : "Penolakan hasil berhasil dikirim. Laporan akan ditindaklanjuti kembali oleh petugas.",
    });
  } catch (err) {
    console.error("[Konfirmasi Hasil] Error:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server saat memproses konfirmasi." },
      { status: 500 }
    );
  }
}
