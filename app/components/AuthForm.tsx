"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Bot, ArrowRight, Mail, Lock, User, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { signInAction, signUpAction, type AuthActionState } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/client";

interface AuthFormProps {
  initialMode: "signin" | "signup";
  nextPath?: string;
  initialError?: string;
  supabaseConfigured: boolean;
}

const initialState: AuthActionState = {};

export default function AuthForm({
  initialMode,
  nextPath = "/dashboard",
  initialError,
  supabaseConfigured,
}: AuthFormProps) {
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [oauthError, setOauthError] = useState<string | null>(null);

  const [signInState, signInFormAction, signInPending] = useActionState(
    signInAction,
    initialState
  );
  const [signUpState, signUpFormAction, signUpPending] = useActionState(
    signUpAction,
    initialState
  );

  const activeState = mode === "signin" ? signInState : signUpState;
  const isPending = mode === "signin" ? signInPending : signUpPending;
  const displayError = oauthError ?? activeState.error ?? initialError;

  const handleGoogleSignIn = async () => {
    if (!supabaseConfigured) {
      setOauthError(
        "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }

    setOauthError(null);
    setOauthLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (error) {
        setOauthError(error.message);
        setOauthLoading(false);
      }
    } catch (err) {
      setOauthError(err instanceof Error ? err.message : "Failed to start Google sign-in.");
      setOauthLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem 1.25rem",
        background:
          "radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.16) 0%, transparent 55%), var(--bg-base)",
      }}
    >
      {/* Brand Header */}
      <Link href="/" className="nav-brand" style={{ marginBottom: "2rem" }}>
        <div className="nav-brand-icon">
          <Bot style={{ width: "1.25rem", height: "1.25rem" }} />
        </div>
        <span className="nav-brand-title">
          ViralForge<span className="text-gradient">.AI</span>
        </span>
      </Link>

      {/* Auth Card */}
      <div
        style={{
          width: "100%",
          maxWidth: "440px",
          background: "var(--bg-card)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "1.25rem",
          padding: "2rem",
          boxShadow: "var(--shadow-card-hover)",
        }}
      >
        {/* Mode Tabs */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0.5rem",
            padding: "0.35rem",
            borderRadius: "0.85rem",
            background: "var(--bg-base)",
            border: "1px solid var(--border-subtle)",
            marginBottom: "1.75rem",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setOauthError(null);
            }}
            style={{
              padding: "0.6rem 1rem",
              borderRadius: "0.6rem",
              fontSize: "0.875rem",
              fontWeight: 600,
              background: mode === "signin" ? "var(--gradient-brand)" : "transparent",
              color: mode === "signin" ? "#ffffff" : "var(--text-secondary)",
              transition: "all 0.2s ease",
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setOauthError(null);
            }}
            style={{
              padding: "0.6rem 1rem",
              borderRadius: "0.6rem",
              fontSize: "0.875rem",
              fontWeight: 600,
              background: mode === "signup" ? "var(--gradient-brand)" : "transparent",
              color: mode === "signup" ? "#ffffff" : "var(--text-secondary)",
              transition: "all 0.2s ease",
            }}
          >
            Sign Up
          </button>
        </div>

        <h1
          style={{
            fontSize: "1.5rem",
            fontWeight: 800,
            color: "var(--text-primary)",
            marginBottom: "0.35rem",
            letterSpacing: "-0.02em",
          }}
        >
          {mode === "signin" ? "Welcome back" : "Create your account"}
        </h1>
        <p
          style={{
            fontSize: "0.875rem",
            color: "var(--text-secondary)",
            marginBottom: "1.5rem",
          }}
        >
          {mode === "signin"
            ? "Sign in to manage your AI influencers and scheduled posts."
            : "Get started with ViralForge.AI in seconds."}
        </p>

        {!supabaseConfigured && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "0.6rem",
              padding: "0.85rem 1rem",
              borderRadius: "0.75rem",
              background: "rgba(245, 158, 11, 0.1)",
              border: "1px solid rgba(245, 158, 11, 0.35)",
              color: "#fbbf24",
              fontSize: "0.8rem",
              marginBottom: "1.25rem",
            }}
          >
            <AlertCircle style={{ width: "1rem", height: "1rem", flexShrink: 0, marginTop: "0.1rem" }} />
            <span>
              Supabase env vars missing. Copy <code>.env.example</code> to{" "}
              <code>.env.local</code> and add your Supabase URL and Anon Key.
            </span>
          </div>
        )}

        {displayError && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "0.6rem",
              padding: "0.85rem 1rem",
              borderRadius: "0.75rem",
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.35)",
              color: "#fca5a5",
              fontSize: "0.85rem",
              marginBottom: "1.25rem",
            }}
          >
            <AlertCircle style={{ width: "1rem", height: "1rem", flexShrink: 0, marginTop: "0.15rem" }} />
            <span>{displayError}</span>
          </div>
        )}

        {activeState.successMessage && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "0.6rem",
              padding: "0.85rem 1rem",
              borderRadius: "0.75rem",
              background: "rgba(16, 185, 129, 0.1)",
              border: "1px solid rgba(16, 185, 129, 0.35)",
              color: "#6ee7b7",
              fontSize: "0.85rem",
              marginBottom: "1.25rem",
            }}
          >
            <CheckCircle2 style={{ width: "1rem", height: "1rem", flexShrink: 0, marginTop: "0.15rem" }} />
            <span>{activeState.successMessage}</span>
          </div>
        )}

        {/* Google OAuth */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={oauthLoading || isPending}
          className="btn-secondary"
          style={{
            width: "100%",
            padding: "0.8rem 1rem",
            fontSize: "0.9rem",
            marginBottom: "1.25rem",
          }}
        >
          {oauthLoading ? (
            <Loader2 className="animate-spin" style={{ width: "1rem", height: "1rem" }} />
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
          )}
          <span>Continue with Google</span>
        </button>

        {/* Divider */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            marginBottom: "1.25rem",
            color: "var(--text-muted)",
            fontSize: "0.75rem",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
          }}
        >
          <div style={{ flex: 1, height: "1px", background: "var(--border-subtle)" }} />
          <span>or with email</span>
          <div style={{ flex: 1, height: "1px", background: "var(--border-subtle)" }} />
        </div>

        {/* Email/Password Form */}
        <form
          action={mode === "signin" ? signInFormAction : signUpFormAction}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <input type="hidden" name="next" value={nextPath} />

          {mode === "signup" && (
            <div>
              <label
                htmlFor="fullName"
                style={{
                  display: "block",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "var(--text-secondary)",
                  marginBottom: "0.4rem",
                }}
              >
                Full Name
              </label>
              <div style={{ position: "relative" }}>
                <User
                  style={{
                    position: "absolute",
                    left: "0.85rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "1rem",
                    height: "1rem",
                    color: "var(--text-muted)",
                  }}
                />
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  placeholder="Alex Rivera"
                  style={{
                    width: "100%",
                    padding: "0.75rem 0.9rem 0.75rem 2.5rem",
                    borderRadius: "0.75rem",
                    background: "var(--bg-base)",
                    border: "1px solid var(--border-subtle)",
                    color: "var(--text-primary)",
                    fontSize: "0.9rem",
                    outline: "none",
                  }}
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              style={{
                display: "block",
                fontSize: "0.8rem",
                fontWeight: 600,
                color: "var(--text-secondary)",
                marginBottom: "0.4rem",
              }}
            >
              Email Address
            </label>
            <div style={{ position: "relative" }}>
              <Mail
                style={{
                  position: "absolute",
                  left: "0.85rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "1rem",
                  height: "1rem",
                  color: "var(--text-muted)",
                }}
              />
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                style={{
                  width: "100%",
                  padding: "0.75rem 0.9rem 0.75rem 2.5rem",
                  borderRadius: "0.75rem",
                  background: "var(--bg-base)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-primary)",
                  fontSize: "0.9rem",
                  outline: "none",
                }}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              style={{
                display: "block",
                fontSize: "0.8rem",
                fontWeight: 600,
                color: "var(--text-secondary)",
                marginBottom: "0.4rem",
              }}
            >
              Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock
                style={{
                  position: "absolute",
                  left: "0.85rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "1rem",
                  height: "1rem",
                  color: "var(--text-muted)",
                }}
              />
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                style={{
                  width: "100%",
                  padding: "0.75rem 0.9rem 0.75rem 2.5rem",
                  borderRadius: "0.75rem",
                  background: "var(--bg-base)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-primary)",
                  fontSize: "0.9rem",
                  outline: "none",
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending || oauthLoading}
            className="btn-primary"
            style={{ width: "100%", marginTop: "0.5rem" }}
          >
            {isPending ? (
              <>
                <Loader2 className="animate-spin" style={{ width: "1rem", height: "1rem" }} />
                <span>{mode === "signin" ? "Signing in..." : "Creating account..."}</span>
              </>
            ) : (
              <>
                <span>{mode === "signin" ? "Sign In" : "Create Account"}</span>
                <ArrowRight style={{ width: "1rem", height: "1rem" }} />
              </>
            )}
          </button>
        </form>
      </div>

      <p style={{ marginTop: "1.5rem", fontSize: "0.85rem", color: "var(--text-muted)" }}>
        <Link href="/" style={{ color: "var(--text-secondary)" }}>
          ← Back to ViralForge.AI
        </Link>
      </p>
    </div>
  );
}
