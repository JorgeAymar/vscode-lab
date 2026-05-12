"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/context/ThemeContext";
import { LanguageProvider } from "@/context/LanguageContext";
import AIAssistant from "./AIAssistant";
import { usePathname } from "next/navigation";

export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/register" || pathname === "/forgot-password";
  const isAILabPage = pathname === "/ai-chat";

  return (
    <SessionProvider>
      <LanguageProvider>
        <ThemeProvider>
          <main id="main-content" className="h-full">
            {children}
          </main>
          {!isAuthPage && !isAILabPage && <AIAssistant />}
        </ThemeProvider>
      </LanguageProvider>
    </SessionProvider>
  );
}
