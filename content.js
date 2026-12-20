// SideFlip: strona YouTube – układ kolumn, przyciemnianie, Shorts, odstęp, przyciski na stronie
const root = document.documentElement;
const PL = ((browser.i18n && browser.i18n.getUILanguage()) || navigator.language || "")
  .toLowerCase().startsWith("pl");
const TEKST = PL
  ? { naPrawo: "Przenieś na prawo", naLewo: "Przenieś na lewo",
      przyciemnij: "Przyciemnij", rozjasnij: "Rozjaśnij",
      dodajOdstep: "Dodaj odstęp", usunOdstep: "Usuń odstęp",
      ukryjShorts: "Ukryj Shorts", pokazShorts: "Pokaż Shorts",
      zwin: "Zwiń przyciski", rozwin: "Pokaż przyciski SideFlip",
      ustawienia: "Ustawienia SideFlip" }
  : { naPrawo: "Move to the right", naLewo: "Move to the left",
      przyciemnij: "Dim", rozjasnij: "Brighten",
      dodajOdstep: "Add gap", usunOdstep: "Remove gap",
      ukryjShorts: "Hide Shorts", pokazShorts: "Show Shorts",
      zwin: "Collapse buttons", rozwin: "Show SideFlip buttons",
      ustawienia: "SideFlip settings" };

let u = { ...DOMYSLNE };
let grupa = null, btnUstawienia = null, btnZwin = null, btnCiemno = null, btnShorts = null, btnOdstep = null, btnStrona = null;
let ramka = 0;
let przesuniecie = 0;
let pelnaStrona = false; // chwilowo przewijana cała strona zamiast obszaru pod filmem

function zastosuj() {
  root.toggleAttribute("data-yt-lewy-panel", u.lewo);
  root.toggleAttribute("data-yt-lp-ciemno", u.ciemno);
  root.toggleAttribute("data-yt-lp-krawedz", u.krawedz);
  root.toggleAttribute("data-yt-lp-bez-shorts", u.bezShorts);
  root.toggleAttribute("data-yt-lp-bez-obejrzanych", u.bezObejrzanych);
  root.toggleAttribute("data-yt-lp-przew-kom", u.przewijaneKomentarze && !pelnaStrona);
  root.toggleAttribute("data-yt-lp-przew-lista", u.przewijanaLista);
  oznaczStrone();
  root.toggleAttribute("data-yt-lp-jasno-pod-kursorem", u.jasnoPodKursorem);
  const sila = Math.min(95, Math.max(0, u.sila));
  root.style.setProperty("--yt-lp-jasnosc", String(1 - sila / 100));
  odswiezPrzyciski();
  zaplanujPozycje();
}

zastosuj();
wczytajUstawienia().then(w => { u = w; zastosuj(); });
sluchajUstawien((k, v) => { u[k] = v; zastosuj(); });

// na stronie historii i playlist obejrzane filmy zostają widoczne
function oznaczStrone() {
  const p = location.pathname;
  root.toggleAttribute("data-yt-lp-pokaz-obejrzane",
    p.startsWith("/feed/history") || p.startsWith("/playlist"));
}

// ---------- ikony ----------
const SVG = "http://www.w3.org/2000/svg";
function ikona(sciezki, lustro = false) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "20");
  svg.setAttribute("height", "20");
  svg.setAttribute("aria-hidden", "true");
  if (lustro) svg.style.transform = "scaleX(-1)";
  for (const [d, styl] of sciezki) {
    const p = document.createElementNS(SVG, "path");
    p.setAttribute("d", d);
    if (styl === "linia") {
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", "currentColor");
      p.setAttribute("stroke-width", "2");
      p.setAttribute("stroke-linecap", "round");
      p.setAttribute("stroke-linejoin", "round");
    } else p.setAttribute("fill", "currentColor");
    svg.appendChild(p);
  }
  return svg;
}
// rysowane dla lewej strony; lustro = wersja dla prawej
const strzalka = wPrawo => ikona([["M20 11H7.8l4.6-4.6L11 5l-7 7 7 7 1.4-1.4L7.8 13H20z"]], wPrawo);
const ksiezyc = () => ikona([["M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"]]);
const slonce = () => ikona([
  ["M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z"],
  ["M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4", "linia"]
]);
const doKrawedzi = prawa => ikona([["M3 5h2v14H3z"], ["M21 11h-9.2l3.6-3.6L14 6l-6 6 6 6 1.4-1.4-3.6-3.6H21z"]], prawa);
const odKrawedzi = prawa => ikona([["M3 5h2v14H3z"], ["M7 11h10.2l-3.6-3.6L15 6l6 6-6 6-1.4-1.4 3.6-3.6H7z"]], prawa);
const TELEFON = "M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z";
const shortsUkryte = () => ikona([[TELEFON, "linia"], ["M3 3l18 18", "linia"]]);
const shortsWidoczne = () => ikona([[TELEFON, "linia"], ["M10.5 9.5v5l4-2.5z"]]);
const szewronDoKrawedzi = prawa => ikona([["M15 6l-6 6 6 6", "linia"]], prawa);
const szewronOdKrawedzi = prawa => ikona([["M9 6l6 6-6 6", "linia"]], prawa);

