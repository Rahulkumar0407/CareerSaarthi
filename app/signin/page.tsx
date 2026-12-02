import type { Metadata } from "next";
import SignIn from "@/views/SignIn";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to save r?sum?s, interview history and job bookmarks.",
};

export default function Page() {
  return <SignIn />;
}
