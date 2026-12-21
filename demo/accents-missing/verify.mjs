// Verify missing-accents additions (Step 3, 2026-12-18).
import { ACCENTS, ACCENT_FAMILIES, UNAVAILABLE_ACCENTS, getAccent, isValidAccent } from "../../scripts/lib/voice-accent.mjs";
import { VOICES, getVoice } from "../../scripts/lib/voice.mjs";
const fail=(m)=>{console.error("FAIL:",m);process.exit(1)};
if (VOICES.length!==248) fail(`voices ${VOICES.length} != 248`);
if (ACCENTS.length!==2440) fail(`accents ${ACCENTS.length} != 2440`);
if (ACCENT_FAMILIES.length!==80) fail(`families ${ACCENT_FAMILIES.length} != 80`);
const expect={scottish:48,irish:48,"northern-irish":32,"welsh-english":16,canadian:48,
 "south-african":40,australian:64,"new-zealand":16,"indian-native":32,"new-york":32,
 "southern-us":40,"northern-english":32,"southern-english":16};
for(const [fam,n] of Object.entries(expect)){
  const mine=ACCENTS.filter(a=>a.family===fam);
  if(mine.length!==n) fail(`${fam} ${mine.length} != ${n}`);
  for(const a of mine){ const v=getVoice(a.baseVoice);
    if(!v) fail(`${a.id} bad base`);
    if(v.speakerAccent && a.family!=="scottish" && !mine.some(x=>x.baseVoice===v.id)) fail("pool leak"); }
}
// Every new-family base voice carries documented accent evidence fields.
for(const fam of Object.keys(expect)) for(const a of ACCENTS.filter(x=>x.family===fam)){
  const v=getVoice(a.baseVoice);
  if(fam!=="scottish" && !v.speakerAccent) fail(`${a.id} base ${v.id} lacks speakerAccent`);
  if(!v.license || !v.attribution) fail(`${v.id} lacks license/attribution`);
}
if(!getVoice("piper-en_GB-jenny_dioco").name.includes("Jenny (Dioco)")) fail("Jenny attribution name");
if(isValidAccent("texan")||isValidAccent("cockney")) fail("texan/cockney faked");
if(!UNAVAILABLE_ACCENTS.includes("Texan")||!UNAVAILABLE_ACCENTS.includes("Cockney")) fail("unavailable list");
for(const sig of ["scottish","irish","australian","canadian","south-african","new-york","southern-us"])
  if(!getAccent(sig)) fail(`signature ${sig} missing`);
console.log(`accents-missing verify OK: ${VOICES.length} voices, ${ACCENTS.length} accents, ${ACCENT_FAMILIES.length} families`);
