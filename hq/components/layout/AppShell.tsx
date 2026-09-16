"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, GraduationCap, Home, Sparkles, StickyNote } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarNav } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CommandPalette, type SearchEntry } from "./CommandPalette";

export interface AppShellProps {
  user: { name: string; email: string | null; mode: "local" | "supabase" };
  certifications: { slug: string; shortName: string; status: string }[];
  searchEntries: SearchEntry[];
  notifications: { id: string; text: string; href?: string }[];
  theme: "system" | "light" | "dark";
  children: React.ReactNode;
}

const STORAGE_KEY = "hq.sidebar.collapsed";

export function AppShell({ user, certifications, searchEntries, notifications, theme, children }: AppShellProps) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(STORAGE_KEY) === "1");
    } catch {}
  }, []);

  React.useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      root.classList.toggle("dark", dark);
    };
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggle = () => {
    setCollapsed((c) => {
      try {
        localStorage.setItem(STORAGE_KEY, c ? "0" : "1");
      } catch {}
      return !c;
    });
  };

  const primaryCert = certifications.find((c) => c.status === "active");
  const bottomNav = [
    { href: "/", label: "Home", icon: Home, exact: true },
    { href: primaryCert ? `/certifications/${primaryCert.slug}` : "/certifications", label: "Certify", icon: GraduationCap },
    { href: "/knowledge", label: "Knowledge", icon: BookOpen },
    { href: "/ask", label: "Ask", icon: Sparkles },
    { href: "/notes", label: "Notes", icon: StickyNote },
  ];

  return (
    <TooltipProvider delayDuration={200}>
      <div className="min-h-screen">
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-40 hidden border-r border-sidebar-border transition-[width] duration-200 lg:block",
            collapsed ? "w-[64px]" : "w-[248px]",
          )}
        >
          <SidebarNav certifications={certifications} collapsed={collapsed} onToggle={toggle} />
        </aside>

        <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
          <DialogContent hideClose className="left-0 top-0 h-full w-[280px] max-w-[85vw] translate-x-0 translate-y-0 rounded-none border-0 p-0 data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left">
            <DialogTitle className="sr-only">Navigation</DialogTitle>
            <SidebarNav certifications={certifications} collapsed={false} onToggle={() => setMobileOpen(false)} onNavigate={() => setMobileOpen(false)} className="h-full" />
          </DialogContent>
        </Dialog>

        <div className={cn("flex min-h-screen flex-col transition-[padding] duration-200", collapsed ? "lg:pl-[64px]" : "lg:pl-[248px]")}>
          <Topbar
            userName={user.name}
            userEmail={user.email}
            mode={user.mode}
            notifications={notifications}
            onOpenMenu={() => setMobileOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
          />
          <main className="flex-1 pb-20 lg:pb-0">{children}</main>
        </div>

        <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-card/95 backdrop-blur lg:hidden" aria-label="Mobile">
          {bottomNav.map((item) => {
            const Icon = item.icon;
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn("flex flex-1 flex-col items-center gap-0.5 py-2 text-2xs font-medium", active ? "text-primary" : "text-muted-foreground")}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2 : 1.75} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} entries={searchEntries} />
      </div>
    </TooltipProvider>
  );
}
