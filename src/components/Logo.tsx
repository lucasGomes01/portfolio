import { useId } from "react";

type LogoProps = {
  size?: number;
  className?: string;
};

/** "LG" monogram — same artwork as public/favicon.svg. */
export function Logo({ size = 36, className }: LogoProps) {
  const gradId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#00E5CC" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#050b14" stroke={`url(#${gradId})`} strokeWidth="2.5" />
      <g fill="none" stroke={`url(#${gradId})`} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 19 V44 H26" />
        <path d="M47.5 22.5 A11.5 11.5 0 1 0 50.5 33 H41" />
      </g>
    </svg>
  );
}
