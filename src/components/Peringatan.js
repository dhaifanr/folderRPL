import Image from "next/image";

/** Pesan status (komponen Figma "Peringatan", jenis Error). */
export default function Peringatan({ judul, pesan }) {
  return (
    <div
      role="alert"
      className="flex w-full items-start gap-3 rounded-sudut-sm border-l-4 border-sla-terlambat-teks bg-sla-terlambat-bg p-4"
    >
      <Image
        src="/icons/peringatan-error.svg"
        alt=""
        width={20}
        height={20}
        className="shrink-0"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-base leading-6 font-semibold text-sla-terlambat-teks">
          {judul}
        </p>
        <p className="text-sm leading-5 text-teks-utama">{pesan}</p>
      </div>
    </div>
  );
}
