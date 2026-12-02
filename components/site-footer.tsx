import Link from "next/link";

const productLinks = [
  { label: "Résumé Builder", href: "/resume-builder" },
  { label: "Résumé Analyzer", href: "/resume-analyzer" },
  { label: "Mock Interview", href: "/interview-prep" },
  { label: "Job Explorer", href: "/job-explorer" },
  { label: "LinkedIn Review", href: "/linkedin-optimizer" },
  { label: "Career Roadmap", href: "/career-explorer" },
];

const accountLinks = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Profile", href: "/profile" },
  { label: "Interview History", href: "/interview-history" },
];

const repoLink = "https://github.com/DiwakarMishra-CODER/CareerSaarthi";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 md:gap-8">
        <div className="col-span-2 max-w-xs md:col-span-1">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center text-[17px] font-semibold tracking-[-0.01em] text-foreground"
          >
            Career<span className="text-primary">Saarthi</span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            A guided route from where you are to the role you want.
          </p>
        </div>

        <nav aria-label="Product" className="text-sm">
          <h2 className="rule-label mb-3">Product</h2>
          <ul className="space-y-2">
            {productLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground sm:min-h-9"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-8 md:contents">
        <nav aria-label="Account" className="text-sm">
          <h2 className="rule-label mb-3">Account</h2>
          <ul className="space-y-2">
            {accountLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground sm:min-h-9"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="text-sm">
          <h2 className="rule-label mb-3">Project</h2>
          <ul className="space-y-2">
            <li>
              <a
                href={repoLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground sm:min-h-9"
              >
                Source code
              </a>
            </li>
            <li>
              <Link
                href="/#route"
                className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground sm:min-h-9"
              >
                How it works
              </Link>
            </li>
            <li>
              <Link
                href="/#field-notes"
                className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground sm:min-h-9"
              >
                FAQ
              </Link>
            </li>
          </ul>
        </div>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} CareerSaarthi. All rights reserved.</p>
          <p>
            Scores are generated from your inputs and labelled; nothing here is
            a guarantee of employment.
          </p>
        </div>
      </div>
    </footer>
  );
}
