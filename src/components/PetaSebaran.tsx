"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

export type TitikLaporan = {
  id: string;
  kode: string;
  judul: string;
  kategori: string;
  subkategori?: string;
  desa?: string;
  kecamatan?: string;
  status: string;
  slaTeks?: string;
  lat: number;
  lng: number;
  alamat?: string;
};

type Props = {
  titikList?: TitikLaporan[];
  selectedId?: string;
  onSelectTitik?: (titik: TitikLaporan) => void;
  className?: string;
  center?: [number, number];
  zoom?: number;
  maxTitik?: number;
  autoSync?: boolean;
};

export default function PetaSebaran({
  titikList = [],
  selectedId,
  onSelectTitik,
  className = "h-[520px] w-full",
  center = [-6.9328, 107.7745], // Pusat default Kabupaten Sumedang / Jatinangor
  zoom = 14,
  maxTitik,
  autoSync = false,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const [internalTitik, setInternalTitik] = useState<TitikLaporan[]>(
    maxTitik ? titikList.slice(0, maxTitik) : titikList
  );
  const [isLoaded, setIsLoaded] = useState(false);

  const centerLat = center[0];
  const centerLng = center[1];

  // Selaraskan state internal bila prop titikList berubah
  useEffect(() => {
    setInternalTitik(maxTitik ? titikList.slice(0, maxTitik) : titikList);
  }, [titikList, maxTitik]);

  // Sinkronisasi client-side bila autoSync aktif (misal di Beranda)
  useEffect(() => {
    if (!autoSync) return;
    let aktif = true;

    async function muatLaporanTerbaru() {
      try {
        const res = await fetch("/api/laporan");
        if (!res.ok) return;
        const resJson = await res.json();
        if (aktif && resJson.success && Array.isArray(resJson.data)) {
          const titikApi: TitikLaporan[] = resJson.data.map((r: any) => ({
            id: String(r.id),
            kode: r.kode,
            judul: r.judul,
            kategori: r.kategori,
            subkategori: r.kategori,
            kecamatan: r.kecamatan,
            status: r.status,
            slaTeks: r.slaTeks,
            lat: typeof r.lat === "number" ? r.lat : -6.9328,
            lng: typeof r.lng === "number" ? r.lng : 107.7745,
            alamat: r.alamat || r.kecamatan,
          }));

          setInternalTitik(maxTitik ? titikApi.slice(0, maxTitik) : titikApi);
        }
      } catch {
        // Biarkan data yang sudah ada
      }
    }

    muatLaporanTerbaru();

    return () => {
      aktif = false;
    };
  }, [autoSync, maxTitik]);

  // Inisialisasi Peta Leaflet
  useEffect(() => {
    let isCancelled = false;

    async function initMap() {
      if (!containerRef.current) return;

      // Bersihkan jika kontainer Leaflet sudah memiliki _leaflet_id sebelumnya
      if ((containerRef.current as any)._leaflet_id) {
        delete (containerRef.current as any)._leaflet_id;
      }

      const L = (await import("leaflet")).default;
      if (isCancelled || !containerRef.current) return;

      // Jika ada instance lama, bersihkan
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(containerRef.current, {
        center: [centerLat, centerLng],
        zoom: zoom,
        zoomControl: false,
      });

      mapInstanceRef.current = map;

      // Buat Layer Group khusus untuk marker agar pembaruan marker bersih
      const markersLayer = L.layerGroup().addTo(map);
      markersLayerRef.current = markersLayer;

      // Tile OpenStreetMap Real
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> kontributor | Tada! Sumedang',
        maxZoom: 19,
      }).addTo(map);

      // Kontrol zoom di kanan atas
      L.control
        .zoom({
          position: "topright",
        })
        .addTo(map);

      // Hitung ukuran kontainer agar ubin tidak blank
      setTimeout(() => {
        if (!isCancelled && mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 150);

      setIsLoaded(true);
    }

    initMap();

    return () => {
      isCancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      if (containerRef.current) {
        delete (containerRef.current as any)._leaflet_id;
      }
    };
  }, [centerLat, centerLng, zoom]);

  // Update Markers ketika data titik atau seleksi berubah
  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current || !markersLayerRef.current) return;

    let isCancelled = false;

    async function renderMarkers() {
      const L = (await import("leaflet")).default;
      if (isCancelled || !mapInstanceRef.current || !markersLayerRef.current) return;

      const map = mapInstanceRef.current;
      const markersLayer = markersLayerRef.current;

      // Bersihkan marker lama dari layer group
      markersLayer.clearLayers();

      const validTitik = internalTitik.filter(
        (t) =>
          typeof t.lat === "number" &&
          !isNaN(t.lat) &&
          typeof t.lng === "number" &&
          !isNaN(t.lng)
      );

      const markersMap: Record<string, any> = {};

      validTitik.forEach((t) => {
        const isSelected = String(t.id) === String(selectedId);

        // Penentuan warna pin berdasarkan status laporan
        // Menunggu Verifikasi (kuning), Diproses (biru), Ditangani/Konfirmasi (ungu), Tereskalasi (oranye), Ditolak (merah), Selesai (hijau)
        let pinColor = "#eab308"; // Kuning default untuk laporan baru yang menunggu verifikasi
        const st = (t.status || "").toLowerCase();
        if (st.includes("verifikasi")) {
          pinColor = "#eab308"; // Kuning
        } else if (st.includes("konfirmasi")) {
          pinColor = "#9333ea"; // Ungu
        } else if (st.includes("eskalasi")) {
          pinColor = "#ea580c"; // Oranye
        } else if (st.includes("tolak")) {
          pinColor = "#dc2626"; // Merah
        } else if (st.includes("selesai")) {
          pinColor = "#16a34a"; // Hijau
        } else if (st.includes("proses") || st.includes("tangani")) {
          pinColor = "#3b82f6"; // Biru
        }

        // SVG Pin yang tajam dan tahan terhadap reset styling apapun
        const svgScale = isSelected ? 1.25 : 1;
        const iconHtml = `
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; transform: scale(${svgScale}); transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1); filter: drop-shadow(0 4px 6px rgba(0,0,0,0.35)); cursor: pointer;">
            <svg width="30" height="40" viewBox="0 0 30 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M15 0C6.716 0 0 6.716 0 15c0 11.25 15 25 15 25s15-13.75 15-25c0-8.284-6.716-15-15-15z" fill="${pinColor}" stroke="#ffffff" stroke-width="2.5"/>
              <circle cx="15" cy="15" r="5" fill="#ffffff"/>
            </svg>
          </div>
        `;

        const customIcon = L.divIcon({
          html: iconHtml,
          className: "custom-tada-pin",
          iconSize: [30, 40],
          iconAnchor: [15, 40],
          popupAnchor: [0, -40],
        });

        const marker = L.marker([t.lat, t.lng], { icon: customIcon });

        const popupContent = document.createElement("div");
        popupContent.style.minWidth = "220px";
        popupContent.style.padding = "4px";
        popupContent.style.fontFamily = "var(--font-jakarta), sans-serif";
        popupContent.innerHTML = `
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <span style="font-weight: 700; color: #3b82f6; font-size: 13px;">${t.kode}</span>
            <span style="font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: ${pinColor}20; color: ${pinColor}; border: 1px solid ${pinColor}40;">${t.status}</span>
          </div>
          <p style="font-weight: 700; font-size: 14px; color: #0f172a; margin: 0 0 4px 0; line-height: 1.3;">${t.judul}</p>
          <p style="font-size: 12px; color: #64748b; margin: 0 0 8px 0;">${t.kategori} · ${t.kecamatan || "Sumedang"}</p>
          <a href="/detailLaporan?id=${t.id}" style="display: block; text-align: center; background: #3b82f6; color: white; padding: 7px 12px; border-radius: 6px; font-size: 13px; font-weight: 600; text-decoration: none;">Lihat Detail Laporan</a>
        `;

        marker.bindPopup(popupContent);

        marker.on("click", () => {
          if (onSelectTitik) {
            onSelectTitik(t);
          }
        });

        markersLayer.addLayer(marker);
        markersMap[String(t.id)] = marker;

        if (isSelected) {
          setTimeout(() => {
            marker.openPopup();
          }, 200);
        }
      });

      // Fit bounds otomatis ke semua marker yang ada jika belum ada yang dipilih secara spesifik
      if (validTitik.length > 0 && !selectedId) {
        const bounds = L.latLngBounds(validTitik.map((t) => [t.lat, t.lng]));
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
      } else if (selectedId && markersMap[String(selectedId)]) {
        const sel = validTitik.find((t) => String(t.id) === String(selectedId));
        if (sel) {
          map.flyTo([sel.lat, sel.lng], 15, { duration: 1 });
        }
      }

      // Pastikan ukuran peta leafet direfresh
      map.invalidateSize();
    }

    renderMarkers();

    return () => {
      isCancelled = true;
    };
  }, [internalTitik, selectedId, isLoaded, onSelectTitik]);

  return (
    <div
      ref={containerRef}
      className={`relative isolate z-0 overflow-hidden rounded-[10px] border border-[var(--garis-default)] bg-[#ecefe7] shadow-inner ${className}`}
    />
  );
}
