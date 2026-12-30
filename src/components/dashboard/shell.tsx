"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Clock,
  ExternalLink,
  FileBadge2,
  Hospital,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  QrCode,
  Store,
  UserCheck,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

interface DashboardShellProps {
  userName: string;
  userEmail: string;
  pharmacyName: string;
  pharmacySlug: string;
  pharmacyType: "retail" | "hospital";
  children: React.ReactNode;
}

const navLinks = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "Profile & Contact", href: "/dashboard/profile", icon: Store },
  { label: "Drug Licences", href: "/dashboard/licences", icon: FileBadge2 },
  { label: "Pharmacist", href: "/dashboard/pharmacist", icon: UserCheck },
  { label: "Inventory & Stock", href: "/dashboard/inventory", icon: Package },
  { label: "QR & Poster", href: "/dashboard/qr", icon: QrCode },
  { label: "Update History", href: "/dashboard/history", icon: Clock },
  { label: "Alerts & Plan", href: "/dashboard/billing", icon: Bell },
];

export function DashboardShell({
  userName,
  userEmail,
  pharmacyName,
  pharmacySlug,
  pharmacyType,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <Link href="/">
          <BrandLogo size="sm" />
        </Link>
        <button
          type="button"
          className="lg:hidden rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          onClick={() => setMobileOpen(false)}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-slate-100 px-4 py-4">
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/80">
          <div className="font-bold text-slate-900 text-sm truncate">
            {pharmacyName}
          </div>
          <div className="mt-1 flex items-center gap-2">
            <Badge tone={pharmacyType === "hospital" ? "purple" : "green"}>
              {pharmacyType === "hospital" ? (
                <>
                  <Hospital className="h-3 w-3" /> Hospital
                </>
              ) : (
                <>
                  <Store className="h-3 w-3" /> Retail
                </>
              )}
            </Badge>
          </div>
          <Link
            href={`/${pharmacySlug}`}
            target="_blank"
            className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
          >
            View public website
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navLinks.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-700 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="mb-3 px-1">
          <div className="text-sm font-semibold text-slate-900 truncate">
            {userName}
          </div>
          <div className="text-xs text-slate-500 truncate">{userEmail}</div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 border-r border-slate-200 bg-white sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white h-full shadow-xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-bold text-slate-900 truncate max-w-[190px]">
            {pharmacyName}
          </span>
          <Link
            href={`/${pharmacySlug}`}
            className="text-xs font-semibold text-brand-700"
          >
            Public →
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
