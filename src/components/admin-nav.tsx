"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  href: string;
  label: string;
}

export function AdminNav({
  canAudit,
  canManageUsers = false,
}: {
  canAudit: boolean;
  canManageUsers?: boolean;
}) {
  const pathname = usePathname();
  const items: NavItem[] = [
    ...(canManageUsers ? [{ href: "/admin/users", label: "Users" }] : []),
    { href: "/admin/vehicles", label: "Vehicles" },
    { href: "/admin/drivers", label: "Drivers" },
    { href: "/admin/tracking", label: "Map Tracking" },
    { href: "/admin/fuel", label: "Fuel Approvals" },
    { href: "/admin/maintenance", label: "Maintenance" },
    { href: "/admin/anomalies", label: "Anomalies" },
    { href: "/admin/alerts", label: "Alerts" },
    { href: "/admin/reports", label: "Reports" },
    { href: "/admin/locations", label: "Campus Points" },
    { href: "/admin/departments", label: "Departments" },
    ...(canAudit ? [{ href: "/admin/audit-logs", label: "Audit Logs" }] : []),
  ];

  return (
    <nav className="nav-rail" aria-label="Fleet administration sections">
      {items.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-pill ${isActive ? "nav-pill-active" : ""}`}
            aria-current={isActive ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

