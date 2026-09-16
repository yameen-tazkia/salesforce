"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { buildNav } from "@/lib/nav";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { HqMark } from "./HqMark";

export interface SidebarProps {
  certifications: { slug: string; shortName: string; status: string }[];
  collapsed: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
  className?: string;
}

export function SidebarNav({ certifications, collapsed, onToggle, onNavigate, className }: SidebarProps) {
  const pathname = usePathname();
  const sections = React.useMemo(() => buildNav(certifications), [certifications]);

  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <div className={cn("flex h-full flex-col bg-sidebar text-sidebar-foreground", className)}>
      <div className={cn("flex h-14 items-center border-b border-sidebar-border", collapsed ? "justify-center px-2" : "gap-2.5 px-4")}>
        <Link href="/" onClick={onNavigate} className="flex items-center gap-2.5" aria-label="Salesforce Intelligence HQ home">
          <HqMark className="h-7 w-7" />
          {!collapsed && (
            <span className="leading-tight">
              <span className="block text-[13px] font-semibold tracking-tight">Salesforce Intelligence</span>
              <span className="block text-2xs font-semibold uppercase tracking-[0.18em] text-sidebar-muted">HQ</span>
            </span>
          )}
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3 scrollbar-thin" aria-label="Primary">
        {sections.map((section, si) => (
          <div key={section.label ?? si} className={cn(si > 0 && "mt-4")}>
            {section.label && !collapsed && (
              <p className="mb-1 px-2.5 text-2xs font-semibold uppercase tracking-[0.16em] text-sidebar-muted">{section.label}</p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = isActive(item.href, item.exact);
                const Icon = item.icon;
                const link = (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-md px-2.5 py-[7px] text-[13px] font-medium transition-colors",
                      collapsed && "justify-center px-0",
                      active ? "bg-sidebar-active text-white" : "text-sidebar-foreground/75 hover:bg-sidebar-active/60 hover:text-white",
                    )}
                  >
                    <Icon className={cn("h-4 w-4 shrink-0", active ? "text-primary-foreground" : "text-sidebar-muted group-hover:text-sidebar-foreground")} strokeWidth={1.75} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {!collapsed && item.comingSoon && (
                      <span className="ml-auto rounded border border-sidebar-border px-1 text-[9px] font-semibold uppercase tracking-wider text-sidebar-muted">Soon</span>
                    )}
                  </Link>
                );
                return (
                  <li key={item.href}>
                    {collapsed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>{link}</TooltipTrigger>
                        <TooltipContent side="right">{item.label}</TooltipContent>
                      </Tooltip>
                    ) : (
                      link
                    )}
                    {!collapsed && item.children && item.children.length > 0 && (
                      <ul className="ml-[18px] mt-0.5 space-y-0.5 border-l border-sidebar-border pl-3">
                        {item.children.map((child) => {
                          const childActive = isActive(child.href);
                          return (
                            <li key={child.href}>
                              <Link
                                href={child.href}
                                onClick={onNavigate}
                                aria-current={childActive ? "page" : undefined}
                                className={cn(
                                  "block truncate rounded-md px-2 py-1.5 text-xs transition-colors",
                                  childActive ? "text-white" : "text-sidebar-foreground/65 hover:text-white",
                                )}
                              >
                                {child.label}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-2">
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-sidebar-muted transition-colors hover:bg-sidebar-active/60 hover:text-white",
            collapsed && "justify-center px-0",
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </div>
  );
}
