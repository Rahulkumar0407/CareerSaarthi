import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export const runtime = "nodejs";

// GET /api/jobs/search
// Proxies the Adzuna job directory. Only real listings and real fields are
// returned; when the directory is unavailable the client gets an error, never
// invented postings.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q");
  const location = req.nextUrl.searchParams.get("location");
  const country = req.nextUrl.searchParams.get("country");

  const appId = process.env.ADZUNA_APP_ID?.replace(/"/g, "") ?? null;
  const appKey = process.env.ADZUNA_APP_KEY?.replace(/"/g, "") ?? null;
  const countryCode = (country || "in").toLowerCase();

  if (!appId || !appKey) {
    console.error("[JobsRoute] ADZUNA_APP_ID or ADZUNA_APP_KEY is not configured.");
    return NextResponse.json(
      { error: "The job directory is not configured." },
      { status: 503 },
    );
  }

  try {
    const params: Record<string, string | number> = {
      app_id: appId,
      app_key: appKey,
      results_per_page: 20,
    };
    if (q) params.what = q;
    if (location) params.where = location;

    const response = await axios.get(
      `https://api.adzuna.com/v1/api/jobs/${countryCode}/search/1`,
      { params, timeout: 12000 },
    );
    const rawResults: any[] = response.data.results || [];

    const currencySymbol =
      countryCode === "in"
        ? "₹"
        : countryCode === "gb"
          ? "£"
          : countryCode === "de"
            ? "€"
            : "$";

    const mappedJobs = rawResults.map((job: any) => {
      // Only a salary the directory actually reports is shown. Everything else
      // is left empty so the card can say "Not disclosed".
      let salary = "";
      if (job.salary_min || job.salary_max) {
        const min = job.salary_min
          ? `${currencySymbol}${Math.round(job.salary_min).toLocaleString("en-IN")}`
          : "";
        const max = job.salary_max
          ? `${currencySymbol}${Math.round(job.salary_max).toLocaleString("en-IN")}`
          : "";
        salary = min && max ? `${min} - ${max}` : min ? `${min}+` : max;
      }

      const tags: string[] = [];
      if (job.category?.label) tags.push(job.category.label);
      if (job.contract_time) tags.push(job.contract_time.replace(/_/g, " "));
      if (job.contract_type) tags.push(job.contract_type.replace(/_/g, " "));

      return {
        id: job.id,
        title: String(job.title || "").replace(/<\/?[^>]+(>|$)/g, ""),
        company: job.company?.display_name || "",
        location: job.location?.display_name || "",
        url: job.redirect_url || "",
        job_url: job.redirect_url || "",
        description: String(job.description || "").replace(/<\/?[^>]+(>|$)/g, ""),
        tags,
        salary,
      };
    });

    return NextResponse.json(mappedJobs);
  } catch (err: any) {
    console.error(
      "[JobsRoute] Adzuna search failed:",
      err.response?.data || err.message,
    );
    return NextResponse.json(
      { error: "The job directory is unavailable right now." },
      { status: 502 },
    );
  }
}
