"use client";

import { FileText, Map, Brain, Award } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";

const icons: Record<string, LucideIcon> = {
  FileText,
  Map,
  Brain,
  Award,
};

interface StatCardProps {
  icon: "FileText" | "Map" | "Brain" | "Award";
  label: string;
  value: number | string;
  link?: string;
}

export default function StatCard({ icon, label, value, link }: StatCardProps) {
  const IconComponent = icons[icon];

  const content = (
    <Card className="gap-0 rounded-lg border border-border bg-card p-5 shadow-none transition-colors hover:border-foreground/25">
      <div className="flex items-center gap-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-primary">
          {IconComponent ? <IconComponent className="size-5" /> : null}
        </span>
        <div className="min-w-0">
          <p className="text-2xl font-semibold leading-none tracking-tight tabular-nums text-foreground">
            {value}
          </p>
          <p className="mt-1.5 truncate text-xs font-medium text-muted-foreground">
            {label}
          </p>
        </div>
      </div>
    </Card>
  );

  if (link) {
    return (
      <Link href={link} className="block focus-visible:outline-none">
        {content}
      </Link>
    );
  }

  return content;
}
