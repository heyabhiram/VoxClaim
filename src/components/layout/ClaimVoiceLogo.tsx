export function ClaimVoiceLogo({
  theme = "light",
  compact = false,
}: {
  theme?: "light" | "dark";
  compact?: boolean;
}) {
  const isDark = theme === "dark";
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          isDark
            ? "bg-primary text-white ring-1 ring-white/15"
            : "bg-navy text-white"
        }`}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L4.5 5.6V11.3C4.5 16.2 7.7 20.6 12 22C16.3 20.6 19.5 16.2 19.5 11.3V5.6L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
            opacity="0.92"
          />
          <path
            d="M8.5 12V12M10.8 9.2V14.8M13.2 10.6V13.4M15.5 11.4V12.6"
            stroke={isDark ? "#FFFFFF" : "#4FD1C5"}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-[17px] font-semibold tracking-tight ${
              isDark ? "text-white" : "text-navy"
            }`}
          >
            Vox<span className={isDark ? "text-[#5eead4]" : "text-primary"}>Claim</span>
          </span>
          <span
            className={`mt-0.5 text-[9px] font-medium uppercase tracking-[0.12em] ${
              isDark ? "text-white/55" : "text-ink-muted"
            }`}
          >
            Motor Claims
          </span>
        </div>
      )}
    </div>
  );
}
