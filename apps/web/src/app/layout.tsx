import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import OfflineRegister from "./offline-register";
import { ShuleStoreProvider } from "@/lib/shule-store";
import AppHeader from "@/components/AppHeader";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-dm-sans",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "Shule — Learning without boundaries",
  description:
    "The whole school, in one phone. 93 virtual experiments, offline AI tutor, instant quizzes, and teacher-parent sync.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${dmSans.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body>
        <OfflineRegister />
        <ShuleStoreProvider>
          <div className="shell">
            <AppHeader />
            {children}
          </div>
        </ShuleStoreProvider>
      </body>
    </html>
  );
}
