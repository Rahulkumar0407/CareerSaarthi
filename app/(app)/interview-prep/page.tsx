import type { Metadata } from "next";
import MockInterview from "@/views/MockInterview";

export const metadata: Metadata = {
  title: "Mock Interview",
  description: "Voice and coding mock interviews with scored feedback.",
};

export default function Page() {
  return <MockInterview />;
}
