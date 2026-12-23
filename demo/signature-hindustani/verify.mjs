// Step 2 verify: Urdu + Hindi signature voices (equal importance).
// Registry shape, frozen recipes, base voices exist, Roman route
// defaults, best-voice never silently picks a signature identity.
import { VOICES, getVoice, bestVoiceForLanguage } from "../../scripts/lib/voice.mjs";
import { messagePlan } from "../../scripts/lib/generate.mjs";

let pass = 0, fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  ok ? pass++ : fail++;
};

check("255 voices", VOICES.length === 255, String(VOICES.length));
const sig = VOICES.filter((v) => v.family === "signature");
check("6 signature voices", sig.length === 6, sig.map((v) => v.id).join(" "));
for (const id of ["signature-ur-female", "signature-ur-male",
                  "signature-hi-female", "signature-hi-male"]) {
  const v = getVoice(id);
  check(`${id} exists`, !!v, v?.name || "");
  check(`${id} frozen preset`, v?.engine === "signature-preset" &&
    !!getVoice(v.baseVoice) && v.signatureChain?.pitch !== 0 &&
    !!v.signatureChain?.eq, `base ${v?.baseVoice}`);
  check(`${id} licence honest`, /unresolved|CC-BY/.test(v?.license || ""), v?.license);
}
// Same persona recipe across languages (identity continuity).
const nf = getVoice("signature-ur-female"), nh = getVoice("signature-hi-female");
const rm = getVoice("signature-ur-male"), rh = getVoice("signature-hi-male");
check("Noor recipe ur==hi", JSON.stringify(nf.signatureChain) === JSON.stringify(nh.signatureChain));
check("Rayan recipe ur==hi", JSON.stringify(rm.signatureChain) === JSON.stringify(rh.signatureChain));
check("female+male both languages",
  nf.gender === "female" && rm.gender === "male" &&
  nh.gender === "female" && rh.gender === "male");
// Roman route defaults to signature voices.
const ur = messagePlan({ message: "Assalam o Alaikum doston, aaj hum kahani sunenge. Bohat shukriya." });
check("roman urdu default Rayan Urdu", ur.voice === "signature-ur-male", ur.voice);
const hi = messagePlan({ message: "Namaste doston, aaj hum kahani sunenge. Bahut dhanyavaad." });
check("roman hindi default Noor Hindi", hi.voice === "signature-hi-female", hi.voice);
// Signature never a silent best-voice default.
check("best ur not signature", bestVoiceForLanguage("ur")?.family !== "signature",
  bestVoiceForLanguage("ur")?.id);
check("best hi not signature", bestVoiceForLanguage("hi")?.family !== "signature",
  bestVoiceForLanguage("hi")?.id);

console.log(`\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
