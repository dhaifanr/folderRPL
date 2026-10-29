"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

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

export const DATA_TITIK_SUMEDANG: TitikLaporan[] = [
  {
    id: "TDA-0018",
    kode: "#TDA-0018",
    judul: "Lampu jalan mati di Jl. Raya Jatinangor",
    kategori: "Penerangan Jalan",
    subkategori: "Lampu jalan mati",
    desa: "Desa Cikeruh",
    kecamatan: "Jatinangor",
    status: "Diproses",
    slaTeks: "Sisa 5 jam",
    lat: -6.9328,
    lng: 107.7745,
    alamat: "Jl. Raya Jatinangor (depan minimarket Cikeruh)",
  },
  {
    id: "TDA-0012",
    kode: "#TDA-0012",
    judul: "Jalan berlubang di depan SDN Cibeusi",
    kategori: "Jalan Rusak",
    subkategori: "Jalan Berlubang",
    desa: "Desa Cibeusi",
    kecamatan: "Jatinangor",
    status: "Menunggu Konfirmasi",
    slaTeks: "Sisa 2 hari",
    lat: -6.9365,
    lng: 107.7712,
    alamat: "Jl. Kolonel Ahmad Syam, Cibeusi",
  },
  {
    id: "TDA-0021",
    kode: "#TDA-0021",
    judul: "Sampah menumpuk di Pasar Tanjungsari",
    kategori: "Kebersihan",
    subkategori: "Sampah Liar",
    desa: "Tanjungsari",
    kecamatan: "Tanjungsari",
    status: "Tereskalasi",
    slaTeks: "Terlambat 3 jam",
    lat: -6.9048,
    lng: 107.8032,
    alamat: "Kawasan Pasar Tradisional Tanjungsari",
  },
  {
    id: "TDA-0025",
    kode: "#TDA-0025",
    judul: "Saluran air tersumbat di Desa Sayang",
    kategori: "Drainase",
    subkategori: "Drainase Tersumbat",
    desa: "Desa Sayang",
    kecamatan: "Jatinangor",
    status: "Menunggu Verifikasi",
    slaTeks: "Sisa 3 hari",
    lat: -6.9421,
    lng: 107.7668,
    alamat: "Desa Sayang, perbatasan Rancaekek",
  },
  {
    id: "TDA-0007",
    kode: "#TDA-0007",
    judul: "Pohon tumbang di Jl. Cikeruh",
    kategori: "Jalan Rusak",
    subkategori: "Pohon Tumbang",
    desa: "Desa Cikeruh",
    kecamatan: "Jatinangor",
    status: "Selesai",
    slaTeks: "Selesai",
    lat: -6.9284,
    lng: 107.7761,
    alamat: "Jl. Cikeruh arah Hegarmanah",
  },
  {
    id: "TDA-0030",
    kode: "#TDA-0030",
    judul: "Trotoar amblas di sekitar Alun-alun Sumedang",
    kategori: "Jalan Rusak",
    subkategori: "Trotoar Rusak",
    desa: "Regol Wetan",
    kecamatan: "Sumedang Selatan",
    status: "Diproses",
    slaTeks: "Sisa 1 hari",
    lat: -6.8582,
    lng: 107.9209,
    alamat: "Dekat Masjid Agung Sumedang Kota",
  },
  {
    id: "TDA-0033",
    kode: "#TDA-0033",
    judul: "Drainase meluap di Cimanggung",
    kategori: "Drainase",
    subkategori: "Saluran Meluap",
    desa: "Sindangpakuon",
    kecamatan: "Cimanggung",
    status: "Menunggu Verifikasi",
    slaTeks: "Sisa 24 jam",
    lat: -6.9691,
    lng: 107.8183,
    alamat: "Jl. Raya Parakan Muncang - Cimanggung",
  },
];

type Props = {
  titikList?: TitikLaporan[];
  selectedId?: string;
  onSelectTitik?: (titik: TitikLaporan) => void;
  className?: string;
  center?: [number, number];
  zoom?: number;
};

export default function PetaSebaran({
  titikList = DATA_TITIK_SUMEDANG,
  selectedId,
  onSelectTitik,
  className = "h-[520px] w-full",
  center = [-6.9328, 107.7745], // Default pusat Jatinangor
  zoom = 14,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<Record<string, any>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    async function initMap() {
      if (!containerRef.current || mapInstanceRef.current) return;

      const L = (await import("leaflet")).default;
      if (isCancelled || !containerRef.current) return;

      // Buat instansiasi Leaflet Map
      const map = L.map(containerRef.current, {
        center: center,
        zoom: zoom,
        zoomControl: false, // Kita pasang kontrol zoom di posisi kustom atau kanan atas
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

  // Update Markers ketika titikList / map berubah
  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current) return;

    let isCancelled = false;

    async function renderMarkers() {
      const L = (await import("leaflet")).default;
      if (isCancelled || !mapInstanceRef.current) return;

      const map = mapInstanceRef.current;

      // Hapus marker lama
      Object.values(markersRef.current).forEach((m: any) => m.remove());
      markersRef.current = {};

      titikList.forEach((t) => {
        const isSelected = t.id === selectedId;

        // Warna badge status pin
        let pinColor = "#3b82f6"; // Default biru (Diproses)
        if (t.status === "Menunggu Konfirmasi") pinColor = "#9333ea"; // Ungu
        else if (t.status === "Tereskalasi") pinColor = "#ea580c"; // Oranye
        else if (t.status === "Menunggu Verifikasi") pinColor = "#eab308"; // Kuning
        else if (t.status === "Selesai") pinColor = "#16a34a"; // Hijau

        const iconHtml = `
          <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer; transform: ${
            isSelected ? "scale(1.25)" : "scale(1)"
          }; transition: transform 0.2s;">
            <div style="background-color: ${pinColor}; width: 28px; height: 28px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3); border: 2.5px solid #ffffff;">
              <div style="width: 8px; height: 8px; background-color: #ffffff; border-radius: 50%; transform: rotate(45deg);"></div>
            </div>
            ${
              isSelected
                ? `<div style="position: absolute; bottom: -8px; width: 14px; height: 5px; background: rgba(15,23,42,0.3); border-radius: 50%; filter: blur(1px);"></div>`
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
          <a href="/detailLaporan" style="display: block; text-align: center; background: #3b82f6; color: white; padding: 6px 12px; border-radius: 6px; font-size: 13px; font-weight: 600; text-decoration: none;">Lihat Detail</a>
        `;

        marker.bindPopup(popupContent);

        marker.on("click", () => {
          if (onSelectTitik) {
            onSelectTitik(t);
          }
        });

        markersRef.current[t.id] = marker;
      });
    }

    renderMarkers();

    return () => {
      isCancelled = true;
    };
  }, [titikList, selectedId, isLoaded, onSelectTitik]);

  // Efek fokus ke titik yang terpilih
  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current || !selectedId) return;

    const selectedTitik = titikList.find((t) => t.id === selectedId);
    if (selectedTitik && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([selectedTitik.lat, selectedTitik.lng], 15, {
        duration: 1,
      });
      const marker = markersRef.current[selectedId];
      if (marker) {
        marker.openPopup();
      }
    }
  }, [selectedId, isLoaded, titikList]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-[10px] border border-[var(--garis-default)] bg-[#ecefe7] shadow-inner ${className}`}
    />
  );
}

