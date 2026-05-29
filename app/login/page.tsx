"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import ThemeToggle from "@/app/components/ThemeToggle";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.push("/dashboard");
    });
  }, [router]);

  function resetFeedback() {
    setError(null);
    setMessage(null);
  }

  async function signUp() {
    resetFeedback();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
        return;
      }
      setMessage("Account created. Check your email if confirmation is enabled.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setLoading(false);
    }
  }

  async function login() {
    resetFeedback();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message);
        return;
      }
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function googleLogin() {
    resetFeedback();
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/dashboard`
        : "http://localhost:3000/dashboard";

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });

    if (error) setError(error.message);
  }

  const canSubmit = email.trim().length > 0 && password.length >= 6 && !loading;

  return (
    <main className="login-page">
      <section className="login-rail" aria-label="LearnOS introduction">
        <div className="login-brand">LearnOS</div>
        <h1>Adaptive tutoring from the material you already have.</h1>
        <p>
          Upload notes, PDFs, or docs. LearnOS turns them into a tutor, roadmap,
          practice loop, and progress system that adapts to each learner.
        </p>
        <div className="login-proof">
          <span>Diagnostic onboarding</span>
          <span>Concept mastery</span>
          <span>Spaced repetition</span>
        </div>
      </section>

      <section className="login-panel" aria-label="Sign in">
        <div className="login-panel-top">
          <div>
            <div className="login-kicker">Welcome back</div>
            <h2>Sign in to continue</h2>
          </div>
          <ThemeToggle />
        </div>

        <label className="field-label" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="field-label" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="At least 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && canSubmit) login();
          }}
        />

        {error && <div className="auth-alert error">{error}</div>}
        {message && <div className="auth-alert success">{message}</div>}

        <button className="primary-action" onClick={login} disabled={!canSubmit}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
        <button className="secondary-action" onClick={signUp} disabled={!canSubmit}>
          Create account
        </button>
        <button className="google-action" onClick={googleLogin} disabled={loading}>
          Continue with Google
        </button>
      </section>
    </main>
  );
}
