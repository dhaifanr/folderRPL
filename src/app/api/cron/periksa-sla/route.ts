import { NextResponse, type NextRequest } from "next/server";
import { supabase } from "@/lib/supabase";
import { invalidasiLaporan } from "@/lib/dataPublik";
import { kodeLaporan } from "@/lib/laporan";

/**
 * CMD-01 (laporan:periksa-sla) — Endpoint Cron per jam untuk:
 * 1. Peringatan SLA saat 0 < sisa <= 20% (1x per penerima per periode)
 * 2. Eskalasi otomatis saat melewati tenggat SLA (hanya menunggu_verifikasi & diproses)
 * 3. Pengingat konfirmasi hari ke-3 & ke-6 serta penyelesaian otomatis saat tenggat_konfirmasi lewat (FR-017)
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const nowMs = now.getTime();
  const nowIso = now.toISOString();

  let peringatanTerkirim = 0;
  let dieskalasi = 0;
  let pengingatKonfirmasi = 0;
  let selesaiOtomatis = 0;

  // 1. Periksa laporan aktif SLA (menunggu_verifikasi & diproses)
  const [{ data: lapAktif }, { data: units }] = await Promise.all([
    supabase
      .from("laporan")
      .select("id_laporan, id_wilayah, id_petugas, id_pimpinan, judul, status, tenggat_sla")
      .in("status", ["menunggu_verifikasi", "diproses"])
      .is("deleted_at", null),
    supabase.from("unit_layanan").select("id_wilayah, id_koordinator, id_pimpinan"),
  ]);

  const unitByWilayah = new Map<number, { id_koordinator: number | null; id_pimpinan: number | null }>();
  for (const u of units || []) {
    if (!unitByWilayah.has(u.id_wilayah)) {
      unitByWilayah.set(u.id_wilayah, u);
    }
  }

  if (lapAktif && lapAktif.length > 0) {
    const ids = lapAktif.map((l) => l.id_laporan);
    const { data: periodeAktif } = await supabase
      .from("periode_sla")
      .select("id_periode_sla, id_laporan, durasi_sla_jam, tenggat")
      .in("id_laporan", ids)
      .is("waktu_akhir", null);

    const periodeMap = new Map<number, { id_periode_sla: number; durasi_sla_jam: number; tenggat: string }>();
    for (const p of periodeAktif || []) {
      if (!periodeMap.has(p.id_laporan)) periodeMap.set(p.id_laporan, p);
    }

    for (const lap of lapAktif) {
      const p = periodeMap.get(lap.id_laporan);
      const tenggatMs = new Date(p?.tenggat || lap.tenggat_sla).getTime();
      if (isNaN(tenggatMs)) continue;

      const sisaMs = tenggatMs - nowMs;
      const kode = kodeLaporan(lap.id_laporan);
      const unit = unitByWilayah.get(lap.id_wilayah);

      if (sisaMs < 0) {
        // Lewat tenggat -> Eskalasi
        await supabase
          .from("laporan")
          .update({ status: "tereskalasi" })
          .eq("id_laporan", lap.id_laporan);

        if (p?.id_periode_sla) {
          await supabase
            .from("periode_sla")
            .update({ waktu_eskalasi: nowIso })
            .eq("id_periode_sla", p.id_periode_sla);
        }

        await supabase.from("riwayat_status").insert({
          id_laporan: lap.id_laporan,
          status_lama: lap.status,
          status_baru: "tereskalasi",
          catatan: "Melewati batas waktu SLA (eskalasi otomatis oleh sistem).",
          is_publik: true,
        });

        const penerimaEskalasi = lap.id_pimpinan || unit?.id_pimpinan;
        if (penerimaEskalasi && p?.id_periode_sla) {
          const { error: errNotif } = await supabase.from("notifikasi").insert({
            id_penerima: penerimaEskalasi,
            id_laporan: lap.id_laporan,
            id_periode_sla: p.id_periode_sla,
            jenis: "eskalasi",
            isi: `${kode} (${lap.judul}) tereskalasi karena melewati batas SLA.`.slice(0, 255),
          });
          if (!errNotif) dieskalasi++;
        } else {
          dieskalasi++;
        }
      } else if (p && p.durasi_sla_jam > 0) {
        // Boundary TC-026: 0 < sisa <= 20% total durasi
        const totalMs = Number(p.durasi_sla_jam) * 3_600_000;
        if (sisaMs > 0 && sisaMs <= 0.2 * totalMs) {
          const penerima = lap.id_petugas || unit?.id_koordinator;
          if (penerima) {
            const { error: errWarn } = await supabase.from("notifikasi").insert({
              id_penerima: penerima,
              id_laporan: lap.id_laporan,
              id_periode_sla: p.id_periode_sla,
              jenis: "peringatan_sla",
              isi: `Peringatan SLA: ${kode} (${lap.judul}) tersisa <= 20% waktu penanganan.`.slice(0, 255),
            });
            if (!errWarn) peringatanTerkirim++;
          }
        }
      }
    }
  }

  // 2. Periksa batas waktu konfirmasi (FR-017 / TC-043..TC-044)
  const { data: lapDitangani, error: errDitangani } = await supabase
    .from("laporan")
    .select("id_laporan, id_pelapor, judul, tenggat_konfirmasi")
    .eq("status", "ditangani")
    .is("deleted_at", null);

  if (!errDitangani && lapDitangani && lapDitangani.length > 0) {
    for (const lap of lapDitangani) {
      if (!lap.tenggat_konfirmasi) continue;
      const tenggatKonfMs = new Date(lap.tenggat_konfirmasi).getTime();
      if (isNaN(tenggatKonfMs)) continue;

      const kode = kodeLaporan(lap.id_laporan);
      if (nowMs >= tenggatKonfMs) {
        // Selesai otomatis
        await Promise.all([
          supabase
            .from("laporan")
            .update({ status: "selesai", selesai_otomatis: true })
            .eq("id_laporan", lap.id_laporan),
          supabase.from("riwayat_status").insert({
            id_laporan: lap.id_laporan,
            status_lama: "ditangani",
            status_baru: "selesai",
            catatan: "Laporan diselesaikan otomatis oleh sistem karena melewati batas waktu konfirmasi.",
            is_publik: true,
          }),
          supabase.from("notifikasi").insert({
            id_penerima: lap.id_pelapor,
            id_laporan: lap.id_laporan,
            jenis: "selesai_otomatis",
            isi: `${kode} (${lap.judul}) diselesaikan otomatis. Anda dapat membuka kembali dalam 3 hari jika belum sesuai.`.slice(
              0,
              255
            ),
          }),
        ]);
        selesaiOtomatis++;
      } else {
        // Hitung berapa hari tersisa -> kirim pengingat pada sisa <= 4 hari (hari ke-3) dan sisa <= 1 hari (hari ke-6)
        const sisaHari = (tenggatKonfMs - nowMs) / (24 * 3_600_000);
        const targetHari: number[] = [];
        if (sisaHari <= 4) targetHari.push(3);
        if (sisaHari <= 1) targetHari.push(6);

        for (const hariKe of targetHari) {
          const { error: errIngat } = await supabase
            .from("pengingat_konfirmasi")
            .insert({ id_laporan: lap.id_laporan, hari_ke: hariKe });
          if (!errIngat) {
            await supabase.from("notifikasi").insert({
              id_penerima: lap.id_pelapor,
              id_laporan: lap.id_laporan,
              jenis: "pengingat_konfirmasi",
              isi: `Pengingat hari ke-${hariKe}: mohon konfirmasi hasil penanganan ${kode} (${lap.judul}).`.slice(
                0,
                255
              ),
            });
            pengingatKonfirmasi++;
          }
        }
      }
    }
  }

  if (dieskalasi > 0 || selesaiOtomatis > 0) {
    invalidasiLaporan();
  }

  return NextResponse.json({
    ok: true,
    checkedAt: nowIso,
    peringatanTerkirim,
    dieskalasi,
    pengingatKonfirmasi,
    selesaiOtomatis,
  });
}
