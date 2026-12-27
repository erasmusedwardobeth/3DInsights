import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SiteChrome from "./components/SiteChrome"


const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "3DInsights",
  description: "Ahmadu Bello University 3D Models Learning Management Sytsem",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`w-full scroll-smooth ${inter.className}`}
      >
        <SiteChrome><main className="min-h-screen w-full">{children}</main></SiteChrome>
      </body>
    </html>
  );
}
