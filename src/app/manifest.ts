import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UHAS Fleet, Fuel & Driver Activity System",
    short_name: "UHAS Fleet",
    description: "Offline-capable driver check-in, trip logging, fuel, and fleet management for UHAS.",
    start_url: "/driver",
    display: "standalone",
    background_color: "#f3f6f4",
    theme_color: "#023C14",
    icons: [
      {
        src: "/images/uhas-crest.png",
        sizes: "275x275",
        type: "image/png",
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
