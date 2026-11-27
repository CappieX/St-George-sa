import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ቅዱስ ጊዮርጊስ ስፖርት ክለብ",
    short_name: "ቅዱስ ጊዮርጊስ",
    description:
      "የቅዱስ ጊዮርጊስ ስፖርት ክለብ ዜና፣ ቡድኖች፣ ጨዋታዎችና ቅርስ።",
    start_url: "/am",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait-primary",
    background_color: "#FAF6EC",
    theme_color: "#B51F2B",
    lang: "am",
    dir: "ltr",
    categories: ["sports", "news"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
