"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import type { SavedItemType } from "@/modules/core/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toggleSavedAction } from "@/app/actions";

export function SaveButton({ itemType, itemId, saved, label }: { itemType: SavedItemType; itemId: string; saved: boolean; label?: boolean }) {
  const [isSaved, setIsSaved] = React.useState(saved);
  const [pending, start] = React.useTransition();
  const router = useRouter();
  return (
    <Button
      variant="ghost"
      size={label ? "sm" : "icon-sm"}
      aria-pressed={isSaved}
      aria-label={isSaved ? "Remove from saved" : "Save"}
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await toggleSavedAction(itemType, itemId);
          setIsSaved(res.saved);
          router.refresh();
        })
      }
    >
      <Bookmark className={cn("h-4 w-4", isSaved && "fill-primary text-primary")} />
      {label && (isSaved ? "Saved" : "Save")}
    </Button>
  );
}
