import Link from "next/link";
import { redirect } from "next/navigation";
import { Bot, LogOut, Sparkles, UserCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { syncNewUserToDatabase } from "@/lib/supabase/sync-user";
import { signOutAction } from "@/app/auth/actions";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    redirect("/sign-in");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in?next=/dashboard");
  }

  // Ensure new user info is saved to Supabase DB on sign-in (no webhook used)
  await syncNewUserToDatabase(supabase, user);

  const { data: dbUser } = await supabase
    .from("users")
    .select("id, email, full_name, avatar_url, provider, created_at")
    .eq("id", user.id)
    .maybeSingle();

  const displayName =
    dbUser?.full_name ||
    (typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name) ||
    user.email?.split("@")[0] ||
    "Creator";

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
      <header className="navbar">
        <div className="container">
          <div className="nav-content">
            <Link href="/" className="nav-brand">
              <div className="nav-brand-icon">
                <Bot style={{ width: "1.25rem", height: "1.25rem" }} />
              </div>
              <span className="nav-brand-title">
                ViralForge<span className="text-gradient">.AI</span>
              </span>
            </Link>

            <div className="nav-actions">
              <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                {user.email}
              </span>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="btn-secondary"
                  style={{ padding: "0.55rem 1rem", fontSize: "0.85rem" }}
                >
                  <LogOut style={{ width: "0.9rem", height: "0.9rem" }} />
                  <span>Sign Out</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingTop: "7.5rem", paddingBottom: "4rem" }}>
        <div className="section-badge">
          <Sparkles style={{ width: "0.85rem", height: "0.85rem" }} />
          <span>Creator Studio</span>
        </div>

        <h1 className="section-title" style={{ textAlign: "left", marginBottom: "0.5rem" }}>
          Welcome, <span className="text-gradient">{displayName}</span>
        </h1>
        <p className="section-desc" style={{ marginBottom: "2.5rem" }}>
          Your ViralForge.AI workspace is active and synced with Supabase.
        </p>

        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "1.25rem",
            padding: "2rem",
            maxWidth: "640px",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              marginBottom: "1.5rem",
            }}
          >
            <div className="feature-icon-box" style={{ marginBottom: 0 }}>
              <UserCheck style={{ width: "1.25rem", height: "1.25rem" }} />
            </div>
            <div>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)" }}>
                Account Profile
              </h2>
              <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                {dbUser
                  ? "Saved in Supabase public.users table"
                  : "Signed in via Supabase Auth"}
              </p>
            </div>
          </div>

          <dl
            style={{
              display: "grid",
              gridTemplateColumns: "140px 1fr",
              gap: "0.75rem 1rem",
              fontSize: "0.9rem",
            }}
          >
            <dt style={{ color: "var(--text-muted)" }}>Name</dt>
            <dd style={{ color: "var(--text-primary)", fontWeight: 500 }}>{displayName}</dd>

            <dt style={{ color: "var(--text-muted)" }}>Email</dt>
            <dd style={{ color: "var(--text-primary)", fontWeight: 500 }}>
              {dbUser?.email ?? user.email}
            </dd>

            <dt style={{ color: "var(--text-muted)" }}>Auth Provider</dt>
            <dd style={{ color: "var(--text-primary)", fontWeight: 500, textTransform: "capitalize" }}>
              {dbUser?.provider ?? user.app_metadata?.provider ?? "email"}
            </dd>

            <dt style={{ color: "var(--text-muted)" }}>User ID</dt>
            <dd
              style={{
                color: "var(--text-secondary)",
                fontFamily: "monospace",
                fontSize: "0.8rem",
                wordBreak: "break-all",
              }}
            >
              {user.id}
            </dd>
          </dl>
        </div>
      </main>
    </div>
  );
}
