import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MODZ STOP LTD — Derby Vehicle Styling & Tinting Studio",
    short_name: "MODZ STOP",
    description:
      "Car window tinting, full & roof wrapping, PPF, custom body kits, de-chroming, de-badging, and bespoke steering wheel stitching in Derby.",
    start_url: "/",
    display: "standalone",
    background_color: "#050507",
    theme_color: "#050507",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
