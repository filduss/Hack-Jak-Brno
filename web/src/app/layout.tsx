import type { Metadata, Viewport } from "next";
import "./globals.css";

// System font stack (SF on Apple, Segoe UI on Windows): native, legible, nothing downloaded.

export const metadata: Metadata = {
  title: "Digital Ready",
  description: "Krátké posouzení digitálních dovedností pro zaměstnance FN Brno",
};

export const viewport: Viewport = {
  themeColor: "#f6f5f1",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="cs" className="h-full">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
