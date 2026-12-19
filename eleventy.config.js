import fs from "node:fs";
import yaml from "js-yaml";
import markdownIt from "markdown-it";
import { HtmlBasePlugin } from "@11ty/eleventy";

const md = markdownIt({ html: false, linkify: true, typographer: false });

export default function (eleventyConfig) {
  // Für die Testseite in einem Unterordner (GitHub Pages) werden alle Links automatisch angepasst.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Inhalte (Texte, Preise, Listen) liegen als YAML in src/_data – dort bearbeitet sie der Online-Editor.
  eleventyConfig.addDataExtension("yml,yaml", (contents) => yaml.load(contents));

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/favicon.png": "favicon.png" });
  eleventyConfig.addPassthroughCopy({ "src/.htaccess": ".htaccess" });
  eleventyConfig.addPassthroughCopy({
    "node_modules/jquery/dist/jquery.min.js": "assets/js/jquery.min.js",
    "node_modules/@fontsource/jost/files/jost-latin-400-normal.woff2": "assets/fonts/jost-400.woff2",
    "node_modules/@fontsource/jost/files/jost-latin-500-normal.woff2": "assets/fonts/jost-500.woff2",
    "node_modules/@fontsource/jost/files/jost-latin-600-normal.woff2": "assets/fonts/jost-600.woff2",
  });

  // Markdown aus den Inhaltsdateien: ganzer Block oder nur eine Zeile (ohne <p>)
  eleventyConfig.addFilter("md", (s) => (s ? md.render(String(s)) : ""));
  eleventyConfig.addFilter("mdi", (s) => (s ? md.renderInline(String(s)) : ""));
  eleventyConfig.addFilter("tel", (s) => String(s || "").replace(/[^\d+]/g, ""));
  eleventyConfig.addFilter("wa", (s) => String(s || "").replace(/[^\d]/g, ""));
  // Platzhalter {{PREIS_AB}} usw. in Texten aus site.preise füllen
  eleventyConfig.addFilter("preise", (t, site) => String(t || "")
    .replaceAll("{{PREIS_AB}}", site.preise.ab).replaceAll("{{PREIS_SOMMER}}", site.preise.sommer)
    .replaceAll("{{PREIS_WINTER}}", site.preise.winter).replaceAll("{{PREIS_WEIHNACHTEN}}", site.preise.weihnachten)
    .replaceAll("{{PREIS_PERSON}}", site.preise.weitere_person));
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));
  eleventyConfig.addGlobalData("sprachen", ["de", "en"]);
  eleventyConfig.addGlobalData("buildVersion", () => Date.now().toString(36));

  // E-Mail-Adressen gegen Spam-Sammler verschleiern: im HTML steht nie die Adresse im Klartext,
  // main.js setzt sie beim Besucher wieder als normalen mailto-Link zusammen.
  // Einheitlich: Links auf andere Websites öffnen in einem neuen Tab, eigene Seiten im selben Tab.

  eleventyConfig.addFilter("webp", (u) =>
    u && /\.jpg$/.test(u) && fs.existsSync("src" + decodeURI(u).replace(/\.jpg$/, ".webp")) ? u.replace(/\.jpg$/, ".webp") : u);

  // Bilder: wenn neben einem .jpg eine kleinere .webp liegt, wird in <img>/<source> die WebP-Datei verwendet.
  eleventyConfig.addTransform("webp", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    return content.replace(/<(img|source)\b[^>]*>/g, (tag) =>
      tag.replace(/(\/assets\/img\/[^"'\s,]+)\.jpg/g, (m, base) =>
        fs.existsSync("src" + decodeURI(base).replace(/^.*?\/assets/, "/assets") + ".webp") ? base + ".webp" : m));
  });

  eleventyConfig.addTransform("externe-links", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    return content.replace(/<a\b([^>]*?)\shref="(https?:\/\/[^"]+)"([^>]*)>/gi, (m, a, href, b) => {
      if (/^https?:\/\/([a-z0-9-]+\.)*masuracabins\.(at|github\.io)/i.test(href)) return m;
      let attrs = (a + b).replace(/\s(target|rel)="[^"]*"/gi, "");
      return `<a${attrs} href="${href}" target="_blank" rel="noopener">`;
    });
  });

  eleventyConfig.addTransform("mail-schutz", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    const re = /([a-z0-9._-]+)@(masuracabins\.at)/gi;
    const tag = (u, d) => `<a class="js-mail" href="#" data-u="${u}" data-d="${d.split("").reverse().join("")}">${u} [at] ${d}</a>`;
    // 1. vorhandene mailto-Links ersetzen
    content = content.replace(/<a([^>]*?)href="mailto:([a-z0-9._-]+)@(masuracabins\.at)"([^>]*)>[\s\S]*?<\/a>/gi, (m, a, u, d) => tag(u, d));
    // 2. restliche Adressen im Text, aber nicht in Attributen oder Skripten
    return content.replace(/(<script[\s\S]*?<\/script>)|(<[^>]+>)|([^<]+)/gi, (m, scr, t, txt) =>
      txt ? txt.replace(re, (x, u, d) => tag(u, d)) : scr ? scr.replace(re, "$1 [at] $2") : m);
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    pathPrefix: process.env.PATH_PREFIX || "/",
    templateFormats: ["njk", "html"],
    htmlTemplateEngine: "njk",
  };
}
