import type { Metadata } from "next";
import CareerExplorer from "@/views/CareerExplorer";

export const metadata: Metadata = {
  title: "Career Roadmap",
  description: "A staged plan with resources and milestones for your target role.",
};

export default function Page() {
  return <CareerExplorer />;
}
