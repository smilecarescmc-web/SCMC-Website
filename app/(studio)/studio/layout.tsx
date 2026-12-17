import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Smile Care — Control Room",
  description: "Smile Care Medical Center content and patient booking control room",
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>{children}</>
  );
}
