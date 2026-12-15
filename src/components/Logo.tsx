import { useId } from "react";

/*
 * Brand marks, generated from geometric "stencil" glyphs (thick strokes, cut
 * gaps, slanted terminals). Same artwork as public/favicon.svg.
 */

type MarkProps = { height?: number; className?: string; title?: string };

/** "LUCAS GOMES" wordmark: white + accent gradient. */
export function Wordmark({ height = 26, className, title = "Lucas Gomes" }: MarkProps) {
  const gid = useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-1 -1 526 62"
      height={height}
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="524" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0.45" stopColor="#00E5CC" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <polygon fill="#ffffff" points="0,0 11,0 11,60 0,60"/>
<polygon fill="#ffffff" points="16,49 38,49 33,60 16,60"/>
<polygon fill="#ffffff" points="79,0 90,0 90,60 79,60"/>
<path fill="none" stroke="#ffffff" strokeWidth="11" strokeLinejoin="bevel" d="M 51.5 0 V 38 A 16.5 16.5 0 0 0 68 54.5 H 73.5"/>
<path fill="none" stroke="#ffffff" strokeWidth="11" strokeLinejoin="bevel" d="M 138 5.5 H 128 A 24.5 24.5 0 0 0 103.74 26.59"/>
<path fill="none" stroke="#ffffff" strokeWidth="11" strokeLinejoin="bevel" d="M 103.74 33.41 A 24.5 24.5 0 0 0 128 54.5 H 138"/>
<polygon fill="#ffffff" points="146,60 165,0 177,0 196,60 184,60 171,19 158,60"/>
<path fill="none" stroke="#ffffff" strokeWidth="11" strokeLinejoin="bevel" d="M 244 5.5 H 221.25 A 12.25 12.25 0 0 0 221.25 30"/>
<path fill="none" stroke="#ffffff" strokeWidth="11" strokeLinejoin="bevel" d="M 226.75 30 A 12.25 12.25 0 0 1 226.75 54.5 H 204"/>
<path fill="none" stroke={`url(#${gid})`} strokeWidth="11" strokeLinejoin="bevel" d="M 304 5.5 H 290 A 24.5 24.5 0 0 0 265.74 26.59"/>
<path fill="none" stroke={`url(#${gid})`} strokeWidth="11" strokeLinejoin="bevel" d="M 265.74 33.41 A 24.5 24.5 0 0 0 290 54.5 H 298.5 V 30.5 H 284"/>
<path fill="none" stroke={`url(#${gid})`} strokeWidth="11" strokeLinejoin="bevel" d="M 323.92 10.69 A 24.5 24.5 0 0 1 358.31 45.08"/>
<path fill="none" stroke={`url(#${gid})`} strokeWidth="11" strokeLinejoin="bevel" d="M 354.08 49.31 A 24.5 24.5 0 0 1 319.69 14.92"/>
<path fill="none" stroke={`url(#${gid})`} strokeWidth="11" strokeLinejoin="bevel" d="M 379.5 60 V 5.5 L 400 36"/>
<path fill="none" stroke={`url(#${gid})`} strokeWidth="11" strokeLinejoin="bevel" d="M 406 36 L 426.5 5.5 V 60"/>
<polygon fill={`url(#${gid})`} points="440,0 451,0 451,60 440,60"/>
<polygon fill={`url(#${gid})`} points="456,0 476,0 472,11 456,11"/>
<polygon fill={`url(#${gid})`} points="456,24.5 472,24.5 468,35.5 456,35.5"/>
<polygon fill={`url(#${gid})`} points="456,49 476,49 472,60 456,60"/>
<path fill="none" stroke={`url(#${gid})`} strokeWidth="11" strokeLinejoin="bevel" d="M 524 5.5 H 501.25 A 12.25 12.25 0 0 0 501.25 30"/>
<path fill="none" stroke={`url(#${gid})`} strokeWidth="11" strokeLinejoin="bevel" d="M 506.75 30 A 12.25 12.25 0 0 1 506.75 54.5 H 484"/>

    </svg>
  );
}

/** "LG" monogram in a rounded square (app icon / favicon). */
export function LogoMark({ height = 36, className }: MarkProps) {
  const gid = useId();
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width={height} height={height} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="90" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0.35" stopColor="#00E5CC" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id={`${gid}b`} x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#00E5CC" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="114" height="114" rx="28" fill="#050b14" stroke={`url(#${gid}b)`} strokeWidth="5"/>
<g transform="translate(22.2 34.8) scale(0.84)"><polygon fill="#ffffff" points="0,0 11,0 11,60 0,60"/>
<polygon fill="#ffffff" points="16,49 38,49 33,60 16,60"/>
<path fill="none" stroke={`url(#${gid})`} strokeWidth="11" strokeLinejoin="bevel" d="M 90 5.5 H 76 A 24.5 24.5 0 0 0 51.74 26.59"/>
<path fill="none" stroke={`url(#${gid})`} strokeWidth="11" strokeLinejoin="bevel" d="M 51.74 33.41 A 24.5 24.5 0 0 0 76 54.5 H 84.5 V 30.5 H 70"/>
</g>
    </svg>
  );
}
