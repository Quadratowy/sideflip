// Okno ustawień SideFlip (po kliknięciu ikony na pasku i w about:addons → Opcje)
const PL = (browser.i18n.getUILanguage() || "").toLowerCase().startsWith("pl");
const T = PL ? {
  strona: "Proponowane filmy", lewo: "Lewo", prawo: "Prawo",
  bezShorts: "Ukryj Shorts",
  bezObejrzanych: "Ukryj obejrzane filmy",
  bezObejrzanychOpis: "historia i playlisty bez zmian",
  przewijanaLista: "Przewijana lista proponowanych",
  przewijanaListaOpis: "kółko nad listą przewija tylko listę",
  przewijaneKomentarze: "Przewijany obszar pod filmem",
  przewijaneKomentarzeOpis: "kółko nad filmem przewija całą stronę", krawedz: "Odstęp – kolumna przy krawędzi",
  zwiniete: "Zwiń przyciski na stronie",
  hPrzyciemnianie: "Przyciemnianie", ciemno: "Przyciemnij teraz",
  sila: "Siła przyciemnienia", jasnoPodKursorem: "Rozjaśniaj pod kursorem myszy",
  hNoc: "Tryb nocny", autoNoc: "Przyciemniaj automatycznie", od: "od", do: "do",
  skrot: "Alt+Shift+L – przerzuć panel na drugą stronę"
} : {
  strona: "Suggested videos", lewo: "Left", prawo: "Right",
  bezShorts: "Hide Shorts",
  bezObejrzanych: "Hide watched videos",
  bezObejrzanychOpis: "history and playlists unchanged",
  przewijanaLista: "Scrollable suggestions list",
  przewijanaListaOpis: "the wheel over the list scrolls only the list",
  przewijaneKomentarze: "Scrollable area below the video",
  przewijaneKomentarzeOpis: "wheel over the video scrolls the whole page", krawedz: "Gap – column at screen edge",
  zwiniete: "Collapse on-page buttons",
  hPrzyciemnianie: "Dimming", ciemno: "Dim now",
  sila: "Dimming strength", jasnoPodKursorem: "Brighten under the mouse cursor",
  hNoc: "Night mode", autoNoc: "Dim automatically", od: "from", do: "to",
  skrot: "Alt+Shift+L – flip the panel to the other side"
};

document.documentElement.lang = PL ? "pl" : "en";
if (location.hash === "#karta") document.documentElement.classList.add("karta");
for (const el of document.querySelectorAll("[data-t]")) el.textContent = T[el.dataset.t];

const $ = id => document.getElementById(id);
const PRZELACZNIKI = ["przewijanaLista", "bezShorts", "bezObejrzanych", "przewijaneKomentarze", "krawedz", "zwiniete", "ciemno", "jasnoPodKursorem", "autoNoc"];

function pokaz(u) {
  $("naLewo").setAttribute("aria-pressed", String(u.lewo));
  $("naPrawo").setAttribute("aria-pressed", String(!u.lewo));
  $("logo").src = `ikony/${u.lewo ? "lewo" : "prawo"}-32.png`;
  for (const k of PRZELACZNIKI) $(k).checked = u[k];
  if (document.activeElement !== $("sila")) $("sila").value = u.sila;
  $("silaWartosc").textContent = $("sila").value + "%";
  if (document.activeElement !== $("nocOd")) $("nocOd").value = u.nocOd;
  if (document.activeElement !== $("nocDo")) $("nocDo").value = u.nocDo;
  $("godziny").classList.toggle("wylaczone", !u.autoNoc);
}

let u;
wczytajUstawienia().then(w => { u = w; pokaz(u); });
sluchajUstawien((k, v) => { if (u) { u[k] = v; pokaz(u); } });

$("naLewo").addEventListener("click", () => zapiszUstawienia({ lewo: true }));
$("naPrawo").addEventListener("click", () => zapiszUstawienia({ lewo: false }));
for (const k of PRZELACZNIKI) {
  $(k).addEventListener("change", e => zapiszUstawienia({ [k]: e.target.checked }));
}

// suwaki: w trakcie przesuwania zapis lokalny (podgląd na żywo), po puszczeniu także do Sync
for (const [id, jednostka] of [["sila", "%"]]) {
  const el = $(id);
  el.addEventListener("input", () => {
    $(id + "Wartosc").textContent = el.value + jednostka;
    zapiszUstawienia({ [id]: Number(el.value) }, { tylkoLokalnie: true });
  });
  el.addEventListener("change", () => zapiszUstawienia({ [id]: Number(el.value) }));
}

for (const id of ["nocOd", "nocDo"]) {
  $(id).addEventListener("change", e => {
    if (/^\d{1,2}:\d{2}$/.test(e.target.value)) zapiszUstawienia({ [id]: e.target.value });
  });
}

// zgłoś tłu, że okienko jest otwarte (zębatka na stronie może je wtedy zamknąć)
if (!document.documentElement.classList.contains("karta")) {
  const port = browser.runtime.connect({ name: "okienko" });
  port.onMessage.addListener(m => { if (m === "zamknij") window.close(); });
}
