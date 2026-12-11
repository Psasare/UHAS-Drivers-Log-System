import Link from "next/link";

export function UhasEmblem({ size = 34 }: { size?: number }) {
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

export function UhasFullLogo({
  height = 50,
  className = "uhas-logo-img",
}: {
  height?: number;
  className?: string;
}) {
  const width = Math.round(height * (912 / 259));
  return (
    <img
      src="/images/uhas-logo.png"
      alt="University of Health and Allied Sciences — Health for Development"
      width={width}
      height={height}
      className={className}
      style={{
        display: "block",
        height,
        width: "auto",
        maxWidth: "100%",
        objectFit: "contain",
        flexShrink: 0,
      }}
    />
  );
}

export function UhasFleetLockup({
  href = "/",
  subtitle = "Fleet & Driver Activity",
}: {
  href?: string;
  subtitle?: string;
}) {
  return (
    <Link
      href={href}
      className="fleet-lockup"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        color: "#0b1a10",
        textDecoration: "none",
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      <UhasEmblem size={34} />
      <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
        <span className="fleet-lockup-title" style={{ fontSize: "0.95rem", fontWeight: 700, color: "#0b1a10" }}>
          UHAS Fleet
        </span>
        <span className="fleet-lockup-sub" style={{ fontSize: "0.74rem", fontWeight: 500, color: "#516659" }}>
          {subtitle}
        </span>
      </span>
    </Link>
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
    <header className="topbar" style={{ width: "100%", background: "#ffffff" }}>
      <div
        className="topbar-inner"
        style={{
          width: "100%",
          maxWidth: "100%",
          margin: 0,
          padding: "10px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <Link
          href={href}
          className="brand-lockup"
          aria-label="University of Health and Allied Sciences"
          style={{ display: "inline-flex", alignItems: "center", flexShrink: 0, marginRight: "auto" }}
        >
          <UhasFullLogo height={50} />
        </Link>
        <div
          className="topbar-right"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 18,
            flexWrap: "wrap",
            marginLeft: "auto",
          }}
        >
          {rightSlot && (
            <div className="row" style={{ flexWrap: "nowrap", gap: 10 }}>
              {rightSlot}
            </div>
          )}
          <UhasFleetLockup href={href} subtitle={subtitle} />
        </div>
      </div>
    </header>
  );
}
