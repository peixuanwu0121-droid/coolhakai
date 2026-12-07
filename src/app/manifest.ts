import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "HakkaPulse｜客語微學習", short_name: "HakkaPulse", description: "每天三分鐘，讓客語成為生活的一部分。", start_url: "/", display: "standalone", background_color: "#f8f7f4", theme_color: "#26382e", orientation: "portrait", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }] };
}
