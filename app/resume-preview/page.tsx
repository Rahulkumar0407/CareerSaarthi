import type { Metadata } from "next";
import ResumePreview from "@/views/ResumePreview";

export const metadata: Metadata = {
  title: "Resume Preview",
  description: "Preview and print the resume you built.",
};

export default function Page() {
  return <ResumePreview />;
}
