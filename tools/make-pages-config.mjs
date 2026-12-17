// Erzeugt .pages.yml (Online-Editor) automatisch aus den Inhaltsdateien in src/_data,
// damit jedes Feld im Editor vorkommt und beim Speichern nichts verloren geht.
// Aufruf: node tools/make-pages-config.mjs
import fs from "node:fs";
import yaml from "js-yaml";

const files = [
  ["site", "Grunddaten (Kontakt, Adresse, easybooking)"],
  ["start", "Startseite"],
  ["cabins", "Die Cabins"],
  ["buchen", "Preise & Buchen"],
  ["gaestekarte", "Premium Gästekarte"],
  ["infos", "Infos"],
  ["kontakt", "Kontakt und Über uns"],
  ["impressum", "Impressum"],
  ["datenschutz", "Datenschutz"],
  ["navigation", "Menü"],
  ["ui", "Feste Texte (Buttons, Footer) DE/EN"],
  ["en/start", "EN · Startseite"],
  ["en/cabins", "EN · Die Cabins"],
  ["en/buchen", "EN · Preise & Buchen"],
  ["en/gaestekarte", "EN · Premium Gästekarte"],
  ["en/infos", "EN · Infos"],
  ["en/kontakt", "EN · Kontakt"],
  ["en/navigation", "EN · Menü"],

];
const labels = {
  seo: "Google (Titel und Beschreibung)", titel: "Titel", beschreibung: "Beschreibung", text: "Text",
  bild: "Bild", alt: "Bildbeschreibung", button: "Button", link: "Link-Text", liste: "Liste",
  hinweis: "Hinweis", intro: "Einleitung", untertitel: "Unterzeile", fakten: "Eckdaten",
  bild_motiv: "Bildbeschreibung", motiv: "Bildbeschreibung", url: "Adresse", offen: "Beim Laden aufgeklappt",
};
const label = (k) => labels[k] || k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
const isImage = (k) => /^bild/.test(k) && !/motiv/.test(k);

function field(name, v) {
  const f = { name, label: label(name) };
  if (Array.isArray(v)) {
    const first = v.find((x) => x != null);
    if (first && typeof first === "object" && !Array.isArray(first)) {
      const keys = [...new Set(v.flatMap((x) => Object.keys(x || {})))];
      const sample = Object.fromEntries(keys.map((k) => [k, v.map((x) => x?.[k]).find((y) => y != null)]));
      return { ...f, type: "object", list: true, fields: keys.map((k) => field(k, sample[k])) };
    }
    return { ...f, type: "string", list: true };
  }
  if (v && typeof v === "object") return { ...f, type: "object", fields: Object.entries(v).map(([k, x]) => field(k, x)) };
  if (typeof v === "boolean") return { ...f, type: "boolean" };
  if (typeof v === "number") return { ...f, type: "number" };
  if (isImage(name)) return { ...f, type: "image" };
  const s = String(v ?? "");
  if (name === "text" || s.includes("\n") || s.length > 90) return { ...f, type: "text" };
  return { ...f, type: "string" };
}

const content = files.map(([n, l]) => {
  const data = yaml.load(fs.readFileSync(`src/_data/${n}.yml`, "utf8"));
  const entry = { name: n.replace("/", "-"), label: l, type: "file", path: `src/_data/${n}.yml` };
  if (Array.isArray(data)) entry.list = true, entry.fields = field("x", data).fields;
  else entry.fields = Object.entries(data).map(([k, v]) => field(k, v));
  return entry;
});
const out = "# Online-Editor (Pages CMS): automatisch erzeugt mit tools/make-pages-config.mjs\n" +
  yaml.dump({ media: { input: "src/assets/img", output: "/assets/img" }, content }, { lineWidth: 140 });
fs.writeFileSync(".pages.yml", out);
console.log("ok", content.length, "Bereiche");
