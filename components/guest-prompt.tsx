import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface GuestPromptProps {
  icon: LucideIcon;
  title: string;
  description: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondary?: { label: string; href: string };
  className?: string;
}

/**
 * One sign-in prompt for every tool that stores data against an account.
 * Keeps the action a normal-width button instead of a page-wide bar.
 */
export function GuestPrompt({
  icon: Icon,
  title,
  description,
  primaryLabel = "Sign in",
  primaryHref = "/signin",
  secondary,
  className,
}: GuestPromptProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-8 text-center",
        className,
      )}
    >
      <Icon className="mx-auto size-8 text-muted-foreground" aria-hidden />
      <h2 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Button asChild>
          <Link href={primaryHref}>{primaryLabel}</Link>
        </Button>
        {secondary ? (
          <Button asChild variant="outline">
            <Link href={secondary.href}>{secondary.label}</Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
