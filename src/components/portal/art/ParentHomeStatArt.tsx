/** Small vector illustrations for Parent dashboard stat cards (48×48 viewBox). */

const common = "block shrink-0";

export function ArtLinkedStudents({ className }: { className?: string }) {
  return (
    <svg
      className={`${common} ${className ?? ""}`}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="30" cy="18" r="7" fill="#E0F2FE" stroke="#0891B2" strokeWidth="1.5" />
      <path
        d="M24 26c0-3.3 2.7-6 6-6s6 2.7 6 6v3H24v-3z"
        fill="#F0F9FF"
        stroke="#0891B2"
        strokeWidth="1.5"
      />
      <circle cx="16" cy="20" r="8" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="1.5" />
      <path
        d="M8 34c0-4.4 3.6-8 8-8s8 3.6 8 8v2H8v-2z"
        fill="#F5F3FF"
        stroke="#7C3AED"
        strokeWidth="1.5"
      />
      <path
        d="M20 36h8M24 32v8"
        stroke="#06B6D4"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ArtFeesDue({ className }: { className?: string }) {
  return (
    <svg
      className={`${common} ${className ?? ""}`}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect
        x="10"
        y="12"
        width="28"
        height="24"
        rx="3"
        fill="#F0FDFA"
        stroke="#0891B2"
        strokeWidth="1.5"
      />
      <path
        d="M16 20h16M16 26h10"
        stroke="#94A3B8"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      {/* Stylized ₹ (path-only, no font) */}
      <path
        d="M19 17h11M19 21h9M19 21c2.8 0 5 2.2 5 5s-2.2 5-5 5M22 17v14"
        stroke="#0891B2"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="34" cy="34" r="7" fill="#7C3AED" opacity="0.95" />
      <path
        d="M31 34l2 2 4-4"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArtAttendance({ className }: { className?: string }) {
  return (
    <svg
      className={`${common} ${className ?? ""}`}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect
        x="12"
        y="10"
        width="24"
        height="28"
        rx="3"
        fill="#FFFBEB"
        stroke="#F59E0B"
        strokeWidth="1.5"
      />
      <path d="M16 16h16M16 22h8" stroke="#FBBF24" strokeWidth="1.25" strokeLinecap="round" />
      <rect x="16" y="26" width="6" height="6" rx="1" fill="#10B981" />
      <path
        d="M17.8 29l1.2 1.2 2.4-2.4"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="26" y="26" width="6" height="6" rx="1" fill="#E2E8F0" />
      <rect x="16" y="34" width="6" height="6" rx="1" fill="#E2E8F0" />
      <rect x="26" y="34" width="6" height="6" rx="1" fill="#10B981" />
      <path
        d="M27.8 37l1.2 1.2 2.4-2.4"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArtAnnouncements({ className }: { className?: string }) {
  return (
    <svg
      className={`${common} ${className ?? ""}`}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M14 18h14a4 4 0 014 4v10l-6-3H14a4 4 0 01-4-4v-7a4 4 0 014-4z"
        fill="#F0F9FF"
        stroke="#0891B2"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M32 22v8" stroke="#7C3AED" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M36 18c2 0 3 1.2 3 3.5S38 25 36 25"
        stroke="#7C3AED"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="18" cy="24" r="1.5" fill="#06B6D4" />
      <path d="M22 24h10" stroke="#94A3B8" strokeWidth="1.25" strokeLinecap="round" />
      <circle cx="18" cy="29" r="1.5" fill="#7C3AED" />
      <path d="M22 29h8" stroke="#94A3B8" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}
