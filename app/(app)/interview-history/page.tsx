import type { Metadata } from "next";
import InterviewHistory from "@/views/InterviewHistory";

export const metadata: Metadata = {
  title: "Interview History",
  description: "Past sessions, scores and the patterns to work on.",
};

export default function Page() {
  return <InterviewHistory />;
}
