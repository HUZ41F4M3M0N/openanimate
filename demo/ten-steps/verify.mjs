// Ten-steps verify: unit checks for steps 1-10 (render proof is the
// showcase video + sheet in this folder).
import fs from "node:fs";
import { licenceAllowed, checkRealSounds } from "../../scripts/lib/real-sounds.mjs";
import { checkBrain } from "../../scripts/lib/brain.mjs";
import { romanToUrdu, urduToRoman, checkRomanUrdu } from "../../scripts/lib/roman-urdu.mjs";
import { buildASS, checkKaraoke } from "../../scripts/lib/karaoke.mjs";
import { extrasPlanErrors } from "../../scripts/lib/scene-extras.mjs";
import { validatePlan } from "../../scripts/lib/util.mjs";

let pass = 0, fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  ok ? pass++ : fail++;
};

// 1 real sounds licence gate
check("CC0 allowed", licenceAllowed({LicenseShortName:{value:"CC0"}}));
check("Public domain allowed", licenceAllowed({LicenseShortName:{value:"Public domain"}}));
check("CC BY rejected", !licenceAllowed({LicenseShortName:{value:"CC BY 4.0"}}));
check("CC BY-SA rejected", !licenceAllowed({LicenseShortName:{value:"CC BY-SA 3.0"}}));
check("unknown rejected", !licenceAllowed({}));
check("real sounds cache", checkRealSounds().cachedSounds >= 1, checkRealSounds().detail);

// 2 brain (check only; generation measured separately)
const brain = checkBrain();
check("brain check honest", typeof brain.available === "boolean", brain.detail);

// 3 roman urdu
const ur = romanToUrdu("Assalam o Alaikum Huzaifa, aap kaise hain? Bohat shukriya, main theek hoon.");
check("roman->urdu greeting", ur.includes("السلام علیکم") && ur.includes("حذیفہ"), ur);
check("roman check", checkRomanUrdu().available, checkRomanUrdu().detail);
check("urdu->roman runs", typeof urduToRoman("السلام علیکم") === "string");

// 4 karaoke ASS
const ass = buildASS([{ start: 0, end: 2, words: [
  { w: "Hello", start: 0, end: 0.5 }, { w: "world", start: 0.5, end: 1 }] }]);
check("ASS karaoke tags", ass.includes("\\k") && ass.includes("Hello"));
const assUr = buildASS([{ start: 0, end: 2, dir: "rtl", lang: "ur", words: [
  { w: "السلام", start: 0, end: 0.5 }, { w: "علیکم", start: 0.5, end: 1 }] }]);
check("ASS Urdu Nastaliq", assUr.includes("Nastaliq"));
check("libass available", (await checkKaraoke()).available);

// 5/9 extras validation
check("motion+three valid", extrasPlanErrors({ scenes: [
  { motion: "stagger-rise" }, { three: { shape: "rocket" } }] }).length === 0);
check("bad motion rejected", extrasPlanErrors({ scenes: [{ motion: "spin" }] }).length > 0);
check("bad three rejected", extrasPlanErrors({ scenes: [{ three: { shape: "dragon" } }] }).length > 0);

// showcase plan validates (steps 1,4,5,7,8,9 in one plan)
const plan = JSON.parse(fs.readFileSync(new URL("./plan.json", import.meta.url), "utf8"));
try { validatePlan(plan); check("showcase plan valid", true); }
catch (e) { check("showcase plan valid", false, e.message); }

console.log(`\nten-steps verify: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
