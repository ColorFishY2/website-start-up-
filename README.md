# TrackCard

**TrackCard – Dein Weg. Deine Karte. Dein Überblick.**

TrackCard ist eine responsive digitale Mobilitätsplattform für Schülerinnen und Schüler. Das Projekt verbindet Dashboard, Live-Verkehr, Routenplanung, Schulweg, Haltestellen, Wallet, Statistiken und lokale Einstellungen in einer einzigen Anwendung.

> Alle Fahrkarten und Schülerausweise sind Demonstrationskarten. Sie sind keine gültigen Fahrausweise oder offiziellen Dokumente.

## Zwei Präsentationsvarianten

- **`index.html`**: persönliche App-/Dashboard-Version mit Sidebar, Mobile-Navigation und allen Interaktionsbereichen.
- **`website.html`**: eigenständige Präsentationswebsite mit Hero-Bereich, Projektidee, zentralen Plattformbereichen und Datenschutzbereich.
- Über die Buttons `Zur Präsentations-Webseite` und `Zur App` kann zwischen beiden Varianten gewechselt werden.
- Die Präsentationsseite nutzt GSAP/ScrollTrigger, Lenis und Lucide Icons optional über kostenlose CDNs. CSS-/IntersectionObserver-Fallbacks halten Inhalt und Navigation auch ohne diese Dienste funktionsfähig.
- Animierte Inhalte berücksichtigen `prefers-reduced-motion`; die Intro-Animation läuft höchstens einmal pro Browser-Tab-Sitzung.

## Hauptbereiche

- **Dashboard:** Begrüßung, Datum, Uhrzeit, aktiver Schulweg, aktive Karte und Schnellzugriff.
- **Live-Karte:** Leaflet/OpenStreetMap mit Bus-/Zug-Marker, Filtern, Standort, Aktualisierung und Demo-Modus.
- **Routenplaner:** Start, Ziel und Abfahrt; Haltestellenvorschläge und Live-Verbindungen über transport.rest.
- **Mein Schulweg:** Mehrere lokale Schulwege, bevorzugte Abfahrt und Standardweg.
- **Haltestellen:** Suche, Favoriten und nächste Abfahrten.
- **Wallet:** Demo-Fahrkarten und Demo-Schülerausweis erstellen, bearbeiten, löschen, archivieren und vergrößern.
- **Ticket-Shop:** Auswahl bekannter Demo-Ticketarten.
- **Statistiken:** Tatsächlich erfasste Fahrten, Kilometer, geschätzte CO₂-Einsparung und Verkehrsmittel.
- **Einstellungen:** Profil, Darstellungsmodus, Verkehrsmittel und lokaler Datenexport/-löschung.
- **Benachrichtigungen:** Lokales Zentrum und optionaler Browser-Benachrichtigungszugriff.

## Technische Struktur

```text
index.html
assets/
  image.jpg
  icons.svg
css/
  style.css
  responsive.css
js/
  app.js
  storage.js
  api.js
  dashboard.js
  map.js
  routes.js
  school.js
  wallet.js
  statistics.js
  notifications.js
  settings.js
  stops.js
README.md
```

## Technologien

- HTML5
- CSS3
- JavaScript ohne Framework
- Leaflet
- OpenStreetMap
- transport.rest / DB HAFAS
- Local Storage
- SVG-Icons

Die Anwendung benötigt kein Build-System und enthält keine geheimen API-Schlüssel.

## Verwendung

Die Anwendung kann über einen lokalen Webserver gestartet werden:

```bash
cd "C:\Users\User\Desktop\schul project"
python -m http.server 8000
```

Danach im Browser öffnen:

```text
http://localhost:8000
```

Eine alternative Verwendung mit Node.js:

```bash
npx serve
```

## Lokale Daten

Die folgenden Daten werden ausschließlich im Browser gespeichert:

- Profil und Einstellung des Benutzerprofils
- Schulwege
- Wallet-Karten
- Favoriten
- dokumentierte Fahrten
- Benachrichtigungen
- Darstellung hell/dunkel/system

Die Daten können in den Einstellungen als JSON exportiert oder vollständig gelöscht werden.

## Externe Schnittstellen

### Live-Verkehr und Fahrplan

Die Website verwendet transport.rest / DB HAFAS für:

- Fahrzeugpositionsdaten,
- Haltestellensuche,
- Abfahrten,
- Routenverbindungen.

Datenverfügbarkeit, Abdeckung und aktuelle Verspätungsangaben hängen vom Drittanbieter ab. Bei API-Fehlern werden verständliche Statusmeldungen angezeigt.

### Karten

Leaflet lädt Kartendarstellungen von OpenStreetMap. Der Kartenausschnitt wird bei der Live-Abfrage an den Datenanbieter gesendet.

### Standort

Die Standortfreigabe erfolgt ausschließlich nach Zustimmung des Nutzers und wird nicht dauerhaft übertragen oder gespeichert.

## Demo-Modus

Die Live-Karte enthält einen eigenständigen Demo-Modus. Dieser zeigt ausschließlich künstliche Linien und Fahrzeuge. Echte Live-Daten und Demo-Daten werden nie gleichzeitig dargestellt.

Wallet-Karten enthalten immer ein dauerhaft sichtbares „DEMO“-Merkmal und einen QR-Code, der keinen gültigen Fahrausweis erzeugt.

## Statistiken

Statistiken werden aus Nutzerdaten berechnet. Es werden keine erfundenen Nutzerdaten als echte Fakten dargestellt.

Die CO₂-Einsparung wird für die Darstellung mit einem pauschalen Wert von 0,12 kg pro Kilometer geschätzt und klar als Schätzung gekennzeichnet.

## Browser-Benachrichtigungen

Browser-Benachrichtigungen sind optional und werden nur nach ausdrücklicher Freigabe aktiviert. Da das Projekt ohne Backend arbeitet, können keine zuverlässigen Hintergrundbenachrichtigungen garantiert werden.

## Barrierefreiheit und Sicherheit

- Deutsche Hauptsprache
- Tastaturbedienbare Navigation
- Beschriftete Eingabefelder und Aktionen
- Sichere Textausgabe über Escape-Funktionen
- Keine geheimen API-Schlüssel im Frontend
- Eingaben werden nicht ohne Bereinigung in HTML eingefügt
- Responsive Sidebar und mobile Bottom-Navigation

## Bekannte Grenzen

- Ohne Backend gibt es keine Konten oder Server-Synchronisation.
- Live-Daten werden nicht garantiert und können verzögert oder unvollständig sein.
- Routenplanung hängt von den öffentlichen API-Antworten ab.
- Browser-Benachrichtigungen funktionieren nur bei freigegebener Berechtigung und im unterstützten Browser.
- Schulweg- und Walletdaten bleiben lokal und gehen bei Löschung des Website-Speichers verloren.
