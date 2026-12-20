// Tło wtyczki: ikona na pasku, skrót klawiszowy, automatyczne przyciemnianie wieczorem
const PL = (browser.i18n.getUILanguage() || "").toLowerCase().startsWith("pl");

async function pokazStan(lewo) {
  const s = lewo ? "lewo" : "prawo";
  await browser.action.setIcon({
    path: { 16: `ikony/${s}-16.png`, 32: `ikony/${s}-32.png`, 48: `ikony/${s}-48.png` }
  });
  await browser.action.setTitle({
    title: PL
      ? `SideFlip – proponowane po ${lewo ? "lewej" : "prawej"} (kliknij: ustawienia)`
      : `SideFlip – suggestions on the ${lewo ? "left" : "right"} (click: settings)`
  });
}

// skrót klawiszowy: przerzuć panel na drugą stronę
browser.commands.onCommand.addListener(async polecenie => {
  if (polecenie !== "przelacz-strone") return;
  const { lewo } = await wczytajUstawienia();
  await zapiszUstawienia({ lewo: !lewo });
});

// tryb nocny: zmienia przyciemnienie tylko w chwili przejścia dzień <-> noc,
// więc ręczne kliknięcie „Przyciemnij/Rozjaśnij” w międzyczasie jest respektowane
async function sprawdzNoc() {
  const u = await wczytajUstawienia();
  if (!u.autoNoc) {
    if (u.ostatniaFaza !== null) await zapiszUstawienia({ ostatniaFaza: null });
    return;
  }
  const faza = czyNoc(u) ? "noc" : "dzien";
  if (faza === u.ostatniaFaza) return;
  if (u.ostatniaFaza === null && faza === "dzien") {
    // włączenie trybu w dzień: tylko zapamiętaj porę, nie ruszaj przyciemnienia
    await zapiszUstawienia({ ostatniaFaza: faza });
  } else {
    await zapiszUstawienia({ ciemno: faza === "noc", ostatniaFaza: faza });
  }
}

sluchajUstawien((k, v) => {
  if (k === "lewo") pokazStan(v);
  if (k === "autoNoc" || k === "nocOd" || k === "nocDo") sprawdzNoc();
});

browser.alarms.create("tryb-nocny", { periodInMinutes: 1 });
browser.alarms.onAlarm.addListener(a => { if (a.name === "tryb-nocny") sprawdzNoc(); });

async function start() {
  pokazStan((await wczytajUstawienia()).lewo);
  sprawdzNoc();
}
browser.runtime.onStartup.addListener(start);
browser.runtime.onInstalled.addListener(start);
start();

// koło zębate na stronie YouTube działa jak przełącznik okienka ustawień
// (to samo okienko co z ikony na pasku, Firefox 149+; w razie błędu karta)
let okienkoPort = null;   // połączenie z otwartym okienkiem
let okienkoZamknieto = 0; // kiedy okienko ostatnio się zamknęło

browser.runtime.onConnect.addListener(port => {
  if (port.name !== "okienko") return;
  okienkoPort = port;
  port.onDisconnect.addListener(() => {
    if (okienkoPort === port) okienkoPort = null;
    okienkoZamknieto = Date.now();
  });
});

browser.runtime.onMessage.addListener(async wiadomosc => {
  if (!wiadomosc || !wiadomosc.otworzUstawienia) return;
  // okienko jest otwarte → zamknij je
  if (okienkoPort) { okienkoPort.postMessage("zamknij"); return; }
  // okienko zamknęło się samo w chwili naciśnięcia zębatki (klik „obok” okienka)
  // → to było drugie kliknięcie, czyli chęć zamknięcia: nie otwieraj ponownie
  const wcisnieto = wiadomosc.wcisnieto || Date.now();
  if (okienkoZamknieto >= wcisnieto - 150) return;
  try {
    await browser.action.openPopup();
  } catch (e) {
    browser.runtime.openOptionsPage();
  }
});
