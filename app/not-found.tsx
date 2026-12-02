import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-4 text-center text-foreground">
      <p className="tabular text-sm font-semibold text-primary">404</p>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        That control point is off the map.
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        The page you asked for does not exist. Head back to the dashboard and pick
        up the route from there.
      </p>
      <Button asChild size="lg" className="mt-1">
        <Link href="/dashboard">Back to dashboard</Link>
      </Button>
    </div>
  );
}
