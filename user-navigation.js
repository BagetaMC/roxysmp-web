import { supabase } from "./supabase-client.js";

const profileLink = document.getElementById("profileNavLink");
if (profileLink) {
  // Default is the current Supabase login page, never the retired Worker login.
  profileLink.textContent = "Přihlásit se";
  profileLink.href = "ucet-supabase.html";

  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    if (user) {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("minecraft_nick,status")
        .eq("id", user.id)
        .maybeSingle();

      if (!profileError && profile && profile.status === "active" &&
          typeof profile.minecraft_nick === "string" && profile.minecraft_nick.length > 0) {
        profileLink.textContent = profile.minecraft_nick;
        profileLink.href = "profil-supabase.html";
      }
    }
  } catch (error) {
    // Keep the safe login fallback if the session/profile cannot be verified.
    console.warn("Profile navigation unavailable.");
  }
}
