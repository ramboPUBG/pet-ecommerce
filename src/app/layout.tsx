import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/toast-provider";
import { ProgressBar, CartSync } from "@/components";

const primaryFont = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PetSpots - Cửa hàng thú cưng trực tuyến",
  description: "PetSpots Vietnam - Thức ăn, phụ kiện và chăm sóc thú cưng chính hãng",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={`${primaryFont.variable} ${primaryFont.className} bg-white text-neutral-1 antialiased selection:bg-primary-6 selection:text-primary-1`}>
        <ProgressBar />
        <CartSync />
        <ToastProvider />
        {children}
      </body>
    </html>
  );
}

