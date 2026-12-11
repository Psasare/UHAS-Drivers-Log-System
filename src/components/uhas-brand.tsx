import Link from "next/link";

export function UhasEmblem({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="#023C14" />
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="10.25" stroke="#9BE6A1" strokeOpacity="0.28" strokeWidth="1.5" />
      <path
        d="M11 24.5C11 18.7 15.2 13 21.5 13H28.5V16.8H21.8C17.9 16.8 15 19.6 15 23.4V27H11V24.5Z"
        fill="#FFFFFF"
      />
      <circle cx="26.5" cy="24.5" r="3.5" fill="#F3EC18" />
    </svg>
  );
}

export function BrandHeader({
  href = "/",
  subtitle = "University of Health and Allied Sciences",
  rightSlot,
}: {
  href?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href={href} className="brand-lockup">
          <UhasEmblem size={34} />
          <span>
            UHAS Fleet
            <span className="brand-sub">{subtitle}</span>
          </span>
        </Link>
        {rightSlot && <div className="row">{rightSlot}</div>}
      </div>
    </header>
  );
}

