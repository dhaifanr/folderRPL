export default function AtmosphericGlow() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#f8fafc]"
      aria-hidden="true"
      style={{
        backgroundImage: [
          "radial-gradient(680px 520px at 8% 4%, rgba(59,130,246,0.22) 0%, rgba(147,197,253,0.08) 55%, transparent 80%)",
          "radial-gradient(640px 480px at 94% 18%, rgba(59,130,246,0.16) 0%, rgba(191,219,254,0.06) 55%, transparent 80%)",
          "radial-gradient(120% 420px at 50% 102%, rgba(37,99,235,0.28) 0%, rgba(96,165,250,0.12) 50%, transparent 82%)",
        ].join(", "),
      }}
    />
  );
}
