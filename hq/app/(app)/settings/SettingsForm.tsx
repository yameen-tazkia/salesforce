"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { Theme, UserSettings } from "@/modules/core/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { updateSettingsAction } from "@/app/actions";

export function SettingsForm({ settings }: { settings: UserSettings }) {
  const router = useRouter();
  const [displayName, setDisplayName] = React.useState(settings.displayName);
  const [daily, setDaily] = React.useState(String(settings.dailyStudyMinutes));
  const [session, setSession] = React.useState(String(settings.preferredSessionMinutes));
  const [theme, setTheme] = React.useState<Theme>(settings.theme);
  const [pending, start] = React.useTransition();
  const [saved, setSaved] = React.useState(false);

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          await updateSettingsAction({ displayName, dailyStudyMinutes: Number(daily), preferredSessionMinutes: Number(session), theme });
          try {
            localStorage.setItem("hq.theme", theme);
          } catch {}
          setSaved(true);
          router.refresh();
        });
      }}
    >
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="displayName">Display name</Label>
        <Input id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="daily">Daily study goal (minutes)</Label>
        <Input id="daily" type="number" min={5} max={480} value={daily} onChange={(e) => setDaily(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="session">Preferred session length (minutes)</Label>
        <Input id="session" type="number" min={5} max={180} value={session} onChange={(e) => setSession(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="theme">Theme</Label>
        <Select id="theme" value={theme} onChange={(e) => setTheme(e.target.value as Theme)}>
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </Select>
      </div>
      <div className="flex items-end gap-3 sm:col-span-2">
        <Button type="submit" disabled={pending}>
          Save settings
        </Button>
        {saved && !pending && <span className="text-xs text-success">Saved.</span>}
      </div>
    </form>
  );
}
