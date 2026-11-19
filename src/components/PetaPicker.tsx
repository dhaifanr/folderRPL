"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

type Props = {
  lat: number;
  lng: number;
  onChange: (coords: { lat: number; lng: number }) => void;
  kecamatan?: string;
  className?: string;
};

const KECAMATAN_COORDS: Record<string, [number, number]> = {
  Jatinangor: [-6.9312, 107.7735],
  Cimanggung: [-6.9691, 107.8183],
  Tanjungsari: [-6.9048, 107.8032],
  "Sumedang Selatan": [-6.8584, 107.9221],
  "Sumedang Utara": [-6.8453, 107.9248],
};

export default function PetaPicker({
  lat = -6.9312,
  lng = 107.7735,
  onChange,
  kecamatan = "Jatinangor",
  className = "h-[280px] w-full",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [lokasiLoading, setLokasiLoading] = useState(false);

  // Inisialisasi Peta
  useEffect(() => {
    let isCancelled = false;

    async function initMap() {
      if (!containerRef.current || mapInstanceRef.current) return;

      const L = (await import("leaflet")).default;
      if (isCancelled || !containerRef.current) return;

      const validLat = typeof lat === "number" && !isNaN(lat) ? lat : -6.9312;
      const validLng = typeof lng === "number" && !isNaN(lng) ? lng : 107.7735;

      const map = L.map(containerRef.current, {
        center: [validLat, validLng],
        zoom: 15,
        zoomControl: false,
      });

      mapInstanceRef.current = map;

      // Tile OpenStreetMap
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      // Kontrol Zoom
      L.control.zoom({ position: "topright" }).addTo(map);

      // Pin Merah Draggable
      const pinHtml = `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: grab; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));">
          <div style="background-color: #dc2626; width: 32px; height: 32px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; border: 2.5px solid #ffffff;">
            <div style="width: 10px; height: 10px; background-color: #ffffff; border-radius: 50%; transform: rotate(45deg);"></div>
          </div>
          <div style="position: absolute; bottom: -8px; width: 14px; height: 5px; background: rgba(15,23,42,0.3); border-radius: 50%; filter: blur(1px);"></div>
        </div>
      `;

      const customPin = L.divIcon({
        html: pinHtml,
        className: "custom-picker-pin",
        iconSize: [32, 40],
        iconAnchor: [16, 36],
      });

      const marker = L.marker([validLat, validLng], {
        icon: customPin,
        draggable: true,
      }).addTo(map);

      markerRef.current = marker;

      // Event Drag Marker
      marker.on("dragend", () => {
        const position = marker.getLatLng();
        onChange({ lat: position.lat, lng: position.lng });
      });

      // Event Klik di mana saja pada Peta
      map.on("click", (e: any) => {
        const { lat: clickLat, lng: clickLng } = e.latlng;
        marker.setLatLng([clickLat, clickLng]);
        onChange({ lat: clickLat, lng: clickLng });
      });

      // Invalidate size agar ukuran kontainer Leaflet terhitung sempurna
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
  }, []);

  // Update posisi marker jika lat/lng dari props berubah dari luar
  useEffect(() => {
    if (!isLoaded || !markerRef.current || !mapInstanceRef.current) return;
    const current = markerRef.current.getLatLng();
    if (Math.abs(current.lat - lat) > 0.0001 || Math.abs(current.lng - lng) > 0.0001) {
      markerRef.current.setLatLng([lat, lng]);
      mapInstanceRef.current.panTo([lat, lng]);
    }
  }, [lat, lng, isLoaded]);

  // Update posisi peta saat kecamatan berganti
  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current || !kecamatan) return;

    const targetCoord = KECAMATAN_COORDS[kecamatan];
    if (targetCoord && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(targetCoord, 15, { duration: 1 });
      if (markerRef.current) {
        markerRef.current.setLatLng(targetCoord);
        onChange({ lat: targetCoord[0], lng: targetCoord[1] });
      }
    }
  }, [kecamatan, isLoaded]);

  // Fungsi Deteksi GPS Pengguna
  function handleGunakanLokasiSaatIni(e: React.MouseEvent) {
    e.preventDefault();
    if (!navigator.geolocation) {
      alert("Geolocation tidak didukung oleh browser Anda.");
      return;
    }

    setLokasiLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLokasiLoading(false);
        const userLat = pos.coords.latitude;
        const userLng = pos.coords.longitude;

        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.flyTo([userLat, userLng], 16, { duration: 1 });
          markerRef.current.setLatLng([userLat, userLng]);
          onChange({ lat: userLat, lng: userLng });
        }
      },
      () => {
        setLokasiLoading(false);
        alert("Gagal mendeteksi lokasi. Pastikan izin lokasi aktif.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <div className="relative isolate z-0 w-full">
      {/* Peta Kontainer */}
      <div
        ref={containerRef}
        className={`relative z-0 overflow-hidden rounded-[10px] border border-[var(--garis-default)] bg-[#ecefe7] shadow-inner ${className}`}
      />

      {/* Tombol GPS & Keterangan Koordinat Nyata */}
      <div className="absolute top-3 left-3 z-[1000] flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleGunakanLokasiSaatIni}
          disabled={lokasiLoading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--garis-tegas)] bg-white/95 px-3 py-1.5 text-xs font-semibold text-[var(--teks-utama)] shadow-md backdrop-blur-xs transition-colors hover:bg-white disabled:opacity-50 cursor-pointer"
        >
          <svg className="size-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {lokasiLoading ? "Mendeteksi…" : "Gunakan Lokasi Saya"}
        </button>
      </div>

      <div className="absolute bottom-2 left-2 z-[1000] rounded-md bg-white/95 px-2.5 py-1 text-xs font-medium text-[var(--teks-sekunder)] shadow-sm backdrop-blur-xs border border-slate-200">
        Titik Laporan: <span className="font-semibold text-[var(--teks-utama)]">{(lat || -6.9312).toFixed(5)}, {(lng || 107.7735).toFixed(5)}</span>
      </div>
    </div>
  );
}