const zebatka = () => ikona([
  ["M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z", "linia"],
  ["M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.5 7.5 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5A7.5 7.5 0 0 0 7 6.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a7.5 7.5 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.5 7.5 0 0 0 2.6-1.5l2.4 1 2-3.4z", "linia"]
]);

function tekst(t) {
  const s = document.createElement("span");
  s.className = "yt-lp-tekst";
  s.textContent = t;
  return s;
}

// ---------- przyciski ----------
function nowyPrzycisk(klik, klasa = "") {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "yt-lp-btn " + klasa;
  b.addEventListener("click", klik);
  return b;
}

function utworzPrzyciski() {
  if (grupa || !document.body) return;
  grupa = document.createElement("div");
  grupa.id = "yt-lewy-panel-przyciski";
  btnZwin = nowyPrzycisk(() => zapiszUstawienia({ zwiniete: !u.zwiniete }), "yt-lp-zwin");
  let wcisnieto = 0;
  btnUstawienia = nowyPrzycisk(() => browser.runtime.sendMessage({ otworzUstawienia: true, wcisnieto }), "yt-lp-ikona");
  btnUstawienia.addEventListener("pointerdown", () => { wcisnieto = Date.now(); });
  btnUstawienia.append(zebatka());
  opisz(btnUstawienia, TEKST.ustawienia);
  btnCiemno = nowyPrzycisk(() => zapiszUstawienia({ ciemno: !u.ciemno }));
  btnShorts = nowyPrzycisk(() => zapiszUstawienia({ bezShorts: !u.bezShorts }));
  btnOdstep = nowyPrzycisk(() => zapiszUstawienia({ krawedz: !u.krawedz }));
  btnStrona = nowyPrzycisk(() => zapiszUstawienia({ lewo: !u.lewo }));
  grupa.append(btnZwin, btnUstawienia, btnCiemno, btnShorts, btnOdstep, btnStrona);
  document.body.appendChild(grupa);
  odswiezPrzyciski();
  zaplanujPozycje();
}

function opisz(btn, napis, wcisniety) {
  btn.title = napis;
  btn.setAttribute("aria-label", napis);
  if (wcisniety !== undefined) btn.setAttribute("aria-pressed", String(wcisniety));
}

function odswiezPrzyciski() {
  if (!grupa) return;
  const { lewo, ciemno, krawedz, bezShorts, zwiniete } = u;
  // kolejność od krawędzi: zwiń, ustawienia, przyciemnij, shorts, odstęp, strzałka (strzałka najbliżej filmu)
  grupa.style.flexDirection = lewo ? "row" : "row-reverse";
  grupa.classList.toggle("yt-lp-zwiniete", zwiniete);

  const napisZwin = zwiniete ? TEKST.rozwin : TEKST.zwin;
  btnZwin.replaceChildren(zwiniete ? szewronOdKrawedzi(!lewo) : szewronDoKrawedzi(!lewo));
  opisz(btnZwin, napisZwin);

  const napisCiemno = ciemno ? TEKST.rozjasnij : TEKST.przyciemnij;
  btnCiemno.replaceChildren(ciemno ? slonce() : ksiezyc(), tekst(napisCiemno));
  opisz(btnCiemno, napisCiemno, ciemno);

  const napisShorts = bezShorts ? TEKST.pokazShorts : TEKST.ukryjShorts;
  btnShorts.replaceChildren(bezShorts ? shortsWidoczne() : shortsUkryte(), tekst(napisShorts));
  opisz(btnShorts, napisShorts, bezShorts);

  const napisOdstep = krawedz ? TEKST.usunOdstep : TEKST.dodajOdstep;
  const ik = krawedz ? odKrawedzi(!lewo) : doKrawedzi(!lewo);
  btnOdstep.replaceChildren(...(lewo ? [ik, tekst(napisOdstep)] : [tekst(napisOdstep), ik]));
  opisz(btnOdstep, napisOdstep, krawedz);

  const napisStrona = lewo ? TEKST.naPrawo : TEKST.naLewo;
  btnStrona.replaceChildren(...(lewo
    ? [tekst(napisStrona), strzalka(true)]
    : [strzalka(false), tekst(napisStrona)]));
  opisz(btnStrona, napisStrona);
}

