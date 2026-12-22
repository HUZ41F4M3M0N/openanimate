import crypto from "node:crypto";
import { HUMAN_CATALOG, getHuman, searchHumans, humanStats, checkHumanWorld } from "../../scripts/lib/human-world.mjs";
import { CHARACTERS, characterSVG, POSES, EXPRESSIONS } from "../../scripts/lib/character.mjs";
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log(c ? "PASS" : "FAIL", n); };
const s = humanStats();
t("exactly 100000 humans", s.total === 100000);
t("100000 unique trait combos (JSON, independent)", new Set(HUMAN_CATALOG.map((h) => JSON.stringify(h.traits))).size === 100000);
t("100000 unique names", s.uniqueNames === 100000);
t("unique ids", new Set(HUMAN_CATALOG.map((h) => h.id)).size === 100000);
t("3 styles balanced", s.byStyle["flat-journey"] === 33334 && s.byStyle["big-eye"] === 33333 && s.byStyle["dark-story"] === 33333);
t("4 ages exact", s.byAge.child === 15000 && s.byAge.young === 30000 && s.byAge.adult === 40000 && s.byAge.elder === 15000);
t("both presentations balanced", s.byPresentation.female > 45000 && s.byPresentation.male > 45000);
t("professions present", (s.byProfession.doctor || 0) > 1000 && (s.byProfession.teacher || 0) > 1000 && (s.byProfession.cricketer || 0) > 1000);
t("step3 professions present", (s.byProfession.gamer || 0) > 500 && (s.byProfession.barber || 0) > 500 && (s.byProfession.astronaut || 0) > 500);
t("existing cast untouched (pip + 1081 non-human + 101081 total)",
  CHARACTERS.some((c) => c.id === "pip") &&
  CHARACTERS.filter((c) => c.family !== "human-world").length === 1081 &&
  CHARACTERS.length === 101081);
// Step 1 identity frozen: hashes captured before the Step 2 expansion.
const slim1 = HUMAN_CATALOG.slice(0, 1000).map((h) => ({ id: h.id, name: h.name, traits: h.traits }));
t("first 1000 names/traits frozen",
  crypto.createHash("sha256").update(JSON.stringify(slim1)).digest("hex") ===
  "bb482e4c0f28f1f7fe32780f8d3f7005bd347b66ba57e1aee5909417e7bcab8b");
const rh1 = crypto.createHash("sha256");
for (const h of HUMAN_CATALOG.slice(0, 1000)) rh1.update(characterSVG(h.id, { t: 1, pose: "wave", expression: "smile" }));
t("first 1000 renders frozen",
  rh1.digest("hex") === "e068d3144b39ce5fadf606900e8459580a95d3ee4216c5a277eba0a5cdc9b5a2");
// Step 2 identity frozen: hashes captured 2026-12-22 before Step 3 work.
const slim10 = HUMAN_CATALOG.slice(0, 10000).map((h) => ({ id: h.id, name: h.name, traits: h.traits }));
t("first 10000 names/traits frozen",
  crypto.createHash("sha256").update(JSON.stringify(slim10)).digest("hex") ===
  "8dbf1db205c71d3fc1e66da0d745893c0be8fd93c44301f6680ed52371df9318");
const rh10 = crypto.createHash("sha256");
for (const h of HUMAN_CATALOG.slice(0, 10000)) rh10.update(characterSVG(h.id, { t: 1, pose: "wave", expression: "smile" }));
t("first 10000 renders frozen",
  rh10.digest("hex") === "986177cb75809ee8f2e84dd2f423c618a312a8b2c6c98e49104bdc9571b75fb3");
t("lookup by id (first + step3 first + last)",
  getHuman("human-0001")?.name === "Mert Fischer" &&
  getHuman("human-10001")?.id === "human-10001" &&
  getHuman("human-100000")?.id === "human-100000");
