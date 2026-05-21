import "antd/dist/reset.css";
import "./globals.css";

import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import { AntdProvider } from "@/components/AntdProvider";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Radar Emas",
  description: "Pantau harga emas, berita, dan simulasi jual beli emas Indonesia.",
  icons: {
    icon: "/radar_emas_icon.webp",
    apple: "/radar_emas_icon.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={sourceSans.variable}>
        <AntdProvider>{children}</AntdProvider>
      </body>
    </html>
  );
}
