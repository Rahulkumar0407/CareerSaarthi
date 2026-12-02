import type { Metadata } from "next";
import ResumeAnalyzer from "@/views/ResumeAnalyzer";

export const metadata: Metadata = {
  title: "R?sum? Analyzer",
  description: "Match your r?sum? to a job description and list the missing keywords.",
};

export default function Page() {
  return <ResumeAnalyzer />;
}
