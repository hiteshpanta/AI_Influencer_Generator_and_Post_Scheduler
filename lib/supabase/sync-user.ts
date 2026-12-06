import type { SupabaseClient, User } from "@supabase/supabase-js";

export interface SyncUserResult {
  isNewUser: boolean;
  error: string | null;
}

/**
 * Checks whether the authenticated user already has a record in `public.users`.
 * If not (new user), inserts their profile information into Supabase DB.
 * Runs directly on sign-in without webhooks.
 */
export async function syncNewUserToDatabase(
  supabase: SupabaseClient,
  user: User
): Promise<SyncUserResult> {
  if (!user.email) {
    return { isNewUser: false, error: "Authenticated user has no email." };
  }

  const { data: existingUser, error: selectError } = await supabase
    .from("users")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (selectError) {
    return { isNewUser: false, error: selectError.message };
  }

  if (existingUser) {
    return { isNewUser: false, error: null };
  }

  const fullName =
    (typeof user.user_metadata?.full_name === "string" &&
      user.user_metadata.full_name.trim()) ||
    (typeof user.user_metadata?.name === "string" &&
      user.user_metadata.name.trim()) ||
    null;

  const avatarUrl =
    (typeof user.user_metadata?.avatar_url === "string" &&
      user.user_metadata.avatar_url) ||
    (typeof user.user_metadata?.picture === "string" &&
      user.user_metadata.picture) ||
    null;

  const provider =
    typeof user.app_metadata?.provider === "string"
      ? user.app_metadata.provider
      : "email";

  const { error: insertError } = await supabase.from("users").insert({
    id: user.id,
    email: user.email,
    full_name: fullName,
    avatar_url: avatarUrl,
    provider,
  });

  if (insertError) {
    if (insertError.code === "23505") {
      return { isNewUser: false, error: null };
    }
    return { isNewUser: false, error: insertError.message };
  }

  return { isNewUser: true, error: null };
}
