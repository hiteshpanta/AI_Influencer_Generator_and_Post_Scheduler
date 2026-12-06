import { redirect } from "next/navigation";
import AuthForm from "@/app/components/AuthForm";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

interface SignInPageProps {
  searchParams: Promise<{
    next?: string;
    error?: string;
    error_description?: string;
  }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  const supabaseConfigured = isSupabaseConfigured();

  if (supabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect("/dashboard");
    }
  }

  const errorMessage =
    params.error === "auth_callback_failed"
      ? params.error_description ||
        "Authentication could not be completed. Please try signing in again."
      : params.error === "supabase_not_configured"
      ? "Supabase is not configured yet."
      : undefined;

  return (
    <AuthForm
      initialMode="signin"
      nextPath={params.next}
      initialError={errorMessage}
      supabaseConfigured={supabaseConfigured}
    />
  );
}
