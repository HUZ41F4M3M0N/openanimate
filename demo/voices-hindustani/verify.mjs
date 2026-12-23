// Step 2 verify: Hindi + Urdu voices expansion (2026-12-23).
// Working CPU voices in registry, companion artists link-only and
// never counted, licences present, rejected families absent, Roman
// route still defaults to signature voices.
import { VOICES, getVoice, voiceError } from "../../scripts/lib/voice.mjs";
import {
  HINDUSTANI_VOICES, HINDUSTANI_COMPANIONS, companionVoice,
  checkHindustaniVoices,
} from "../../scripts/lib/voice-hindustani.mjs";
import { messagePlan } from "../../scripts/lib/generate.mjs";

let pass = 0, fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  ok ? pass++ : fail++;
};

check("255 voices", VOICES.length === 255, String(VOICES.length));
check("3 new working voices", HINDUSTANI_VOICES.length === 3);
for (const id of ["nawa-ur-female", "nawa-ur-male", "matcha-ur"]) {
  const v = getVoice(id);
  check(`${id} in registry`, !!v && v.status === "working", v?.name || "");
  check(`${id} licence + credit + tier`,
    !!v?.license && !!v?.attribution && v?.hardwareTier === "cpu-light",
    v?.license);
}
check("nawa licence MIT verified", /MIT/.test(getVoice("nawa-ur-female").license));
check("matcha licence Apache-2.0", /Apache-2\.0/.test(getVoice("matcha-ur").license));
check("matcha gender honestly unspecified", getVoice("matcha-ur").gender === "unspecified");
check("urdu working real voices >= 5",
  VOICES.filter((v) => v.languageCode.startsWith("ur") && v.family !== "signature" && v.engine !== "espeak").length >= 5,
  VOICES.filter((v) => v.languageCode.startsWith("ur")).map((v) => v.id).join(" "));
check("hindi native working >= 6 (indic 2 + kokoro 4)",
  ["indic-hi-female", "indic-hi-male", "hf_alpha", "hf_beta", "hm_omega", "hm_psi"]
    .every((id) => !!getVoice(id)));
check("kokoro hindi native labelled",
  /native Hindi/.test(getVoice("hf_alpha").recommendedUse));

check("19 companions", HINDUSTANI_COMPANIONS.length === 19,
  String(HINDUSTANI_COMPANIONS.length));
const c = checkHindustaniVoices().counts;
check("companion hindi 15 / urdu 4", c.companionHindi === 15 && c.companionUrdu === 4,
  JSON.stringify(c));
check("companions NOT in VOICES",
  HINDUSTANI_COMPANIONS.every((v) => !getVoice(v.id)));
check("companions all link-only with recipe + licence",
  HINDUSTANI_COMPANIONS.every((v) =>
    v.status === "link-only" && v.recipe?.length > 40 && !!v.license && !!v.attribution));
check("gated labelled", ["indic-speak-hi-kavya", "parler-hi-rohit"]
  .every((id) => companionVoice(id)?.gated === true));
check("expressions present (indic-speak 14, svara tags)",
  companionVoice("indic-speak-ur-saba").expressions.length === 14 &&
  companionVoice("svara-hi-female").expressions.includes("happy"));
check("companion error carries recipe",
  /companion voice/.test(voiceError("veena-hi-kavya")) &&
  /Recipe:/.test(voiceError("veena-hi-kavya")));
// Rejected families absent everywhere.
const allIds = [...VOICES.map((v) => v.id), ...HINDUSTANI_COMPANIONS.map((v) => v.id)].join(" ");
check("rejected absent (piper-hi/xtts/mms/sooktam/edge)",
  !/pratham|priyamvada|xtts|mms-|sooktam|edge-/.test(allIds));
// Roman route defaults unchanged (signature identity continuity).
check("roman urdu default Rayan Urdu",
  messagePlan({ message: "Assalam o Alaikum doston, aaj hum kahani sunenge. Bohat shukriya." }).voice === "signature-ur-male");
check("roman hindi default Noor Hindi",
  messagePlan({ message: "Namaste doston, aaj hum kahani sunenge. Bahut dhanyavaad." }).voice === "signature-hi-female");

console.log(`\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
