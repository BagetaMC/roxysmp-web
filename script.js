const SERVER_IP = "idk.cz";
const DISCORD_URL = "https://discord.gg/4ZHkEy7Je5";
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

const discordTargets = [document.querySelector("#discordLink"), document.querySelector("#communityDiscord"), document.querySelector("#footerDiscordLink")].filter(Boolean);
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
// Shared support contacts are rendered in every public-page footer.
(function addSupportContacts(){
 const footer=document.querySelector(".site-footer");
 if(!footer || footer.querySelector(".footer-contact, .footer-support"))return;
 const section=document.createElement("section");
 section.className="footer-contact";
 section.setAttribute("aria-label","Kontakt při problémech");
 const heading=document.createElement("h2");
 heading.textContent="Potřebuješ pomoc?";
 const info=document.createElement("p");
 info.append("V případě problémů napiš na ");
 const email=document.createElement("a");
 email.href="mailto:info.roxysmp@gmail.com";
 email.textContent="info.roxysmp@gmail.com";
 info.append(email,".");
 const people=document.createElement("p");
 people.className="footer-contact-people";
 people.append("Nebo kontaktuj majitelku či zpracovatele webu: ");
 const owner=document.createElement("strong");
 owner.textContent="Discord majitelky: @lilly_.ryu";
 const separator=document.createTextNode(" · ");
 const creator=document.createElement("strong");
 creator.textContent="Discord zpracovatele webu: @bagetamc_";
 people.append(owner,separator,creator);
 section.append(heading,info,people);
 const credit=footer.querySelector(".footer-credit");
 if(credit)footer.insertBefore(section,credit);else footer.append(section);
})();

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());
// Public homepage content is read-only. All writes are handled by the authenticated Worker API.
(async function loadRoxyHomepageContent(){
  const API_URL="https://roxysmp-backend.roxysmp.workers.dev";
  try{
    const response=await fetch(API_URL+"/api/content?section=home",{credentials:"omit",cache:"no-store"});
    if(!response.ok)return;
    const data=await response.json();
    const item=(data.items||[]).find(x=>x.itemId==="homepage");
    const p=item&&item.payload;
    if(!p||typeof p!=="object")return;
    const storySection=document.getElementById("originStorySection");
    const storyText=document.getElementById("originStoryText");
    if(storySection&&storyText&&typeof p.originStory==="string"&&p.originStory.trim()){
      storyText.textContent=p.originStory.trim();
      storySection.hidden=false;
    }
    const mapping={homeHeroCopy:"heroCopy",homeWhyIntro:"whyIntro",homeFeature1Title:"feature1Title",homeFeature1Text:"feature1Text",homeFeature2Title:"feature2Title",homeFeature2Text:"feature2Text",homeFeature3Title:"feature3Title",homeFeature3Text:"feature3Text",homeFeature4Title:"feature4Title",homeFeature4Text:"feature4Text"};
    for(const [id,key] of Object.entries(mapping)){
      const el=document.getElementById(id);
      if(el&&typeof p[key]==="string")el.textContent=p[key];
    }
  }catch(error){console.warn("Homepage content unavailable; using built-in defaults.")}
})();


// RoxySMP user navigation: the Worker session is authoritative.
(async function loadUserNavigation(){
 const API_URL="https://roxysmp-backend.roxysmp.workers.dev";
 const profileLink=document.getElementById("profileNavLink");
 if(!profileLink || /(^|\/)profil\.html$/i.test(location.pathname))return;
 try{
  let data;
  if(window.roxySessionCheck){
   data=await window.roxySessionCheck;
  }else{
   const response=await fetch(API_URL+"/api/account/me",{credentials:"include",cache:"no-store"});
   if(!response.ok)return;
   data=await response.json();
  }
  if(data&&data.authenticated&&data.user){
   if(data.csrfToken)sessionStorage.setItem("roxy_user_csrf",data.csrfToken);
   profileLink.textContent=String(data.user.minecraftNick||"Můj profil");
  }
 }catch(error){console.warn("User navigation unavailable");}
})();


// The administration link is visible only with a valid administrator session.
// The Worker still enforces authorization on every admin endpoint.
(async function loadAdminNavigation(){
 const link=document.getElementById("adminNavLink");
 if(!link)return;
 try{
  const response=await fetch("https://roxysmp-backend.roxysmp.workers.dev/api/admin/me",{credentials:"include",cache:"no-store"});
  if(!response.ok)return;
  const data=await response.json();
  if(data&&data.authenticated===true&&typeof data.username==="string"){
   link.hidden=false;
  }
 }catch(error){console.warn("Admin navigation unavailable");}
})();
