import type { Metadata } from "next";
import Profile from "@/views/Profile";

export const metadata: Metadata = {
  title: "Profile",
  description: "The single profile every CareerSaarthi tool reads from.",
};

export default function Page() {
  return <Profile />;
}
