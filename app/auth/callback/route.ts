import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { syncNewUserToDatabase } from "@/lib/supabase/sync-user";

function getSafeRedirectPath(nextParam: string | null): string {
  if (!nextParam || !nextParam.startsWith("/") || nextParam.startsWith("//")) {
    return "/dashboard";
  }
  return nextParam;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const providerError =
    searchParams.get("error_description") ?? searchParams.get("error");
  const next = getSafeRedirectPath(searchParams.get("next"));

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(`${origin}/sign-in?error=supabase_not_configured`);
  }

  if (providerError) {
    const errorUrl = new URL(`${origin}/sign-in`);
    errorUrl.searchParams.set("error", "auth_callback_failed");
    errorUrl.searchParams.set("error_description", providerError);
    return NextResponse.redirect(errorUrl);
  }

  const supabase = await createClient();
  let authError: string | null = null;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      authError = error.message;
    }
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (error) {
      authError = error.message;
    }
  } else {
    authError = "Missing authentication code or token in callback URL.";
  }

  if (!authError) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { error: syncError } = await syncNewUserToDatabase(supabase, user);
      if (syncError) {
        console.error("Failed to sync new user to database:", syncError);
      }
    }

    return NextResponse.redirect(`${origin}${next}`);
  }

  const errorUrl = new URL(`${origin}/sign-in`);
  errorUrl.searchParams.set("error", "auth_callback_failed");
  errorUrl.searchParams.set("error_description", authError);
  return NextResponse.redirect(errorUrl);
}
