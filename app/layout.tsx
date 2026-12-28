import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SiteChrome from "./components/SiteChrome";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "3DInsights — Spatial Knowledge Platform",
    template: "%s | 3DInsights",
  },
  description:
    "Explore interactive 3D models, connect visual structures to real concepts, and build deeper understanding through spatial learning.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${inter.variable} min-h-screen w-full antialiased`}>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
