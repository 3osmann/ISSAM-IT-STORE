"use client";

import { Languages } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/providers/locale-provider";
import { localeNames, getDirection } from "@/lib/i18n";
import type { Locale } from "@/types";

const locales: Locale[] = ["en", "fr", "ar"];

export function LanguageSelector() {
  const { locale, setLocale } = useLocale();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Language">
          <Languages className="h-5 w-5" />
          <span className="ml-0.5 hidden text-xs font-semibold uppercase lg:inline">{locale}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {locales.map((l) => (
          <DropdownMenuItem
            key={l}
            onClick={() => setLocale(l)}
            className={l === locale ? "bg-primary/10 font-semibold" : ""}
            dir={getDirection(l)}
          >
            <span className="text-base">{l === "en" ? "🇬🇧" : l === "fr" ? "🇫🇷" : "🇲🇦"}</span>
            {localeNames[l]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
