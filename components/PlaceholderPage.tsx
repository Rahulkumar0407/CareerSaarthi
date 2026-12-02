import React from "react";
import type { LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";

interface PlaceholderPageProps {
  title: string;
  icon?: LucideIcon;
}

export default function PlaceholderPage({ title, icon: Icon }: PlaceholderPageProps) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <PageHeader
        title={title}
        description="This page has not been built yet, so there is nothing here to open, fill in, or submit."
      />

      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card px-6 py-16 text-center">
        <span className="mb-4 flex size-12 items-center justify-center rounded-md border border-border bg-secondary">
          {Icon ? (
            <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
          ) : (
            <span className="size-2 rounded-full bg-muted-foreground" aria-hidden="true" />
          )}
        </span>
        <p className="rule-label">Not available yet</p>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Use the navigation to reach the parts of CareerSaarthi that are live today.
        </p>
      </div>
    </div>
  );
}
