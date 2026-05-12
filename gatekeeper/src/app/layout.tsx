import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import Sidebar from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VSCode Lab | Technical Luxury Platform",
  description: "Stitch-Certified industrial development environment with AI assistance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" data-scroll-behavior="smooth" className="h-full antialiased scroll-smooth">
      <body className={`${inter.className} min-h-full`}>
        <Providers>
          <div className="flex h-screen overflow-hidden bg-white">
            <Sidebar />
            <main id="main-content" className="flex-1 h-full overflow-y-auto relative bg-[#f8f9fc]">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
