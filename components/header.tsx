import Link from "next/link";
import { PenLine } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center mx-auto px-4 justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 transition-opacity hover:opacity-80"
        >
          {/* Logo SVG */}
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <PenLine className="h-5 w-5" />
          </div>

          {/* Wordmark SVG */}
          <svg
            width="110"
            height="24"
            viewBox="0 0 100 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-foreground"
          >
            <text
              x="0"
              y="20"
              fontFamily="var(--font-sans)"
              fontWeight="bold"
              fontSize="24"
              fill="currentColor"
              letterSpacing="-0.5"
            >
              Trazobit
            </text>
            <circle
              cx="102"
              cy="8"
              r="3"
              fill="oklch(0.205 0 0)"
              className="fill-primary"
            />
          </svg>
        </Link>
        <div className="flex items-center gap-4">
          <ModeToggle />
        </div>
      </div>
    </header>
  );
}
