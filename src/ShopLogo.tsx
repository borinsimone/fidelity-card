import { useId } from "react";

/** Cloud and drop, redrawn from the shop's public profile. Replace with the original artwork. */
export default function ShopLogo({
  size = 40,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const id = useId();
  return (
    <svg
      className={`shop-logo ${className}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={id}
          x1="10"
          y1="14"
          x2="54"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#2f7bff" />
          <stop offset=".5" stopColor="#8a4dff" />
          <stop offset="1" stopColor="#ff3fa4" />
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`}>
        <circle cx="15" cy="23" r="8" />
        <circle cx="23" cy="13.5" r="8.5" />
        <circle cx="35" cy="10.5" r="8.5" />
        <circle cx="46" cy="16" r="7.5" />
        <circle cx="50.5" cy="25" r="6.5" />
        <circle cx="40" cy="26" r="7.5" />
        <circle cx="25" cy="26" r="7.5" />
        <circle cx="33" cy="20" r="10" />
        <path d="M26 30c4 1.5 5 5 5 8.5 0 5-6.5 8-6.5 14.5a8 8 0 0 0 16 0c0-6.5-6.5-9.5-6.5-14.5 0-3.5 1.5-7 6-8.5Z" />
      </g>
      <g
        className="logo-shine"
        fill="none"
        stroke="#fff"
        strokeOpacity=".7"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <path d="M28 53a4.5 4.5 0 0 0 3.2 4.4M18 12.5a5 5 0 0 1 4-3.8M44 11.5a5 5 0 0 1 4.3 2.8" />
      </g>
    </svg>
  );
}