// ---------- odstęp: przesunięcie kolumny do krawędzi ----------
// położenie treści kolumny bez naszego przesunięcia (offsetLeft ignoruje transform)
function polozenieBazowe(sec) {
  const rodzic = sec.offsetParent || document.body;
  const r = rodzic.getBoundingClientRect();
  const st = getComputedStyle(sec);
  const x = r.left + rodzic.clientLeft + sec.offsetLeft;
  return {
    boxLeft: x,
    boxRight: x + sec.offsetWidth,
    left: x + parseFloat(st.paddingLeft),
    right: x + sec.offsetWidth - parseFloat(st.paddingRight)
  };
}

function ustawPrzesuniecie(sec) {
  let px = 0;
  if (u.krawedz && sec) {
    const b = polozenieBazowe(sec);
    const szer = root.clientWidth; // szerokość okna bez paska przewijania
    const m = Math.max(0, u.margines);
    if (u.lewo) {
      px = Math.min(0, Math.ceil(m - b.left));                 // tylko na zewnątrz
      px = Math.max(px, Math.ceil(-b.boxLeft));                  // nie wychodź za lewą krawędź
    } else {
      px = Math.max(0, Math.floor((szer - m) - b.right));       // tylko na zewnątrz
      px = Math.min(px, Math.floor(szer - b.boxRight));          // nie wychodź za prawą krawędź
      px = Math.max(0, px);                                      // (bez poziomego paska przewijania)
    }
  }
  if (px !== przesuniecie) {
    przesuniecie = px;
    root.style.setProperty("--yt-lp-przesuniecie", px + "px");
  }
}

// ---------- pozycja przycisków w górnym pasku ----------
function ukryj() { if (grupa) grupa.hidden = true; }

// przewijany obszar pod filmem: tytuł, opis i komentarze sięgają dokładnie do dołu okna,
// lista proponowanych też, więc strona nie ma czego przewijać i film stoi w miejscu
let wysokoscPod = -1, wysokoscListy = -1, korekta = 0;
function ustawWysokoscPod(flexy) {
  if (!u.przewijaneKomentarze || pelnaStrona || !flexy) { korekta = 0; return; }
  const pod = flexy.querySelector("#below");
  const kolumny = flexy.querySelector("#columns");
  if (!pod) return;
  const H = window.innerHeight;
  // gdy mimo wszystko strona jest odrobinę wyższa niż okno (marginesy YouTube), dopasuj
  // (tylko gdy lista też jest przewijana – inaczej długa lista sama wydłuża stronę)
  if (u.przewijanaLista && window.scrollY === 0) {
    const nadmiar = document.scrollingElement.scrollHeight - H;
    if (nadmiar > 0 && wysokoscPod > 200) korekta = Math.min(300, korekta + nadmiar);
  }
  const gora = pod.getBoundingClientRect().top + window.scrollY;
  const wys = Math.max(200, Math.floor(H - gora - korekta));
  if (wys !== wysokoscPod) {
    wysokoscPod = wys;
    root.style.setProperty("--yt-lp-wys-pod", wys + "px");
  }
  if (kolumny) {
    const goraKol = kolumny.getBoundingClientRect().top + window.scrollY;
    const wysL = Math.max(200, Math.floor(H - goraKol - korekta));
    if (wysL !== wysokoscListy) {
      wysokoscListy = wysL;
      root.style.setProperty("--yt-lp-wys-lista", wysL + "px");
    }
  }
}

// ---------- przełączanie na przewijanie całej strony ----------
// kółko nad filmem (albo przewinięcie strony paskiem/klawiaturą) chwilowo wyłącza
// osobne przewijanie obszaru pod filmem; powrót na samą górę strony włącza je z powrotem
function naStronieFilmu() {
  const flexy = document.querySelector("ytd-watch-flexy");
  return location.pathname.startsWith("/watch") && flexy && !flexy.hidden &&
    !document.fullscreenElement && !flexy.hasAttribute("fullscreen");
}
function obszarPod() { return document.querySelector("ytd-watch-flexy #below"); }

function wlaczPelnaStrone(doPrzewiniecia) {
  const pod = obszarPod();
  const wKomentarzach = pod ? pod.scrollTop : 0; // ciągłość: strona zaczyna tam, gdzie byłeś
  const y = window.scrollY;
  pelnaStrona = true;
  zastosuj();
  window.scrollTo(0, y + wKomentarzach + doPrzewiniecia);
}

