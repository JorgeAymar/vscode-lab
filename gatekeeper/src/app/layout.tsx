import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import Sidebar from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VSCode Lab | Soft Professional IDE",
  description: "Multi-user workspaces, AI chat, and integrated skills.",
  manifest: "/manifest.webmanifest",
  applicationName: "VSCode Lab",
  appleWebApp: {
    capable: true,
    title: "VSCode Lab",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2563eb" },
    { media: "(prefers-color-scheme: dark)", color: "#1d4ed8" },
  ],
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
