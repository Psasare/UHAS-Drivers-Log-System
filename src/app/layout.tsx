import type { Metadata, Viewport } from "next";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  title: "UHAS Fleet, Fuel & Driver Activity Tracking System",
  description: "University of Health and Allied Sciences (UHAS) fleet, fuel, maintenance, and daily driver activity system.",
  appleWebApp: {
    capable: true,
    title: "UHAS Fleet",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b6e4f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