function wylaczPelnaStrone() {
  pelnaStrona = false;
  zastosuj();
  const pod = obszarPod();
  if (pod) pod.scrollTop = 0;
}

window.addEventListener("wheel", e => {
  if (!u.przewijaneKomentarze || pelnaStrona || e.deltaY <= 0 || !naStronieFilmu()) return;
  const t = e.target instanceof Element ? e.target : null;
  if (t && t.closest("ytd-watch-flexy #below, ytd-watch-flexy #secondary, #yt-lewy-panel-przyciski, " +
                      "tp-yt-iron-dropdown, ytd-popup-container, tp-yt-paper-dialog")) return;
  e.preventDefault();
  const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
  wlaczPelnaStrone(dy);
}, { passive: false, capture: true });

window.addEventListener("scroll", () => {
  if (!u.przewijaneKomentarze) return;
  if (!pelnaStrona && window.scrollY > 4 && naStronieFilmu()) wlaczPelnaStrone(0);
  else if (pelnaStrona && window.scrollY <= 0) wylaczPelnaStrone();
}, { passive: true });

document.addEventListener("yt-navigate-finish", () => {
  if (pelnaStrona) { pelnaStrona = false; zastosuj(); }
});
window.addEventListener("resize", () => { korekta = 0; });

function pozycjonuj() {
  oznaczStrone();
  const flexy = document.querySelector("ytd-watch-flexy");
  const sec = flexy && flexy.querySelector("#secondary");
  ustawPrzesuniecie(sec);
  if (flexy && !flexy.hidden) ustawWysokoscPod(flexy);
  if (!grupa) return;

  const naFilmie = location.pathname.startsWith("/watch") && flexy && !flexy.hidden;
  if (!naFilmie || !sec || document.fullscreenElement || flexy.hasAttribute("fullscreen")) return ukryj();

  const masthead = document.querySelector("#masthead-container") || document.querySelector("ytd-masthead");
  if (!masthead) return ukryj();
  const b = polozenieBazowe(sec);
  const kLeft = b.left + przesuniecie, kRight = b.right + przesuniecie;
  const m = masthead.getBoundingClientRect();
  if (kRight - kLeft < 150 || m.height < 20) return ukryj(); // wąskie okno – jedna kolumna

  // wolne miejsca w górnym pasku między logo, wyszukiwarką i ikonami
  const szer = root.clientWidth;
  const przeszkody = ["#start", "#center", "#end"]
    .map(s => masthead.querySelector(s))
    .filter(Boolean)
    .map(e => e.getBoundingClientRect())
    .filter(r => r.width > 0)
    .sort((a, c) => a.left - c.left);
  const wolne = [];
  let x = 8;
  for (const p of przeszkody) {
    if (p.left - 12 > x) wolne.push([x, p.left - 12]);
    x = Math.max(x, p.right + 12);
  }
  if (szer - 8 > x) wolne.push([x, szer - 8]);

  grupa.hidden = false;
  const srodek = (kLeft + kRight) / 2;
  for (const [kompakt, maxOdleglosc] of [[false, 250], [true, Infinity]]) {
    grupa.classList.toggle("yt-lp-kompakt", kompakt);
    const w = grupa.offsetWidth, h = grupa.offsetHeight;
    const cel = srodek - w / 2;
    let najlepsze = null;
    for (const [l, r] of wolne) {
      if (r - l < w) continue;
      const poz = Math.min(Math.max(cel, l), r - w);
      if (najlepsze === null || Math.abs(poz - cel) < Math.abs(najlepsze - cel)) najlepsze = poz;
    }
    if (najlepsze !== null && Math.abs(najlepsze - cel) <= maxOdleglosc) {
      grupa.style.left = Math.round(najlepsze) + "px";
      grupa.style.top = Math.round(m.top + (m.height - h) / 2) + "px";
      return;
    }
  }
  ukryj(); // brak miejsca – zostaje okno ustawień pod ikoną na pasku narzędzi
}

function zaplanujPozycje() {
  if (ramka) return;
  ramka = requestAnimationFrame(() => { ramka = 0; pozycjonuj(); });
}

function start() {
  utworzPrzyciski();
  window.addEventListener("resize", zaplanujPozycje);
  document.addEventListener("fullscreenchange", zaplanujPozycje);
  document.addEventListener("yt-navigate-finish", zaplanujPozycje);
  document.addEventListener("yt-page-data-updated", zaplanujPozycje);
  setInterval(pozycjonuj, 1000); // zabezpieczenie: YouTube często przebudowuje stronę
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
else start();
