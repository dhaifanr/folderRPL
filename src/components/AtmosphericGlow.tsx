export default function AtmosphericGlow() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#f8fafc]"
      aria-hidden="true"
    >
      {/* Top-left soft blue glow */}
      <div
        className="absolute -left-[220px] -top-[220px] h-[640px] w-[760px] rounded-full opacity-55 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(59,130,246,0.55) 0%, rgba(147,197,253,0.22) 55%, transparent 80%)",
        }}
      />
      {/* Top-right soft blue glow */}
      <div
        className="absolute -right-[180px] top-[60px] h-[560px] w-[720px] rounded-full opacity-45 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(59,130,246,0.4) 0%, rgba(191,219,254,0.18) 60%, transparent 85%)",
        }}
      />
      {/* Bottom vibrant blue wash */}
      <div
        className="absolute -bottom-[260px] -left-[160px] -right-[160px] h-[520px] rounded-[50%] opacity-60 blur-[90px]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(37,99,235,0.55) 0%, rgba(96,165,250,0.28) 50%, transparent 80%)",
        }}
      />
    </div>
  );
}
