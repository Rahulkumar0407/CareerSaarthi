import type { Metadata } from "next";
import ResumePreview from "@/views/ResumePreview";

export const metadata: Metadata = {
  title: "Résumé Preview",
  description: "Preview and print the résumé you built.",
};

export default function Page() {
  return <ResumePreview />;
}
