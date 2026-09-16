"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, LogOut, Menu, Search, Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/misc";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export interface TopbarProps {
  userName: string;
  userEmail: string | null;
  mode: "local" | "supabase";
  notifications: { id: string; text: string; href?: string }[];
  onOpenMenu: () => void;
  onOpenSearch: () => void;
}

export function Topbar({ userName, userEmail, mode, notifications, onOpenMenu, onOpenSearch }: TopbarProps) {
  const initials = userName
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur sm:px-4 lg:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMenu} aria-label="Open navigation">
        <Menu className="h-5 w-5" />
      </Button>

      <button
        type="button"
        onClick={onOpenSearch}
        className="flex h-9 flex-1 items-center gap-2 rounded-md border border-input bg-card px-3 text-sm text-muted-foreground shadow-sm transition-colors hover:bg-accent sm:max-w-md"
        aria-label="Search"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Search certifications, topics, questions…</span>
        <span className="hidden items-center gap-1 sm:flex">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <div className="ml-auto flex items-center gap-1">
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
                  <Bell className="h-[18px] w-[18px]" />
                  {notifications.length > 0 && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />}
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent>Notifications</TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            {notifications.length === 0 ? (
              <p className="px-2 py-3 text-sm text-muted-foreground">You&apos;re all caught up.</p>
            ) : (
              notifications.map((n) =>
                n.href ? (
                  <DropdownMenuItem key={n.id} asChild>
                    <Link href={n.href} className="cursor-pointer">
                      {n.text}
                    </Link>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem key={n.id}>{n.text}</DropdownMenuItem>
                ),
              )
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2 px-1.5" aria-label="Account menu">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-soft text-2xs font-bold text-primary">{initials}</span>
              <span className="hidden text-sm sm:inline">{userName}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <span className="block text-foreground">{userName}</span>
              <span className="block truncate font-normal">{userEmail ?? (mode === "local" ? "Local mode · single user" : "")}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings" className="cursor-pointer">
                <Settings /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings#profile" className="cursor-pointer">
                <User /> Profile
              </Link>
            </DropdownMenuItem>
            {mode === "supabase" && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <a href="/auth/signout" className="cursor-pointer">
                    <LogOut /> Sign out
                  </a>
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
