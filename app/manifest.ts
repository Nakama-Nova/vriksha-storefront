import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vriksha Studios · Wood Furniture & Carvings",
    short_name: "Vriksha Studios",
    description: "Handcrafted solid-wood furniture and carved temple art, made to order in our own workshop.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf6ec",
    theme_color: "#5a2a06",
    icons: [
      {
        src: "/brand/logo.png",
        sizes: "600x792",
        type: "image/png",
      },
    ],
  };
}
