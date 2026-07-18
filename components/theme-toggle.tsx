"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [animating, setAnimating] = useState(false);

  function toggle() {
    setAnimating(true);
    setTheme(theme === "dark" ? "light" : "dark");
    setTimeout(() => setAnimating(false), 500);
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={toggle}
      className={`text-muted-foreground hover:text-foreground relative overflow-hidden ${
        animating ? "scale-110" : ""
      }`}
      aria-label="Toggle theme"
    >
      <span className="relative inline-block">
        <Sun
          className={`size-4 transition-all duration-500 ${
            theme === "dark"
              ? "rotate-90 scale-0 opacity-0"
              : "rotate-0 scale-100 opacity-100"
          }          }`}
        />
        <Moon
          className={`size-4 absolute inset-0 transition-all duration-500 ${
            theme === "dark"
              ? "rotate-0 scale-100 opacity-100"
              : "-rotate-90 scale-0 opacity-0"
          }`}
        />
      </span>
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
