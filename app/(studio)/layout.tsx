import type { Metadata, Viewport } from "next";
import "./studio-root.css";

export const metadata: Metadata = {
  title: "Smile Care — Control Room",
  description: "Smile Care Medical Center content and patient booking control room",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function StudioRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body className="scmc-studio-body">
        <main className="scmc-studio-shell">{children}</main>
      </body>
    </html>
  );
}
