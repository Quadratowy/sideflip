// Wspólne ustawienia wtyczki (background.js, content.js, popup.js).
// Zapis do storage.sync (Firefox Sync: przetrwa reinstalację i przenosi się na inne
// komputery, jeśli Sync jest włączony) i jednocześnie do storage.local jako kopia.
const DOMYSLNE = {
  lewo: true,               // panel proponowanych po lewej
  ciemno: false,            // przyciemnianie włączone
  krawedz: false,           // odstęp: kolumna przy krawędzi ekranu
  bezShorts: false,         // ukrywanie Shorts
  bezObejrzanych: false,
  przewijanaLista: true,    // lista proponowanych przewija się osobno (przyklejona)
  przewijaneKomentarze: true, // opis i komentarze przewijają się osobno, film stoi w miejscu    // ukrywanie obejrzanych filmów (z czerwonym paskiem postępu)
  zwiniete: false,          // przyciski na stronie zwinięte
  sila: 60,                 // siła przyciemnienia w %
  margines: 16,             // odstęp kolumny od krawędzi w px (bez opcji w okienku)
  jasnoPodKursorem: false,  // rozjaśniaj przyciemnione pod kursorem
  autoNoc: false,           // automatyczne przyciemnianie wieczorem
  nocOd: "21:00",
  nocDo: "07:00",
  ostatniaFaza: null        // wewnętrzne: "noc" / "dzien" (tylko lokalnie)
};
const KLUCZE_USTAWIEN = Object.keys(DOMYSLNE);
const TYLKO_LOKALNE = new Set(["ostatniaFaza"]);

function normalizuj(k, v) {
  const d = DOMYSLNE[k];
  if (v === undefined || v === null) return d;
  if (typeof d === "boolean") return v === true || v === false ? v : d;
  if (typeof d === "number") {
    const n = Number(v);
    return Number.isFinite(n) ? n : d;
  }
  if (typeof d === "string") return /^\d{1,2}:\d{2}$/.test(v) ? v : d;
  return v;
}

async function wczytajUstawienia() {
  let lokalne = {}, synch = {};
  try { lokalne = await browser.storage.local.get(KLUCZE_USTAWIEN); } catch (e) {}
  try { synch = await browser.storage.sync.get(KLUCZE_USTAWIEN); } catch (e) {}
  const s = { ...lokalne, ...synch };
  if ("ostatniaFaza" in lokalne) s.ostatniaFaza = lokalne.ostatniaFaza;
  const u = {};
  for (const k of KLUCZE_USTAWIEN) u[k] = normalizuj(k, s[k]);
  return u;
}

// tylkoLokalnie: dla suwaków w trakcie przesuwania (Sync ma limit liczby zapisów)
async function zapiszUstawienia(zmiany, { tylkoLokalnie = false } = {}) {
  const doSync = {};
  for (const k in zmiany) if (!TYLKO_LOKALNE.has(k)) doSync[k] = zmiany[k];
  const zadania = [browser.storage.local.set(zmiany)];
  if (!tylkoLokalnie && Object.keys(doSync).length) zadania.push(browser.storage.sync.set(doSync));
  await Promise.allSettled(zadania);
}

// wywołuje f(klucz, wartość) dla każdej zmiany ustawień, niezależnie od obszaru zapisu
function sluchajUstawien(f) {
  browser.storage.onChanged.addListener((zmiany, obszar) => {
    if (obszar !== "sync" && obszar !== "local") return;
    for (const k of KLUCZE_USTAWIEN) {
      if (!(k in zmiany)) continue;
      if (obszar === "sync" && TYLKO_LOKALNE.has(k)) continue;
      f(k, normalizuj(k, zmiany[k].newValue));
    }
  });
}

function minutyDnia(s) {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
}

// czy teraz jest pora nocna wg ustawień (obsługuje przejście przez północ)
function czyNoc(u, teraz = new Date()) {
  const t = teraz.getHours() * 60 + teraz.getMinutes();
  const a = minutyDnia(u.nocOd), b = minutyDnia(u.nocDo);
  if (a === b) return false;
  return a < b ? (t >= a && t < b) : (t >= a || t < b);
}
