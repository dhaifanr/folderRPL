"use client";

import { useEffect, useRef, useState } from "react";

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
};

export default function PetaSebaran({
  titikList = [],
  selectedId,
  onSelectTitik,
  className = "h-[520px] w-full",
  center = [-6.9328, 107.7745], // Default pusat Jatinangor / Sumedang
  zoom = 14,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<Record<string, any>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Inisialisasi Peta Leaflet
  useEffect(() => {
    let isCancelled = false;

    async function initMap() {
      if (!containerRef.current || mapInstanceRef.current) return;

      const L = (await import("leaflet")).default;
      if (isCancelled || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        center: center,
        zoom: zoom,
        zoomControl: false,
      });

      mapInstanceRef.current = map;

      // Pasang OpenStreetMap Real Tile Layer
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> kontributor | Tada! Sumedang',
        maxZoom: 19,
      }).addTo(map);

      // Tambahkan kontrol zoom di kanan atas
      L.control
        .zoom({
          position: "topright",
        })
        .addTo(map);

      // Pastikan kontainer Leaflet terhitung sempurna
      setTimeout(() => {
        map.invalidateSize();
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
    };
  }, [center, zoom]);

  // Update Markers ketika titikList / map berubah
  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current) return;

    let isCancelled = false;

    async function renderMarkers() {
      const L = (await import("leaflet")).default;
      if (isCancelled || !mapInstanceRef.current) return;

      const map = mapInstanceRef.current;

      map.invalidateSize();

      // Hapus marker lama
      Object.values(markersRef.current).forEach((m: any) => m.remove());
      markersRef.current = {};

      const validTitik = titikList.filter(
        (t) =>
          typeof t.lat === "number" &&
          !isNaN(t.lat) &&
          typeof t.lng === "number" &&
          !isNaN(t.lng)
      );

      // Buat marker untuk setiap titik lokasi
      validTitik.forEach((t) => {
        const isSelected = String(t.id) === String(selectedId);

        // Warna badge status pin
        let pinColor = "#3b82f6"; // Default biru (Diproses)
        if (t.status === "Menunggu Konfirmasi") pinColor = "#9333ea"; // Ungu
        else if (t.status === "Tereskalasi") pinColor = "#ea580c"; // Oranye
        else if (t.status === "Menunggu Verifikasi") pinColor = "#eab308"; // Kuning
        else if (t.status === "Selesai") pinColor = "#16a34a"; // Hijau

        const iconHtml = `
          <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer; transform: ${
            isSelected ? "scale(1.3)" : "scale(1)"
          }; transition: transform 0.2s; filter: drop-shadow(0 3px 6px rgba(0,0,0,0.35));">
            <div style="background-color: ${pinColor}; width: 28px; height: 28px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; border: 2.5px solid #ffffff;">
              <div style="width: 8px; height: 8px; background-color: #ffffff; border-radius: 50%; transform: rotate(45deg);"></div>
            </div>
            ${
              isSelected
                ? `<div style="position: absolute; bottom: -8px; width: 14px; height: 5px; background: rgba(15,23,42,0.4); border-radius: 50%; filter: blur(1px);"></div>`
                : ""
            }
          </div>
        `;

        const customIcon = L.divIcon({
          html: iconHtml,
          className: "custom-tada-pin",
          iconSize: [28, 36],
          iconAnchor: [14, 32],
          popupAnchor: [0, -32],
        });

        const marker = L.marker([t.lat, t.lng], { icon: customIcon }).addTo(map);

        const popupContent = document.createElement("div");
        popupContent.style.minWidth = "220px";
        popupContent.style.padding = "4px";
        popupContent.style.fontFamily = "var(--font-jakarta), sans-serif";
        popupContent.innerHTML = `
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <span style="font-weight: 700; color: #3b82f6; font-size: 13px;">${t.kode}</span>
            <span style="font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: ${pinColor}20; color: ${pinColor};">${t.status}</span>
          </div>
          <p style="font-weight: 700; font-size: 14px; color: #0f172a; margin: 0 0 4px 0; line-height: 1.3;">${t.judul}</p>
          <p style="font-size: 12px; color: #64748b; margin: 0 0 8px 0;">${t.kategori} · ${t.kecamatan || ""}</p>
          <a href="/detailLaporan?id=${t.id}" style="display: block; text-align: center; background: #3b82f6; color: white; padding: 6px 12px; border-radius: 6px; font-size: 13px; font-weight: 600; text-decoration: none;">Lihat Detail</a>
        `;

        marker.bindPopup(popupContent);

        marker.on("click", () => {
          if (onSelectTitik) {
            onSelectTitik(t);
          }
        });

        markersRef.current[String(t.id)] = marker;

        if (isSelected) {
          setTimeout(() => {
            marker.openPopup();
          }, 200);
        }
      });

      // Jika ada titik dan belum ada titik terpilih, posisikan tampilan agar mencakup titik-titik yang ada
      if (validTitik.length > 0 && !selectedId) {
        const bounds = L.latLngBounds(validTitik.map((t) => [t.lat, t.lng]));
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
      } else if (selectedId && markersRef.current[String(selectedId)]) {
        const sel = validTitik.find((t) => String(t.id) === String(selectedId));
        if (sel) {
          map.flyTo([sel.lat, sel.lng], 15, { duration: 1 });
        }
      }
    }

    renderMarkers();

    return () => {
      isCancelled = true;
    };
  }, [titikList, selectedId, isLoaded, onSelectTitik]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-[10px] border border-[var(--garis-default)] bg-[#ecefe7] shadow-inner ${className}`}
    />
  );
}
