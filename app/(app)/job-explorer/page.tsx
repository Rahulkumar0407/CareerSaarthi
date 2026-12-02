import type { Metadata } from "next";
import JobExplorer from "@/views/JobExplorer";

export const metadata: Metadata = {
  title: "Job Explorer",
  description: "Live job listings filtered by country, keyword and location.",
};

export default function Page() {
  return <JobExplorer />;
}
