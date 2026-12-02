import type { Metadata } from "next";
import LinkedInOptimizer from "@/views/LinkedInOptimizer";

export const metadata: Metadata = {
  title: "LinkedIn Review",
  description: "Review and rewrite your headline, about and experience.",
};

export default function Page() {
  return <LinkedInOptimizer />;
}
