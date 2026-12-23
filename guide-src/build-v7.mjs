// Build OpenAnimate-Guide-v7.pdf from guide-v7.html (run: node guide-src/build-v7.mjs)
import puppeteer from "puppeteer";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const html = path.join(here, "guide-v7.html");
const out = path.join(here, "..", "OpenAnimate-Guide-v7.pdf");

const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.goto("file://" + html, { waitUntil: "networkidle0" });
await page.pdf({
  path: out,
  format: "A4",
  printBackground: true,
  displayHeaderFooter: true,
  headerTemplate: "<span></span>",
  footerTemplate:
    '<div style="width:100%;text-align:center;font-family:sans-serif;font-size:8px;color:#8f89c9;">OpenAnimate — Guide v7 &nbsp;·&nbsp; Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
  preferCSSPageSize: true,
  margin: { top: "0mm", bottom: "0mm", left: "0mm", right: "0mm" },
});
await browser.close();
console.log("Wrote", out);
