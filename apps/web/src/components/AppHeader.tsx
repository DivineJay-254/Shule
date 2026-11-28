"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ClipboardCheck,
  Home,
  MessageSquare,
  User,
} from "lucide-react";

import { useShuleStore } from "@/lib/shule-store";

export default function AppHeader() {
  const pathname = usePathname();
  const { t } = useShuleStore();
  const [hasExpParam, setHasExpParam] = useState(false);

  useEffect(() => {
    const syncExpParam = () => {
      setHasExpParam(Boolean(new URLSearchParams(window.location.search).get("exp")));
    };
    syncExpParam();
    window.addEventListener("popstate", syncExpParam);
    return () => window.removeEventListener("popstate", syncExpParam);
  }, [pathname]);

  // Hide bottom bar on Teacher laptop portal, full-screen AI Tutor, Parent view, and active Lab bench (matching screenshots 3–9)
  const isTeacherRoute = pathname.startsWith("/teacher");
  const isTutorRoute = pathname.startsWith("/tutor");
  const isParentRoute = pathname.startsWith("/parent");
  const isActiveLabBench = pathname.startsWith("/labs") && hasExpParam;

  if (isTeacherRoute || isTutorRoute || isParentRoute || isActiveLabBench) {
    return null;
  }

  const bottomNav = [
    { href: "/", label: t.navLearning, icon: Home },
    { href: "/learn", label: t.navLibrary, icon: BookOpen },
    { href: "/quiz", label: t.navAssessments, icon: ClipboardCheck },
    { href: "/tutor", label: t.navStudyHelp, icon: MessageSquare },
    { href: "/profile", label: t.navProfile, icon: User },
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
