import { redirect } from "next/navigation";

// The landing page now lives at "/", where a first-time visitor expects it.
export default function Page() {
  redirect("/");
}
