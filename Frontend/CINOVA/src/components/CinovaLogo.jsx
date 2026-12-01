export function CinovaLogo({ compact = false, className = '' }) {
  if (compact) {
    return (
      <div
        className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-xl select-none ${className}`}
        aria-label="CINOVA"
      >
        <img
          src="/logo/logo.png"
          alt="CINOVA"
          className="absolute max-w-none h-[92px] w-[184px] -left-[13px] -top-[25px] mix-blend-lighten pointer-events-none"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative h-[54px] w-[198px] shrink-0 overflow-hidden select-none flex items-center ${className}`}
    >
      <img
        src="/logo/logo.png"
        alt="CINOVA — Stories. Stars. Streaming."
        className="w-full h-auto scale-[1.16] object-contain mix-blend-lighten pointer-events-none"
      />
    </div>
  );
}
