import Image from "next/image";

const KELAS_FIELD =
  "w-full rounded-sudut-md border border-garis-tegas bg-bg-permukaan px-4 py-3 text-base leading-6 text-teks-utama outline-none focus:border-aksi-utama focus:ring-2 focus:ring-aksi-utama/30";

/**
 * Field form (komponen Figma "Input").
 * tipe "teks" → <input>, tipe "pilihan" → <select> dengan ikon chevron.
 * Untuk "pilihan", opsi pertama dengan value "" dipakai sebagai placeholder.
 */
export default function Input({
  id,
  label,
  wajib = true,
  tipe = "teks",
  placeholder,
  bantuan,
  opsi = [],
  ...props
}) {
  return (
    <div className="flex w-full flex-col gap-2">
      <label
        htmlFor={id}
        className="flex gap-1 text-base leading-6 font-semibold text-teks-utama"
      >
        {label}
        {wajib && <span className="text-teks-bahaya">*</span>}
      </label>

      {tipe === "pilihan" ? (
        <div className="relative">
          <select
            id={id}
            name={id}
            required={wajib}
            defaultValue=""
            className={`${KELAS_FIELD} cursor-pointer appearance-none pr-11 has-[option[value='']:checked]:text-teks-samar`}
            {...props}
          >
            <option value="">{placeholder}</option>
            {opsi.map((o) => (
              <option key={o.value} value={o.value} className="text-teks-utama">
                {o.label}
              </option>
            ))}
          </select>
          <Image
            src="/icons/chevron-bawah.svg"
            alt=""
            width={20}
            height={20}
            className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
          />
        </div>
      ) : (
        <input
          id={id}
          name={id}
          required={wajib}
          placeholder={placeholder}
          className={`${KELAS_FIELD} placeholder:text-teks-samar`}
          {...props}
        />
      )}

      {bantuan && (
        <p className="text-sm leading-5 text-teks-sekunder">{bantuan}</p>
      )}
    </div>
  );
}
