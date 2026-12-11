import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "UHAS Vehicle & Driver Activity Log System",
  description:
    "University of Health and Allied Sciences (UHAS), Ho — daily driver activity logs, assigned vehicle records, daily car expenses, servicing, and department reports.",
  icons: {
    icon: "/images/uhas-crest.png",
    apple: "/images/uhas-crest.png",
  },
  appleWebApp: {
    capable: true,
    title: "UHAS Fleet",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#023C14",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
