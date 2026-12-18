import React from "react";

export function ZodiacGlyph({
  signId,
  className = "w-7 h-7",
}: {
  signId: string;
  className?: string;
}) {
  const stroke = "currentColor";
  const common = {
    viewBox: "0 0 36 36",
    fill: "none",
    stroke,
    strokeWidth: "1.4",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };

  switch (signId) {
    case "aries":
      return (
        <svg {...common}>
          <path d="M18 30V14" />
          <path d="M18 14C18 9 13 6 9 8C6 9.5 6 14 9.5 15" />
          <path d="M18 14C18 9 23 6 27 8C30 9.5 30 14 26.5 15" />
        </svg>
      );
    case "taurus":
      return (
        <svg {...common}>
          <circle cx="18" cy="21" r="7.5" />
          <path d="M9 8.5C11 12.5 14 13.5 18 13.5C22 13.5 25 12.5 27 8.5" />
        </svg>
      );
    case "gemini":
      return (
        <svg {...common}>
          <path d="M9 8C13 10.5 23 10.5 27 8" />
          <path d="M9 28C13 25.5 23 25.5 27 28" />
          <path d="M14 9.8V26.2" />
          <path d="M22 9.8V26.2" />
        </svg>
      );
    case "cancer":
      return (
        <svg {...common}>
          <circle cx="11.5" cy="13.5" r="3.5" />
          <path d="M11.5 10C18 9 25 11.5 28 16.5" />
          <circle cx="24.5" cy="22.5" r="3.5" />
          <path d="M24.5 26C18 27 11 24.5 8 19.5" />
        </svg>
      );
    case "leo":
      return (
        <svg {...common}>
          <circle cx="11.5" cy="22.5" r="4" />
          <path d="M14.5 19.5C15.5 12 18.5 8 23 9.5C27 11 26.5 17 23.5 21C21.5 23.5 22.5 27.5 26.5 27" />
        </svg>
      );
    case "virgo":
      return (
        <svg {...common}>
          <path d="M8 10V25" />
          <path d="M8 14C10 9.5 14 9.5 14 14V25" />
          <path d="M14 14C16 9.5 20 9.5 20 14V25" />
          <path d="M20 14C22.5 9.5 26.5 11 26.5 15.5C26.5 21 22.5 26.5 17 28.5" />
          <path d="M20 22L27.5 28" />
        </svg>
      );
    case "libra":
      return (
        <svg {...common}>
          <path d="M7 26H29" />
          <path d="M7 21H12.5A5.5 5.5 0 1 1 23.5 21H29" />
        </svg>
      );
    case "scorpio":
      return (
        <svg {...common}>
          <path d="M7.5 10V24" />
          <path d="M7.5 14C9.5 9.5 13.5 9.5 13.5 14V24" />
          <path d="M13.5 14C15.5 9.5 19.5 9.5 19.5 14V23C19.5 26.5 23 27.5 26 24.5L29 21.5" />
          <path d="M25.5 21.5H29V25" />
        </svg>
      );
    case "sagittarius":
      return (
        <svg {...common}>
          <path d="M9 27L27 9" />
          <path d="M18 9H27V18" />
          <path d="M11 18L18 25" />
        </svg>
      );
    case "capricorn":
      return (
        <svg {...common}>
          <path d="M7.5 10L13 24L18.5 12" />
          <path d="M18.5 12C21.5 10.5 25.5 12 25.5 16C25.5 20.5 21 24 21 26.5C21 28.5 23 29.5 25.5 28.5C28 27.5 29 24.5 27.5 22.5C26 20.5 22.5 21 21 23" />
        </svg>
      );
    case "aquarius":
      return (
        <svg {...common}>
          <path d="M6 14.5L10.5 10.5L15 14.5L19.5 10.5L24 14.5L29 10.5" />
          <path d="M6 23.5L10.5 19.5L15 23.5L19.5 19.5L24 23.5L29 19.5" />
        </svg>
      );
    case "pisces":
    default:
      return (
        <svg {...common}>
          <path d="M10 8C14.5 13 14.5 23 10 28" />
          <path d="M26 8C21.5 13 21.5 23 26 28" />
          <path d="M8 18H28" />
        </svg>
      );
  }
}

export function TarotArcanaEngraving({
  id,
  className = "w-24 h-24",
}: {
  id: number;
  className?: string;
}) {
  const variant = id % 6;
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      className={className}
      aria-hidden="true"
    >
      {/* Outer sacred framing */}
      <circle cx="60" cy="60" r="46" strokeOpacity="0.35" strokeDasharray="2 3" />
      <circle cx="60" cy="60" r="38" strokeOpacity="0.65" />

      {variant === 0 && (
        <>
          <circle cx="60" cy="60" r="14" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="60"
              y1="26"
              x2="60"
              y2="38"
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
          <polygon points="60,48 64,60 60,72 56,60" fill="currentColor" fillOpacity="0.2" />
        </>
      )}

      {variant === 1 && (
        <>
          <path d="M60 22L74 60L60 98L46 60Z" />
          <path d="M22 60L60 46L98 60L60 74Z" />
          <circle cx="60" cy="60" r="8" fill="currentColor" fillOpacity="0.18" />
        </>
      )}

      {variant === 2 && (
        <>
          <path d="M66 30A26 26 0 1 0 66 90A20 20 0 1 1 66 30Z" fill="currentColor" fillOpacity="0.15" />
          <circle cx="76" cy="48" r="3" />
          <circle cx="82" cy="62" r="2" />
          <circle cx="74" cy="74" r="2.5" />
        </>
      )}

      {variant === 3 && (
        <>
          <polygon points="60,24 91,78 29,78" />
          <polygon points="60,96 29,42 91,42" strokeOpacity="0.65" />
          <circle cx="60" cy="60" r="6" />
        </>
      )}

      {variant === 4 && (
        <>
          <circle cx="60" cy="60" r="24" />
          <line x1="60" y1="22" x2="60" y2="98" />
          <line x1="22" y1="60" x2="98" y2="60" />
          <line x1="33" y1="33" x2="87" y2="87" strokeOpacity="0.55" />
          <line x1="87" y1="33" x2="33" y2="87" strokeOpacity="0.55" />
          <circle cx="60" cy="60" r="7" fill="currentColor" fillOpacity="0.2" />
        </>
      )}

      {variant === 5 && (
        <>
          <path d="M60 24V96" />
          <path d="M36 44H84" />
          <path d="M36 44L30 64H42L36 44Z" />
          <path d="M84 44L78 64H90L84 44Z" />
          <circle cx="60" cy="34" r="5" />
        </>
      )}
    </svg>
  );
}
