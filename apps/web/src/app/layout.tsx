import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import OfflineRegister from "./offline-register";

export const metadata: Metadata = {
  title: "Shule — Learning without boundaries",
  description: "A learning ecosystem for lessons, practice and virtual science labs."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><OfflineRegister/><div className="shell">
    <header className="topbar">
      <Link href="/" className="brand">shule<small>LEARNING WITHOUT BOUNDARIES</small></Link>
      <nav className="nav">
        <Link href="/learn">Learn</Link><Link href="/labs">Labs</Link><Link href="/tutor">AI Tutor</Link><Link href="/teacher">Teacher</Link>
      </nav>
    </header>
    {children}
    <footer className="footer">Shule · Learn, practise, discover. Virtual experiments are simulations and complement—not replace—physical practical work.</footer>
  </div></body></html>;
}
