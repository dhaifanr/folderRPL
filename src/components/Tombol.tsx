import Link from "next/link";
import React from "react";

const VARIAN = {
  utama:
    "bg-aksi-utama text-teks-di-brand hover:bg-aksi-utama-hover disabled:opacity-60",
  sekunder:
    "bg-bg-permukaan border border-garis-tegas text-teks-utama hover:bg-bg-halaman",
  teks: "text-teks-brand hover:underline",
  bahaya: "bg-red-600 text-white hover:bg-red-700 disabled:opacity-60",
};

const UKURAN = {
  sm: "h-10 px-4",
  md: "h-12 px-6",
};

export type TombolProps = {
  varian?: "utama" | "sekunder" | "teks" | "bahaya";
  ukuran?: "sm" | "md";
  href?: string;
  className?: string;
  children: React.ReactNode;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  [key: string]: any;
};

/**
 * Tombol aksi (komponen Figma "Tombol").
 * Pakai `href` untuk navigasi (dirender sebagai Link), selain itu jadi <button>.
 */
export default function Tombol({
  varian = "utama",
  ukuran = "md",
  href,
  className = "",
  children,
  type = "button",
  disabled,
  ...props
}: TombolProps) {
  const kelas = `inline-flex shrink-0 items-center justify-center gap-2 rounded-sudut-md text-base leading-6 font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aksi-utama disabled:cursor-not-allowed ${VARIAN[varian]} ${UKURAN[ukuran]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={kelas} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} disabled={disabled} className={kelas} {...props}>
      {children}
    </button>
  );
}

