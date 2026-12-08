import type { MetadataRoute } from "next";

/**
 * Web app manifest — groundwork for installing VASI on a phone's home screen.
 * (A service worker for offline use is a later phase; see README.)
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VASI Management System",
    short_name: "VASI",
    description: "Daily work for the VASI Hotel team.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#14171a",
    theme_color: "#14171a",
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png" },
      { src: "/icon/512", sizes: "512x512", type: "image/png" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "My Tasks", url: "/tasks" },
      { name: "Reports", url: "/reports" },
      { name: "Report a problem", url: "/report" },
      { name: "Messages", url: "/messages" },
    ],
  };
}
