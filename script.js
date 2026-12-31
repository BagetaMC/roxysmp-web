const SERVER_IP = "DOPLŇ_IP_SERVERU";
const DISCORD_URL = "DOPLŇ_DISCORD_ODKAZ";

const menuToggle = document.querySelector("#menuToggle");
const mainNav = document.querySelector("#mainNav");
const toast = document.querySelector("#toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

menuToggle.addEventListener("click", () => {
  const opened = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(opened));
  menuToggle.setAttribute("aria-label", opened ? "Zavřít menu" : "Otevřít menu");
});

mainNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Otevřít menu");
  });
});

document.querySelector("#copyIp").addEventListener("click", async () => {
  if (SERVER_IP === "DOPLŇ_IP_SERVERU") {
    showToast("IP serveru zatím není nastavená.");
    return;
  }
  try {
    await navigator.clipboard.writeText(SERVER_IP);
    showToast("IP adresa zkopírována!");
  } catch {
    showToast("IP serveru: " + SERVER_IP);
  }
});

const ipStrong = document.createElement("strong");
ipStrong.textContent = SERVER_IP;
document.querySelector("#copyStatus").replaceChildren("IP SERVERU: ", ipStrong);

const discordLink = document.querySelector("#discordLink");
if (DISCORD_URL !== "DOPLŇ_DISCORD_ODKAZ") {
  discordLink.href = DISCORD_URL;
  discordLink.target = "_blank";
  discordLink.rel = "noopener noreferrer";
} else {
  discordLink.addEventListener("click", event => {
    event.preventDefault();
    showToast("Discord odkaz zatím není nastavený.");
  });
}

document.querySelector("#voteButton").addEventListener("click", () => {
  showToast("Odkazy na hlasování doplníme později.");
});

const headings = {kills:"ZABITÍ",deaths:"ÚMRTÍ",rank:"RANK"};
document.querySelectorAll(".stat-tab").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".stat-tab").forEach(tab => tab.classList.remove("selected"));
    button.classList.add("selected");
    document.querySelector("#statHeading").textContent = headings[button.dataset.stat];
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();