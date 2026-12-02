import type { Metadata } from "next";
import ResumeBuilder from "@/views/ResumeBuilder";

export const metadata: Metadata = {
  title: "R?sum? Builder",
  description: "Build a r?sum? with templates, a live preview and export.",
};

export default function Page() {
  return <ResumeBuilder />;
}
