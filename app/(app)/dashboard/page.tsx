import type { Metadata } from "next";
import Dashboard from "@/views/Dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your progress, next step and activity across every tool.",
};

export default function Page() {
  return <Dashboard />;
}
