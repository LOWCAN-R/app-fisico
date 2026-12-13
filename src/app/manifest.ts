import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cuaderno: entrenamiento y nutrición",
    short_name: "Cuaderno",
    description: "Entrenamiento, nutrición y progreso",
    lang: "es-ES",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#121111",
    theme_color: "#121111",
    icons: [
      { src: "/icons/icono-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icono-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icono-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