t("lookup by name", getHuman(HUMAN_CATALOG[99999].name)?.id === "human-100000");
searchHumans("warmup"); // one-time lazy index build
t("search elder dark-story", searchHumans("elder dark-story").total > 0);
t("search hijab", searchHumans("hijab").total > 0);
t("search profession doctor", searchHumans("doctor").total > 1000);
t("search step2 hair dreadlocks", searchHumans("dreadlocks").total > 0);
t("search step3 hair twinbraids", searchHumans("twinbraids").total > 0);
t("search step3 profession+prop gamer controller", searchHumans("gamer controller").total > 500);
t("search exact id", searchHumans("human-100000").total === 1);
const t0 = Date.now(); searchHumans("elder dark-story hijab"); const searchMs = Date.now() - t0;
t(`search fast after index build (${searchMs}ms)`, searchMs < 1000);
// Step 3 widened pools actually occur, and every new trait value renders.
const step3 = HUMAN_CATALOG.slice(10000);
const has = (field, value) => step3.some((h) => h.traits[field] === value);
const newValues = [
  ["hairStyle", "curtain"], ["hairStyle", "twinbraids"], ["hairStyle", "halfup"],
  ["hairStyle", "mullet"], ["hairStyle", "fade"], ["hairStyle", "quiff"],
  ["outfit", "denim"], ["outfit", "cardigan"], ["outfit", "tunic"],
  ["outfit", "jumpsuit"], ["outfit", "sweatshirt"], ["outfit", "gown"],
  ["outfit", "raincoat"], ["outfit", "waistcoat"], ["outfit", "sherwani"],
  ["accessory", "hat"], ["accessory", "beret"], ["accessory", "tie"],
  ["accessory", "bowtie"], ["accessory", "hairclip"], ["accessory", "armband"],
  ["pattern", "zigzag"], ["pattern", "waves"], ["pattern", "stars"], ["pattern", "hearts"],
  ["bottomStyle", "skirt"], ["bottomStyle", "shorts"], ["bottomStyle", "leggings"],
  ["bottomStyle", "jeans"], ["bottomStyle", "joggers"],
  ["shoeStyle", "boots"], ["shoeStyle", "sandals"], ["shoeStyle", "heels"],
  ["shoeStyle", "loafers"], ["shoeStyle", "sneakers"],
  ["glasses", "cateye"], ["glasses", "aviator"],
  ["faceShape", "diamond"], ["eyeStyle", "sparkle"], ["brow", "thin"], ["brow", "angled"],
  ["nose", "pointed"], ["nose", "flat"], ["facialHair", "soulpatch"], ["facialHair", "chinstrap"],
  ["emblem", "crown"], ["emblem", "music"], ["emblem", "paw"],
  ["prop", "scissors"], ["prop", "hammer"], ["prop", "controller"], ["prop", "helmet"],
  ["dimples", "yes"], ["mole", "yes"], ["lashes", "yes"],
];
t("all step3 trait values present", newValues.every(([f, v]) => has(f, v)));
let newRenderOk = true;
for (const [f, v] of newValues) {
  const h = step3.find((x) => x.traits[f] === v);
  const svg = characterSVG(h.id, { pose: "wave", expression: "grin", t: 1.1, mouthViseme: "open", mouthOpen: 0.7 });
  if (!svg.startsWith("<svg") || svg.includes("NaN") || svg.includes("undefined")) newRenderOk = false;
}
t("every step3 trait value renders clean", newRenderOk);
t("deterministic identity", characterSVG("human-94200", { t: 1 }) === characterSVG("human-94200", { t: 1 }));
t("different ids differ", characterSVG("human-94200", { t: 1 }) !== characterSVG("human-94201", { t: 1 }));
let renderOk = true;
for (const h of HUMAN_CATALOG.filter((_, i) => i % 1000 === 0))
  for (const pose of POSES) for (const expression of EXPRESSIONS) {
    const svg = characterSVG(h.id, { pose, expression, t: 1.3, mouthViseme: "open", mouthOpen: 0.8 });
    if (!svg.startsWith("<svg") || svg.includes("NaN") || svg.includes("undefined")) renderOk = false;
  }
t("sample render matrix poses x expressions x lip-sync (100 humans)", renderOk);
const lip = characterSVG("human-100000", { mouthViseme: "round", mouthOpen: 0.9 });
t("lip-sync mouth renders (human-100000)", lip.length > 2000 && !lip.includes("NaN"));
t("doctor check", checkHumanWorld().available);
console.log(`${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
