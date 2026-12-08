import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UHAS Fleet, Fuel & Driver Activity Tracking System",
  description: "University of Health and Allied Sciences (UHAS) fleet, fuel, maintenance, and daily driver activity system.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
