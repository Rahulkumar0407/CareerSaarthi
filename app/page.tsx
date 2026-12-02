import type { Metadata } from "next";
import LandingPage from "@/views/LandingPage";

export const metadata: Metadata = {
  title: {
    absolute: "CareerSaarthi — Get career-ready with AI",
  },
  description:
    "Build better resumes, master interviews, and discover the right job opportunities — all in one intelligent workspace.",
};

export default function Page() {
  return <LandingPage />;
}
