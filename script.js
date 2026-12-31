const SERVER_IP = "DOPLŇ_IP_SERVERU";
const DISCORD_URL = "DOPLŇ_DISCORD_ODKAZ";

const menuToggle = document.querySelector("#menuToggle");
const mainNav = document.querySelector("#mainNav");
const toast = document.querySelector("#toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Zavřít navigaci" : "Otevřít navigaci");
  menuToggle.textContent = isOpen ? "×" : "☰";
});

mainNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Otevřít navigaci");
    menuToggle.textContent = "☰";
    mainNav.querySelectorAll("a").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
  });
});

document.querySelector("#copyIp").addEventListener("click", async () => {
  if (!SERVER_IP || SERVER_IP === "DOPLŇ_IP_SERVERU") {
    showToast("Nejdřív doplň IP adresu serveru v souboru script.js.");
    return;
  }
  try {
    await navigator.clipboard.writeText(SERVER_IP);
    showToast("IP adresa zkopírována!");
  } catch {
    showToast("Kopírování není dostupné. IP: " + SERVER_IP);
  }
});

const ipStrong = document.createElement("strong");
ipStrong.textContent = SERVER_IP;
const ipStatus = document.querySelector("#copyStatus");
ipStatus.replaceChildren("IP adresa serveru: ", ipStrong);

const discordLink = document.querySelector("#discordLink");
if (DISCORD_URL && DISCORD_URL !== "DOPLŇ_DISCORD_ODKAZ") {
  discordLink.href = DISCORD_URL;
  discordLink.target = "_blank";
  discordLink.rel = "noopener noreferrer";
} else {
  discordLink.addEventListener("click", event => {
    event.preventDefault();
    showToast("Discord odkaz zatím není nastaven.");
  });
}

const statLabels = {
  kills: { heading: "ZABITÍ", value: "—" },
  deaths: { heading: "ÚMRTÍ", value: "—" },
  rank: { heading: "RANK", value: "—" }
};

document.querySelectorAll(".stat-tab").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".stat-tab").forEach(tab => tab.classList.remove("selected"));
    button.classList.add("selected");
    document.querySelector("#statHeading").textContent = statLabels[button.dataset.stat].heading;
    document.querySelectorAll("#leaderboard tr td:last-child").forEach(cell => {
      cell.textContent = statLabels[button.dataset.stat].value;
    });
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();