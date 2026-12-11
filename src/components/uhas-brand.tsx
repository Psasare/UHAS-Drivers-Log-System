import Link from "next/link";

export function UhasEmblem({ size = 36 }: { size?: number }) {
  return (
    <img
      src="/images/uhas-crest.png"
      alt="UHAS Crest"
      width={size}
      height={size}
      style={{ width: size, height: size, objectFit: "contain", display: "block", flexShrink: 0 }}
    />
  );
}

export function UhasFullLogo({ className = "uhas-logo-img" }: { className?: string }) {
  return (
    <img
      src="/images/uhas-logo.png"
      alt="University of Health and Allied Sciences — Health for Development"
      width={912}
      height={259}
      className={className}
    />
  );
}

export function BrandHeader({
  href = "/",
  subtitle = "Fleet & Driver Activity",
  rightSlot,
}: {
  href?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href={href} className="brand-lockup" aria-label="University of Health and Allied Sciences — Fleet Home">
          <UhasFullLogo />
          {subtitle && (
            <>
              <span className="brand-divider" aria-hidden="true" />
              <span className="brand-module">{subtitle}</span>
            </>
          )}
        </Link>
        {rightSlot && <div className="row">{rightSlot}</div>}
      </div>
    </header>
  );
}
