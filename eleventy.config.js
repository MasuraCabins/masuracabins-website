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
  eleventyConfig.addPassthroughCopy({ "src/llms.txt": "llms.txt" });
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
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));
  eleventyConfig.addGlobalData("buildVersion", () => Date.now().toString(36));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    pathPrefix: process.env.PATH_PREFIX || "/",
    templateFormats: ["njk", "html"],
    htmlTemplateEngine: "njk",
  };
}
