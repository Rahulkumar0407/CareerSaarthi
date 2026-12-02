import Link from "next/link";
import { FileText, Search, Map, Brain, ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

const icons: Record<string, LucideIcon> = {
  FileText,
  Search,
  Map,
  Brain,
};

interface ActionCardProps {
  title: string;
  icon: "FileText" | "Search" | "Map" | "Brain";
  description: string;
  link: string;
}

export default function ActionCard({
  title,
  icon,
  description,
  link,
}: ActionCardProps) {
  const IconComponent = icons[icon];

  return (
    <Link href={link} className="group block">
      <Card className="gap-0 rounded-lg border border-border bg-card p-5 shadow-none transition-colors hover:border-foreground/25">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-primary">
              {IconComponent ? <IconComponent className="size-5" /> : null}
            </span>
            <div className="space-y-1">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                {title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
          </div>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </Card>
    </Link>
  );
}
