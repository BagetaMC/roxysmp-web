import { supabase } from "./supabase-client.js";

const profileLink = document.getElementById("profileNavLink");
const adminLink = document.getElementById("adminNavLink");

if (profileLink) {
  profileLink.textContent = "Přihlásit se";
  const currentPage = location.pathname.split("/").pop() || "index.html";
  const allowedReturnPages = new Set(["index.html", "banlist.html", "novinky.html", "statistiky.html", "tym.html", "pravidla.html"]);
  const returnTo = allowedReturnPages.has(currentPage) ? currentPage + location.search + location.hash : "index.html";
  profileLink.href = "ucet-supabase.html?next=" + encodeURIComponent(returnTo);
}

async function initAccountNavigation() {
 try {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) return;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("minecraft_nick,status")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || profile.status !== "active" || !user.email_confirmed_at) return;

  if (profileLink && typeof profile.minecraft_nick === "string" && profile.minecraft_nick.length > 0) {
    profileLink.textContent = profile.minecraft_nick;
    profileLink.href = "profil-supabase.html";
  }

  if (adminLink) {
    const { data: roleRow, error: roleError } = await supabase
      .from("admin_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!roleError && roleRow && ["owner", "admin"].includes(roleRow.role)) {
      const { data: factors, error: factorError } = await supabase.auth.mfa.listFactors();
      const hasVerifiedTotp = !factorError && (factors?.totp || []).some(f => f.status === "verified");
      if (hasVerifiedTotp) {
        adminLink.href = "admin-supabase.html";
        adminLink.hidden = false;
      }
    }
  }
} catch {
  // Fail closed: keep both profile and administration links hidden/defaulted.
  console.warn("Account navigation could not be verified.");
 }
}

initAccountNavigation();
