import { Moon, Sun } from "lucide-react";
import { setTheme, useTheme, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Header button: one tap flips between light and dark. */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme();
  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={cn(
        "relative grid size-11 shrink-0 place-items-center rounded-full text-foreground hover:bg-surface-raised",
        className,
      )}
    >
      <Sun
        className={cn("absolute size-5", theme === "dark" && "hidden")}
        aria-hidden="true"
      />
      <Moon
        className={cn("absolute size-5", theme === "light" && "hidden")}
        aria-hidden="true"
      />
    </button>
  );
}

/** A Light / Dark segmented control, for the "Make it yours" card. Drives the same site-wide theme. */
export function ThemeSwitch() {
  const theme = useTheme();
  return (
    <div role="group" aria-label="Appearance" className="relative inline-grid grid-cols-2 rounded-full bg-surface-raised p-1.5">
      <span
        aria-hidden="true"
        className="gloss-soft absolute inset-y-1.5 left-1.5 w-[calc(50%-0.375rem)] rounded-full bg-surface shadow-sm ring-1 ring-border"
        style={{ translate: theme === "dark" ? "100% 0" : "0 0" }}
      />
      {(["light", "dark"] as const).map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={theme === t}
          onClick={() => theme !== t && setTheme(t)}
          className={cn(
            "relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold",
            theme === t ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {t === "light" ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
          {t === "light" ? "Light" : "Dark"}
        </button>
      ))}
    </div>
  );
}
