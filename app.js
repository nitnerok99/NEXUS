"use strict";
const $ = (id) => document.getElementById(id);

function updateClock() {
  const now = new Date();
  $("hours").textContent = String(now.getHours()).padStart(2, "0");
  $("minutes").textContent = String(now.getMinutes()).padStart(2, "0");
  $("seconds").textContent = String(now.getSeconds()).padStart(2, "0");
  $("date").textContent = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  }).format(now);
  const start = new Date(now.getFullYear(), 0, 0);
  $("dayNumber").textContent = Math.floor((now - start) / 86400000);
  $("year").textContent = now.getFullYear();
}
updateClock();
setInterval(updateClock, 250);

const pageTitles = {home:"Accueil",notes:"Mes notes",tools:"Mes outils",settings:"Paramètres"};
function showPage(page) {
  document.querySelectorAll(".page").forEach(section => section.classList.remove("active"));
  document.querySelectorAll("[data-page]").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });
  const selectedPage = $(page);
  if (!selectedPage) return;
  selectedPage.classList.add("active");
  $("pageTitle").textContent = pageTitles[page];
}
document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

const NOTES_KEY = "nexusPersonalNotesV1";
const notesInput = $("notesInput");
try {
  notesInput.value = localStorage.getItem(NOTES_KEY) || "";
} catch (error) {
  $("saveStatus").textContent = "Stockage indisponible";
}
let saveTimeout;
notesInput.addEventListener("input", () => {
  $("saveStatus").textContent = "Sauvegarde en cours...";
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    try {
      localStorage.setItem(NOTES_KEY, notesInput.value);
      $("saveStatus").textContent = "✓ Notes sauvegardées";
    } catch (error) {
      $("saveStatus").textContent = "Erreur de sauvegarde";
    }
  }, 300);
});

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    } else if (document.exitFullscreen) {
      await document.exitFullscreen();
    }
  } catch (error) {
    alert("Le plein écran n'est pas disponible dans ce navigateur.");
  }
}
$("fullscreenButton").addEventListener("click", toggleFullscreen);
$("fullscreenTool").addEventListener("click", toggleFullscreen);

document.addEventListener("click", async () => {
  try {
    if (screen.orientation?.lock) await screen.orientation.lock("landscape");
  } catch (error) {
    // Le verrouillage paysage n'est pas pris en charge par tous les navigateurs iOS.
  }
}, {once:true});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
