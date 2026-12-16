# Website Masura Cabins

Neue Website für [masuracabins.at](https://www.masuracabins.at), gebaut mit [Eleventy](https://www.11ty.dev) als schlanke HTML-Seite.

## Wo steht was?

| Was | Wo |
|---|---|
| Texte, Listen, Bilder pro Seite | `src/_data/*.yml` (bearbeitbar im Online-Editor) |
| Kontakt, Adresse, easybooking-Daten | `src/_data/site.yml` |
| Seitenaufbau | `src/*.njk`, gemeinsamer Rahmen in `src/_includes/base.njk` |
| Design | `src/assets/css/style.css` |
| Fotos | `src/assets/img/` |
| Umleitungen alter Adressen | `src/.htaccess` |

## Online-Editor

Inhalte bearbeiten über [Pages CMS](https://app.pagescms.org) mit dem GitHub-Konto anmelden und dieses Repository wählen.
Die Felder kommen aus `.pages.yml`; nach Änderungen an der Struktur einer YAML-Datei neu erzeugen mit `node tools/make-pages-config.mjs`.

Texte unterstützen Markdown: `**fett**`, `- Aufzählung`, `[Linktext](https://…)`.

## Veröffentlichen

Jede Änderung auf `main` wird automatisch gebaut und per FTP zu World4You hochgeladen (`.github/workflows/deploy.yml`).
Benötigte Secrets unter *Settings → Secrets and variables → Actions*: `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`, optional `FTP_DIR`.
Variable `SITE_ENV`: `test` (Standard, nicht in Google, gelber Hinweis oben) oder `live`.

## Lokal ansehen

```
npm install
npm start
```
