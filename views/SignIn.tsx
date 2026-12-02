"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/api/client";
import { Mail, Lock, User as UserIcon, Loader2, ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";

interface GoogleCredentialResponse {
  credential: string;
}

interface AuthResponse {
  token: string;
  userId: string;
  [key: string]: unknown;
}

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const googleInitializedRef = useRef(false);

  const handleGoogleCallback = useCallback(async (response: GoogleCredentialResponse) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.post<AuthResponse>('/api/auth/google', { idToken: response.credential });

      localStorage.setItem('careersaarthi_token', data.token);
      localStorage.setItem('careersaarthi_user', JSON.stringify(data));
      localStorage.setItem('careersaarthi_user_id', data.userId);
      router.push("/dashboard");
    } catch (authError) {
      console.error("Google Auth error:", authError);
      setError(authError instanceof Error ? authError.message : "Google sign-in failed. Try again.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const token = localStorage.getItem('careersaarthi_token');
    if (token) {
      router.push("/dashboard");
      return;
    }

    if (!googleClientId) return;

    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setInterval> | null = null;

    const renderGoogleButton = () => {
      const google = window.google;
      const googleButton = document.getElementById("googleSignInButton");
      if (!google || !googleButton) return false;

      if (!googleInitializedRef.current) {
        google.accounts.id.initialize({
          client_id: googleClientId,
          callback: handleGoogleCallback,
        });
        googleInitializedRef.current = true;
      }
      google.accounts.id.renderButton(googleButton, {
        theme: "outline",
        size: "large",
        width: googleButton.clientWidth || 320,
      });
      return true;
    };

    if (!renderGoogleButton()) {
      // The GIS script is loaded after hydration; wait for it instead of
      // leaving an empty container when the effect wins the race.
      timer = setInterval(() => {
        attempts += 1;
        if (cancelled || renderGoogleButton() || attempts >= 40) {
          if (timer) clearInterval(timer);
        }
      }, 250);
    }

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
  }, [googleClientId, handleGoogleCallback, router]);

  const handleEmailPasswordAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    if (isSignUp && (!firstName.trim() || !lastName.trim())) {
      setError("Enter your first and last name.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = isSignUp ? '/api/auth/register' : '/api/auth/login';
      const body = isSignUp
        ? { email, password, firstName, lastName }
        : { email, password };

      const data = await api.post<AuthResponse>(endpoint, body);

      localStorage.setItem('careersaarthi_token', data.token);
      localStorage.setItem('careersaarthi_user', JSON.stringify(data));
      localStorage.setItem('careersaarthi_user_id', data.userId);

      router.push("/dashboard");
    } catch (authError) {
      console.error("Authentication error:", authError);
      setError(authError instanceof Error ? authError.message : "Authentication failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>
      <Card className="grid w-full max-w-4xl gap-0 overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-0 md:grid-cols-2">
        <div className="map-ground relative hidden flex-col justify-between overflow-hidden bg-secondary p-8 md:flex">
          <span className="pointer-events-none absolute inset-0 bg-secondary/70" aria-hidden />
          <p className="rule-label relative">CareerSaarthi</p>

          <div className="relative py-8">
            <p className="max-w-[18ch] text-3xl font-semibold leading-tight tracking-tight text-secondary-foreground">
              One route from where you are to the role you want.
            </p>
            <ol className="route-rail mt-8 space-y-5">
              {[
                "Profile and skills",
                "Résumé and LinkedIn",
                "Interview practice",
                "Live applications",
              ].map((item, index) => (
                <li key={item} className="flex items-center gap-4">
                  <span className="control-point relative z-10 shrink-0 bg-card">
                    {index + 1}
                  </span>
                  <span className="text-sm font-medium text-secondary-foreground">
                    {item}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <p className="relative max-w-xs text-sm leading-relaxed text-muted-foreground">
            Every tool reads the same profile, so the advice stays consistent from the
            résumé to the interview.
          </p>
        </div>

        <div className="p-6 sm:p-10">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to home
          </Link>

          <h1 className="mt-6 text-3xl font-medium tracking-[-0.03em] text-foreground sm:text-4xl">
            {isSignUp ? "Create an account" : "Sign in"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isSignUp ? "Already have an account? " : "Don't have an account? "}
            <Button
              type="button"
              variant="link"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError(null);
              }}
              className="h-auto p-0"
            >
              {isSignUp ? "Log in" : "Sign up"}
            </Button>
          </p>

          <form onSubmit={handleEmailPasswordAuth} className="mt-6 space-y-4" noValidate>
            {isSignUp ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="signin-first-name" className="rule-label">First name</Label>
                  <div className="relative mt-2">
                    <UserIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                    <Input
                      id="signin-first-name"
                      type="text"
                      placeholder="First name"
                      autoComplete="given-name"
                      value={firstName}
                      onChange={(event) => setFirstName(event.target.value)}
                      className="h-11 pl-9 sm:h-10"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="signin-last-name" className="rule-label">Last name</Label>
                  <div className="relative mt-2">
                    <UserIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                    <Input
                      id="signin-last-name"
                      type="text"
                      placeholder="Last name"
                      autoComplete="family-name"
                      value={lastName}
                      onChange={(event) => setLastName(event.target.value)}
                      className="h-11 pl-9 sm:h-10"
                    />
                  </div>
                </div>
              </div>
            ) : null}

            <div>
              <Label htmlFor="signin-email" className="rule-label">Email</Label>
              <div className="relative mt-2">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <Input
                  id="signin-email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-11 pl-9 sm:h-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="signin-password" className="rule-label">Password</Label>
              <div className="relative mt-2">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <Input
                  id="signin-password"
                  type="password"
                  placeholder={isSignUp ? "Create a password" : "Enter your password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-11 pl-9 sm:h-10"
                />
              </div>
            </div>

            {error ? (
              <p role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                {error}
              </p>
            ) : null}

            <Button type="submit" size="lg" disabled={loading} className="w-full">
              {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {loading
                ? isSignUp
                  ? "Creating account…"
                  : "Signing in…"
                : isSignUp
                  ? "Create account"
                  : "Sign in"}
            </Button>
          </form>

          {googleClientId ? (
            <div className="mt-6">
              <div className="relative flex items-center justify-center">
                <span className="w-full border-t border-border" />
                <span className="absolute bg-card px-3 text-xs text-muted-foreground">
                  Or continue with
                </span>
              </div>
              <div className="mt-5 flex flex-col gap-3">
                <div id="googleSignInButton" className="w-full" />
              </div>
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
