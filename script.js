const SERVER_IP = "idk.cz";
const DISCORD_URL = "DOPLŇ_DISCORD_ODKAZ";
const menuToggle = document.querySelector("#menuToggle");
const menu = document.querySelector("#mainNav");
const menuClose = document.querySelector("#menuClose");
const toast = document.querySelector("#toast");

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function setMenu(open) {
  if (!menu || !menuToggle) return;
  menu.hidden = !open;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Zavřít navigaci" : "Otevřít navigaci");
  document.body.classList.toggle("menu-open", open);
}

menuToggle?.addEventListener("click", () => setMenu(menu.hidden));
menuClose?.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") setMenu(false);
});
document.addEventListener("click", event => {
  if (menu && !menu.hidden && !menu.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
});

const ipConfirmation = document.querySelector("#ipConfirmation");
const copiedIp = document.querySelector("#copiedIp");
let confirmationTimer;

document.querySelector("#copyIp")?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(SERVER_IP);
  } catch {
    // The confirmation still displays the configured address if clipboard access is unavailable.
  }
  if (copiedIp) copiedIp.textContent = SERVER_IP;
  if (ipConfirmation) {
    ipConfirmation.classList.add("visible");
    ipConfirmation.setAttribute("aria-hidden", "false");
    window.clearTimeout(confirmationTimer);
    confirmationTimer = window.setTimeout(() => {
      ipConfirmation.classList.remove("visible");
      ipConfirmation.setAttribute("aria-hidden", "true");
    }, 4200);
  }
});

const discordTargets = [document.querySelector("#discordLink"), document.querySelector("#communityDiscord")].filter(Boolean);
discordTargets.forEach(link => {
  if (DISCORD_URL !== "DOPLŇ_DISCORD_ODKAZ") {
    link.href = DISCORD_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.addEventListener("click", event => {
      event.preventDefault();
      showToast("Discord odkaz doplníme později.");
    });
  }
});
const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());