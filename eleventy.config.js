import fs from "node:fs";

const CSS_FILE = "src/_includes/css/site.css";

export default function (eleventyConfig) {
  // public/ is copied to the site root, so /static/images/... URLs stay the same.
  eleventyConfig.addPassthroughCopy({ public: "/" });

  // A full build starts with an empty output folder, so a page that was removed
  // from src/ does not stay in _site.
  eleventyConfig.on("eleventy.before", ({ directories, runMode, outputMode }) => {
    if (runMode === "build" && outputMode === "fs") {
      fs.rmSync(directories.output, { recursive: true, force: true });
    }
  });

  // {% inlineCss %} in the base layout prints the one CSS file into <head>, with
  // comments and extra spaces removed. The file is read as plain text.
  eleventyConfig.addWatchTarget(CSS_FILE);
  eleventyConfig.addShortcode("inlineCss", () => {
    const css = fs
      .readFileSync(CSS_FILE, "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (css === "") throw new Error(`${CSS_FILE} is empty`);
    return css;
  });

  // {% toolTag 1 %} in a Markdown page prints the small "Tool #1" tag.
  // It is decoration only. The text next to it already names the tool.
  eleventyConfig.addShortcode("toolTag", (number) => {
    const n = Number.parseInt(number, 10);
    if (!Number.isInteger(n) || n < 1) {
      throw new Error(`toolTag needs a tool number, got "${number}"`);
    }
    return (
      '<p class="tag" aria-hidden="true"><span class="tag__in">' +
      '<span class="tag__word">Tool</span>' +
      `<span class="tag__num">#${n}</span></span></p>`
    );
  });
}

export const config = {
  dir: {
    input: "src",
    output: "_site",
  },
  templateFormats: ["md", "njk"],
};
