# SideFlip: Shortless YouTube

<img src="ikony/lewo-128.png" width="64" align="right" alt="SideFlip icon">

A Firefox extension for wide monitors that lets you rearrange the YouTube watch page your way, with simple buttons right on the page.

**[Polski opis niżej ↓](#polski)**

![SideFlip – suggestions on the left, dimmed](docs/screenshot-1.png)

## Features

- **Flip sides**: move the suggested videos column to the left or right (on-page button, toolbar settings or *Alt+Shift+L*).
- **Hide Shorts** everywhere on YouTube: suggestions, home page, search, subscriptions and the menu.
- **Hide watched videos**: videos with a red progress bar disappear (history and playlists stay unchanged).
- **Gap**: push the suggestions column to the very edge of the screen; the video stays where it is.
- **Dim** the suggestions and everything below the video (title, description, comments) for night viewing. Adjustable strength, optional brightening under the mouse cursor.
- **Night mode**: dim automatically between chosen hours.
- **Independent scrolling**: the mouse wheel over the suggestions or the comments scrolls only that area, so the video stays put. The wheel over the video scrolls the whole page.
- **Collapse buttons**: hide the on-page buttons behind a small icon.

All settings are saved and synced with Firefox Sync.

![Buttons and settings](docs/screenshot-3.png)

## Install

- **From Firefox Add-ons** (recommended, auto-updates): search for *SideFlip* on [addons.mozilla.org](https://addons.mozilla.org/).
- **Manually (temporary)**: download the `.xpi` from [Releases](../../releases), open `about:debugging#/runtime/this-firefox` → *Load Temporary Add-on…* and choose the file. It stays until Firefox restarts.

Requires Firefox 142 or newer (desktop).

## Privacy

SideFlip does not collect, send or share any data. It makes no network requests; it only changes how YouTube looks in your browser. Permissions: `storage` (settings) and `alarms` (optional night mode).

## Files

| File | What it does |
|---|---|
| `manifest.json` | Extension manifest (MV3) |
| `content.js`, `lewy-panel.css` | Changes on the YouTube page and on-page buttons |
| `background.js` | Toolbar icon, keyboard shortcut, night mode |
| `popup.html/.css/.js` | Settings window |
| `ustawienia.js` | Shared settings (storage + Firefox Sync) |
| `_locales/` | English and Polish texts |

No build step: the repository is the extension. To package it, zip the files (without `docs/` and `README.md`) and rename to `.xpi`, or run `npx web-ext build`.

## License

[MIT](LICENSE) © 2026 Quadrat

---

## Polski

Wtyczka do Firefoksa stworzona z myślą o szerokich monitorach. Pozwala ułożyć stronę filmu na YouTube po swojemu, prostymi przyciskami bezpośrednio na stronie.

### Funkcje

- **Zmiana strony**: kolumna z proponowanymi filmami po lewej lub po prawej (przycisk na stronie, ustawienia na pasku narzędzi albo *Alt+Shift+L*).
- **Ukrywanie Shorts** na całym YouTube: w proponowanych, na stronie głównej, w wyszukiwaniu, subskrypcjach i menu.
- **Ukrywanie obejrzanych filmów**: znikają filmy z czerwonym paskiem postępu (historia i playlisty bez zmian).
- **Odstęp**: dosunięcie kolumny z proponowanymi do samej krawędzi ekranu; film zostaje na miejscu.
- **Przyciemnianie** proponowanych i wszystkiego pod filmem (tytuł, opis, komentarze) do oglądania nocą. Regulowana siła, opcjonalne rozjaśnianie pod kursorem myszy.
- **Tryb nocny**: automatyczne przyciemnianie w wybranych godzinach.
- **Osobne przewijanie**: kółko nad proponowanymi lub komentarzami przewija tylko je, film stoi w miejscu. Kółko nad filmem przewija całą stronę.
- **Zwijanie przycisków**: chowa przyciski na stronie pod małą ikonką.

Wszystkie ustawienia są zapamiętywane i synchronizowane przez Firefox Sync.

### Instalacja

- **Ze sklepu Firefox Add-ons** (zalecane, z automatycznymi aktualizacjami): wyszukaj *SideFlip* na [addons.mozilla.org](https://addons.mozilla.org/).
- **Ręcznie (tymczasowo)**: pobierz plik `.xpi` z [Releases](../../releases), otwórz `about:debugging#/runtime/this-firefox` → *Załaduj tymczasowy dodatek…* i wskaż plik. Działa do ponownego uruchomienia Firefoksa.

Wymaga Firefoksa 142 lub nowszego (wersja na komputer).

### Prywatność

SideFlip nie zbiera, nie wysyła i nie udostępnia żadnych danych. Nie łączy się z internetem, zmienia tylko wygląd YouTube w Twojej przeglądarce.

### Zgłaszanie błędów

Błędy i pomysły zgłaszaj w zakładce [Issues](../../issues).
