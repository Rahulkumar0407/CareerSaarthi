import type { Metadata } from "next";
import JobDetails from "@/views/JobDetails";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ jobTitle: string }>;
}): Promise<Metadata> {
  const { jobTitle } = await params;
  const role = decodeURIComponent(jobTitle).replace(/-/g, " ");
  return {
    title: `${role} — role overview`,
    description:
      "A generated overview of this role. For live listings and applications, open Job Explorer.",
  };
}

export default function Page() {
  return <JobDetails />;
}
