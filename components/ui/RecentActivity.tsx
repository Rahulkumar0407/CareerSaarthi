import { FileText, Map, Brain } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";

type ActivityKey = "resumes" | "roadmaps" | "interviews";

interface ActivityItem {
  icon: LucideIcon;
  label: string;
  valueKey: ActivityKey;
  link: string;
}

const activityItems: ActivityItem[] = [
  {
    icon: FileText,
    label: "Resumes created",
    valueKey: "resumes",
    link: "/resume-builder",
  },
  {
    icon: Map,
    label: "Career roadmaps",
    valueKey: "roadmaps",
    link: "/career-explorer",
  },
  {
    icon: Brain,
    label: "Interviews practiced",
    valueKey: "interviews",
    link: "/interview-prep",
  },
];

interface RecentActivityProps {
  stats: Partial<Record<ActivityKey, number>>;
}

export default function RecentActivity({ stats }: RecentActivityProps) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">
        Your recent activity
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {activityItems.map((item) => {
          const value = stats[item.valueKey] || 0;

          return (
            <Link href={item.link} key={item.valueKey} className="group block">
              <Card className="gap-0 rounded-lg border border-border bg-card p-5 shadow-none transition-colors hover:border-foreground/25">
                <div className="flex items-center gap-4">
                  <span className="flex size-10 items-center justify-center rounded-md border border-border bg-secondary text-primary">
                    <item.icon className="size-5" />
                  </span>
                  <div>
                    <p className="text-2xl font-semibold leading-none tracking-tight tabular-nums text-foreground">
                      {value}
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-muted-foreground">
                      {item.label}
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
