import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UHAS Fleet, Fuel & Driver Activity System",
    short_name: "UHAS Fleet",
    description: "Offline-capable driver check-in, trip logging, fuel, and fleet management for UHAS.",
    start_url: "/driver",
    display: "standalone",
    background_color: "#f6f8f7",
    theme_color: "#0b6e4f",
    icons: [
      {
        src: "/icons/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
