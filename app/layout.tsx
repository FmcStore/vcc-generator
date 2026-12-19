import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "guar",
  description: "Card number and one-time code utilities.",
};

export const viewport: Viewport = {
  themeColor: "#ececea",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="rpEG6W_variable paa25G_variable">
      <body>{children}</body>
    </html>
  );
}
