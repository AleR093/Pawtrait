import { GoTrueClient } from "@supabase/auth-js";

let client: GoTrueClient | undefined;

// Browser only. Auth API only (no supabase-js): it keeps the session in localStorage, refreshes it, and reads the tokens Google sends back in the URL.
// The publishable key is meant to be public; the secret key never comes near this file.
export const auth = () =>
  (client ??= new GoTrueClient({
    url: `${new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin}/auth/v1`,
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
  }));

export const signInWithGoogle = () =>
  auth().signInWithOAuth({ provider: "google", options: { redirectTo: location.origin } });
