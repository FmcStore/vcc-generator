import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Toolkit",
  description: "Card number and one-time code utilities.",
  icons: [{ url: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
};

export const viewport: Viewport = {
  themeColor: "#08080b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="rpEG6W_variable paa25G_variable">
      <body>{children}</body>
    </html>
  );
}
