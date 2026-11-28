"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BookOpen,
  ClipboardCheck,
  Home,
  MessageSquare,
  User,
} from "lucide-react";

function BottomNavInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Hide bottom bar on Teacher laptop portal, full-screen AI Tutor, Parent view, and active Lab bench (matching screenshots 3–9)
  const isTeacherRoute = pathname.startsWith("/teacher");
  const isTutorRoute = pathname.startsWith("/tutor");
  const isParentRoute = pathname.startsWith("/parent");
  const isActiveLabBench = pathname.startsWith("/labs") && Boolean(searchParams.get("exp"));

  if (isTeacherRoute || isTutorRoute || isParentRoute || isActiveLabBench) {
    return null;
  }

  const bottomNav = [
    { href: "/", label: "Learning", icon: Home },
    { href: "/learn", label: "Library", icon: BookOpen },
    { href: "/quiz", label: "Assessments", icon: ClipboardCheck },
    { href: "/tutor", label: "Study Help", icon: MessageSquare },
    { href: "/profile", label: "Profile", icon: User },
  ];

  return (
    <nav className="bottom-nav" aria-label="Student navigation">
      {bottomNav.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/"
            ? pathname === "/"
            : item.href === "/learn"
              ? pathname.startsWith("/learn") || pathname.startsWith("/labs")
              : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} className={active ? "active" : ""}>
            <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function AppHeader() {
  return (
    <Suspense fallback={null}>
      <BottomNavInner />
    </Suspense>
  );
}
