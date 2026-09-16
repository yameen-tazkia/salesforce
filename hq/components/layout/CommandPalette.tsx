"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { ArrowRight, BookOpen, GraduationCap, Hash, Home, Search, Settings, Sparkles, StickyNote } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export interface SearchEntry {
  id: string;
  group: "Navigate" | "Certifications" | "Domains" | "Topics" | "Actions";
  label: string;
  hint?: string;
  href: string;
  keywords?: string[];
}

export function CommandPalette({ open, onOpenChange, entries }: { open: boolean; onOpenChange: (o: boolean) => void; entries: SearchEntry[] }) {
  const router = useRouter();
  const groups = React.useMemo(() => {
    const order: SearchEntry["group"][] = ["Actions", "Navigate", "Certifications", "Domains", "Topics"];
    return order.map((g) => ({ name: g, items: entries.filter((e) => e.group === g) })).filter((g) => g.items.length > 0);
  }, [entries]);

  const iconFor = (g: SearchEntry["group"]) => {
    switch (g) {
      case "Navigate":
        return Home;
      case "Certifications":
        return GraduationCap;
      case "Domains":
        return BookOpen;
      case "Topics":
        return Hash;
      case "Actions":
        return Sparkles;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideClose className="top-[15%] max-w-xl translate-y-0 gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Search and commands</DialogTitle>
        <Command label="Global search" className="flex flex-col" loop>
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Command.Input
              autoFocus
              placeholder="Search certifications, domains, topics, or jump to a page…"
              className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Command.List className="max-h-[60vh] overflow-y-auto p-2 scrollbar-thin">
            <Command.Empty className="px-3 py-8 text-center text-sm text-muted-foreground">No results.</Command.Empty>
            {groups.map((g) => {
              const Icon = iconFor(g.name);
              return (
                <Command.Group key={g.name} heading={g.name} className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-2xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground">
                  {g.items.map((item) => (
                    <Command.Item
                      key={item.id}
                      value={`${item.label} ${item.hint ?? ""} ${(item.keywords ?? []).join(" ")}`}
                      onSelect={() => {
                        onOpenChange(false);
                        router.push(item.href);
                      }}
                      className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-2 text-sm aria-selected:bg-accent"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.hint && <span className="truncate text-xs text-muted-foreground">{item.hint}</span>}
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                    </Command.Item>
                  ))}
                </Command.Group>
              );
            })}
          </Command.List>
          <div className="flex items-center gap-3 border-t border-border px-3 py-2 text-2xs text-muted-foreground">
            <span>↑↓ navigate</span>
            <span>↵ open</span>
            <span>esc close</span>
            <span className="ml-auto flex items-center gap-1">
              <StickyNote className="h-3 w-3" /> Global search grows with Knowledge Hub
            </span>
            <Settings className="hidden" />
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
