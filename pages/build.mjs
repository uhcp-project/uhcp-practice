// SPDX-License-Identifier: GPL-3.0-only
import { copyFileSync, readFileSync } from "node:fs";
import hljs from "highlight.js/lib/core";
import json from "highlight.js/lib/languages/json";
import { build, md } from "./document.mjs";

hljs.registerLanguage("json", json);
md.options.highlight = (code, language) => {
  if (language !== "json") return "";
  JSON.parse(code);
  return hljs.highlight(code, { language }).value;
};

// Keep the Markdown originals intact and link each guide to its language edition.
md.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
  const link = tokens[index];
  if (link.attrGet("href") === "https://github.com/uhcp-project/uhcp-specification") {
    const edition = env.lang === "de" ? "de.html" : "";
    link.attrSet("href", `https://uhcp-project.github.io/uhcp-specification/${edition}`);
  }
  return renderer.renderToken(tokens, index, options);
};

// Each guide references a PNG in the repository root. Link to the full-size
// original so that the diagram's labels are readable on small screens.
const renderImage = md.renderer.rules.image;
md.renderer.rules.image = (tokens, index, options, env, renderer) => {
  const image = tokens[index];
  const file = image.attrGet("src");
  if (!/^[\w.-]+\.png$/i.test(file)) throw new Error(`Expected a local PNG: ${file}`);
  const source = `../${file}`;
  const png = readFileSync(source);
  image.attrSet("width", String(png.readUInt32BE(16)));
  image.attrSet("height", String(png.readUInt32BE(20)));
  copyFileSync(source, `dist/${file}`);
  return `<a class="diagram" href="${file}">${renderImage(tokens, index, options, env, renderer)}</a>`;
};

build({
  sources: { en: "UHCP-Practical-Application.en.md", de: "UHCP-Praxisanwendung.de.md" },
  name: "UHCP",
  section: "protocol",
});
