import type { Metadata } from "next";
import LandingPage from "@/views/LandingPage";

export const metadata: Metadata = {
  title: {
    absolute: "CareerSaarthi — your career, surveyed",
  },
  description:
    "One profile plots the résumé, the interview and the live job search on the same map. A guided route from where you are to the role you want.",
};

export default function Page() {
  return <LandingPage />;
}
